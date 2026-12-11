import Redis from "ioredis";

let client;

function getClient() {
  if (!process.env.REDIS_URL) return null;
  if (!client) {
    client = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });
    client.on("error", (error) => {
      console.error("Redis connection error:", error.message);
    });
  }
  return client;
}

async function withRedis(operation, fallback) {
  const redis = getClient();
  if (!redis) return fallback;
  try {
    if (redis.status === "wait") await redis.connect();
    return await operation(redis);
  } catch (error) {
    console.error("Redis operation failed:", error.message);
    return fallback;
  }
}

export async function getCache(key) {
  const value = await withRedis((redis) => redis.get(key), null);
  if (value === null) return null;
  try {
    return JSON.parse(value);
  } catch (error) {
    console.error("Invalid Redis cache value:", error.message);
    await delCache(key);
    return null;
  }
}

export async function setCache(key, value, ttlSeconds = 60) {
  return withRedis((redis) => redis.set(key, JSON.stringify(value), "EX", ttlSeconds), null);
}

export async function delCache(key) {
  return withRedis((redis) => redis.del(key), null);
}
