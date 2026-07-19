import { Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import { PrismaService } from "./prisma.service.js";
import { randomToken, signedValue, verifySignedValue } from "./security.js";

const SESSION_COOKIE = "gitforge_session";
const SESSION_DURATION = 1000 * 60 * 60 * 24 * 30;

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, response: Response) {
    const id = randomToken(32);
    const expiresAt = new Date(Date.now() + SESSION_DURATION);
    await this.prisma.session.create({ data: { id, userId, expiresAt } });
    response.cookie(SESSION_COOKIE, signedValue(id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt
    });
  }

  async require(request: Request) {
    const id = verifySignedValue(request.cookies?.[SESSION_COOKIE] as string | undefined);
    if (!id) throw new UnauthorizedException("Authentication required");
    const session = await this.prisma.session.findUnique({
      where: { id },
      include: { user: { include: { identities: { include: { profile: true, connection: true } } } } }
    });
    if (!session || session.expiresAt <= new Date() || session.user.deletedAt) throw new UnauthorizedException("Session expired");
    return session;
  }

  clear(response: Response) {
    response.clearCookie(SESSION_COOKIE, { path: "/" });
  }
}
