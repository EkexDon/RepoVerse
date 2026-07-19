import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller.js";
import { AuthController } from "./auth.controller.js";
import { HealthController } from "./health.controller.js";
import { PrismaService } from "./prisma.service.js";
import { SessionService } from "./session.service.js";

@Module({
  controllers: [HealthController, AuthController, AccountController],
  providers: [PrismaService, SessionService]
})
export class AppModule {}
