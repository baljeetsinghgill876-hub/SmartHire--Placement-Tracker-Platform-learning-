require("dotenv").config();

const http = require("http");
const { initializeSocket } = require("./socket");
const { connectDB } = require("./db");
const { connectRedis } = require("./redis");
const createApp = require("./app");

async function startServer() {
  const db = await connectDB();
  await connectRedis();

  const app = await createApp(db);

  const PORT = process.env.PORT || 3000;
  const server = http.createServer(app);

  initializeSocket(server);

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();