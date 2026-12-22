import { PrismaClient } from "@prisma/client";
import Redis from "ioredis";
import { cfg } from "./config";

export const prisma = new PrismaClient();
export const redis = new Redis(cfg.redisUrl);
