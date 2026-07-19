import { Controller, Delete, Get, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { PrismaService } from "./prisma.service.js";
import { SessionService } from "./session.service.js";

@Controller("v1")
export class AccountController {
  constructor(private readonly prisma: PrismaService, private readonly sessions: SessionService) {}

  @Get("me")
  async me(@Req() request: Request) {
    const session = await this.sessions.require(request);
    const identity = session.user.identities[0];
    return {
      user: { id: session.user.id },
      identity: identity ? { login: identity.login, displayName: identity.displayName, avatarUrl: identity.avatarUrl } : null,
      profile: identity?.profile ?? null,
      connection: identity?.connection ? { status: identity.connection.status, scopes: identity.connection.scopes, connectedAt: identity.connection.connectedAt } : null
    };
  }

  @Get("sync/status")
  async syncStatus(@Req() request: Request) {
    const session = await this.sessions.require(request);
    const connection = session.user.identities[0]?.connection;
    if (!connection) return { job: null };
    const job = await this.prisma.syncJob.findFirst({ where: { connectionId: connection.id }, orderBy: { createdAt: "desc" } });
    return { job };
  }

  @Post("sync")
  async sync(@Req() request: Request) {
    const session = await this.sessions.require(request);
    const connection = session.user.identities[0]?.connection;
    if (!connection || connection.status !== "ACTIVE") return { accepted: false };
    const active = await this.prisma.syncJob.findFirst({ where: { connectionId: connection.id, state: { in: ["QUEUED", "RUNNING", "RETRYING"] } } });
    if (active) return { accepted: true, jobId: active.id };
    const job = await this.prisma.syncJob.create({ data: { connectionId: connection.id, stage: "profile" } });
    return { accepted: true, jobId: job.id };
  }

  @Delete("connections/github")
  async disconnect(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = await this.sessions.require(request);
    const connection = session.user.identities[0]?.connection;
    if (connection) {
      await this.prisma.syncJob.updateMany({ where: { connectionId: connection.id, state: { in: ["QUEUED", "RUNNING", "RETRYING"] } }, data: { state: "CANCELLED", stage: "cancelled", completedAt: new Date() } });
      await this.prisma.oAuthConnection.delete({ where: { id: connection.id } });
    }
    this.sessions.clear(response);
    return { disconnected: true };
  }

  @Delete("me")
  async deleteAccount(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = await this.sessions.require(request);
    await this.prisma.user.update({ where: { id: session.user.id }, data: { deletedAt: new Date() } });
    await this.prisma.oAuthConnection.deleteMany({ where: { identity: { userId: session.user.id } } });
    await this.prisma.session.deleteMany({ where: { userId: session.user.id } });
    this.sessions.clear(response);
    return { deleted: true };
  }
}
