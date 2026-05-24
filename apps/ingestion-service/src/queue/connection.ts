import { Redis } from "ioredis";
import { config } from "../config.js";

let connection: Redis | null = null;

export function getRedisConnection(): Redis {
  if (!connection) {
    connection = new Redis(config.redisUrl, {
      maxRetriesPerRequest: null,
    });
  }
  return connection;
}
