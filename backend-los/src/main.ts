import "reflect-metadata";
import { Module, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AdminController, PublicCmsController } from "./admin";
import { AuthController, AuthGuard } from "./auth";
import { loadPincodes } from "./bre";
import { cfg } from "./config";
import { ApplicationsController } from "./applications";
import { ContactController } from "./contact";
import { CommissionController, DsaController } from "./dsa";
import { OrgController } from "./org";
import { LeadController } from "./lead";
import { startWorker } from "./lenders";
import { OffersController } from "./offers";
import { StatusController } from "./status";

@Module({ controllers: [LeadController, OffersController, AuthController, AdminController, PublicCmsController, StatusController, ContactController, ApplicationsController, DsaController, CommissionController, OrgController], providers: [AuthGuard] })
class AppModule {}

async function bootstrap() {
  await loadPincodes(); // restart after changing serviceability rows
  startWorker();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set("trust proxy", "loopback"); // real client IP behind Nginx, for consent logs
  app.useBodyParser("json", { limit: "2mb" });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableCors({ origin: cfg.web });
  await app.listen(Number(process.env.PORT ?? 4000));
}
bootstrap().catch((err) => { console.error(err); process.exit(1); });
