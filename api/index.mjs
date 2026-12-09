import { MongoClient } from "mongodb";
import { createApp } from "../server/app.mjs";
let ready;
async function initialize() {
  const client = new MongoClient(process.env.MONGODB_URI, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 8000,
  });
  try {
    await client.connect();
    return await createApp(client.db(process.env.MONGODB_DB || "bloodlink"));
  } catch (error) {
    await client.close();
    throw error;
  }
}
export default async function handler(req, res) {
  try {
    ready ??= initialize().catch((error) => {
      ready = undefined;
      throw error;
    });
    const app = await ready;
    return app(req, res);
  } catch {
    return res.status(503).json({ error: "Database temporarily unavailable." });
  }
}
