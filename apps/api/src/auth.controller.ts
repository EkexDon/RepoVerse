import { BadRequestException, Controller, Get, HttpException, Query, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { PrismaService } from "./prisma.service.js";
import { encryptToken, pkceChallenge, randomToken, signedValue, verifySignedValue } from "./security.js";
import { SessionService } from "./session.service.js";

type GitHubTokenResponse = { access_token?: string; scope?: string; error?: string; error_description?: string };
type GitHubUser = { id: number; login: string; name: string | null; avatar_url: string; email: string | null; bio: string | null };

const OAUTH_COOKIE = "gitforge_oauth";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new HttpException(`${name} is not configured`, 503);
  return value;
}

@Controller("v1/auth/github")
export class AuthController {
  constructor(private readonly prisma: PrismaService, private readonly sessions: SessionService) {}

  @Get("start")
  start(@Res() response: Response) {
    const state = randomToken();
    const verifier = randomToken(48);
    const transaction = Buffer.from(JSON.stringify({ state, verifier, expires: Date.now() + 600_000 })).toString("base64url");
    response.cookie(OAUTH_COOKIE, signedValue(transaction), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/v1/auth/github",
      maxAge: 600_000
    });
    const params = new URLSearchParams({
      client_id: required("GITHUB_CLIENT_ID"),
      redirect_uri: required("GITHUB_CALLBACK_URL"),
      scope: "read:user user:email",
      state,
      code_challenge: pkceChallenge(verifier),
      code_challenge_method: "S256"
    });
    response.redirect(`https://github.com/login/oauth/authorize?${params}`);
  }

  @Get("callback")
  async callback(@Query("code") code: string | undefined, @Query("state") state: string | undefined, @Req() request: Request, @Res() response: Response) {
    const transactionValue = verifySignedValue(request.cookies?.[OAUTH_COOKIE] as string | undefined);
    response.clearCookie(OAUTH_COOKIE, { path: "/v1/auth/github" });
    if (!code || !state || !transactionValue) throw new BadRequestException("Invalid OAuth callback");
    const transaction = JSON.parse(Buffer.from(transactionValue, "base64url").toString("utf8")) as { state: string; verifier: string; expires: number };
    if (transaction.state !== state || transaction.expires < Date.now()) throw new BadRequestException("OAuth state expired or mismatched");

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: required("GITHUB_CLIENT_ID"),
        client_secret: required("GITHUB_CLIENT_SECRET"),
        code,
        redirect_uri: required("GITHUB_CALLBACK_URL"),
        code_verifier: transaction.verifier
      })
    });
    const token = await tokenResponse.json() as GitHubTokenResponse;
    if (!tokenResponse.ok || !token.access_token) throw new HttpException(token.error_description ?? "GitHub token exchange failed", 502);
    const accessToken = token.access_token;

    const userResponse = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
    });
    if (!userResponse.ok) throw new HttpException("GitHub profile request failed", 502);
    const github = await userResponse.json() as GitHubUser;

    const userId = await this.prisma.$transaction(async (prisma) => {
      const existing = await prisma.identity.findUnique({ where: { provider_providerUserId: { provider: "github", providerUserId: String(github.id) } } });
      const user = existing ? await prisma.user.update({ where: { id: existing.userId }, data: { deletedAt: null } }) : await prisma.user.create({ data: {} });
      const identity = await prisma.identity.upsert({
        where: { provider_providerUserId: { provider: "github", providerUserId: String(github.id) } },
        create: { userId: user.id, provider: "github", providerUserId: String(github.id), login: github.login, displayName: github.name, avatarUrl: github.avatar_url, email: github.email },
        update: { login: github.login, displayName: github.name, avatarUrl: github.avatar_url, email: github.email }
      });
      const connection = await prisma.oAuthConnection.upsert({
        where: { identityId: identity.id },
        create: { identityId: identity.id, tokenCiphertext: encryptToken(accessToken), scopes: token.scope?.split(",").filter(Boolean) ?? [], status: "ACTIVE" },
        update: { tokenCiphertext: encryptToken(accessToken), scopes: token.scope?.split(",").filter(Boolean) ?? [], status: "ACTIVE", revokedAt: null }
      });
      await prisma.profile.upsert({
        where: { identityId: identity.id },
        create: { identityId: identity.id, handle: github.login.toLowerCase(), name: github.name, bio: github.bio, avatarUrl: github.avatar_url },
        update: { handle: github.login.toLowerCase(), name: github.name, bio: github.bio, avatarUrl: github.avatar_url }
      });
      await prisma.syncJob.create({ data: { connectionId: connection.id, state: "QUEUED", stage: "profile" } });
      return user.id;
    });

    await this.sessions.create(userId, response);
    response.redirect(`${process.env.WEB_URL ?? "http://localhost:3000"}/onboarding/sync`);
  }
}
