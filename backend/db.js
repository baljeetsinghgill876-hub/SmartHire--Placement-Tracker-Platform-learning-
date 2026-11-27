require("dotenv").config();
const { MongoClient } = require("mongodb");

let client;

async function connectDB() {
  if (!client) {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    console.log("MongoDB connected!");
  }
  return client.db(process.env.DB_NAME);
}

async function closeDB() {
  if (client) { await client.close(); client = null; }
}

module.exports = { connectDB, closeDB };