const { createClient } = require("redis");

const redisClient = createClient({ url: process.env.REDIS_URL });
redisClient.on("error", (e) => console.error("Redis Error:", e));

async function connectRedis() {
  if (!redisClient.isOpen) await redisClient.connect();
  console.log("Redis connected!");
}

module.exports = { redisClient, connectRedis };