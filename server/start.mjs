import { MongoClient } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import express from "express";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createApp } from "./app.mjs";

const port = Number(process.env.PORT || 47832);
let local;
let uri = process.env.MONGODB_URI;
if (!uri) {
  const dbPath = resolve(".local-mongo");
  await mkdir(dbPath, { recursive: true });
  local = await MongoMemoryServer.create({
    instance: { ip: "127.0.0.1", dbPath, storageEngine: "wiredTiger" },
  });
  uri = local.getUri();
}
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
await client.connect();
const app = await createApp(client.db(process.env.MONGODB_DB || "bloodlink"));
app.use(express.static(resolve("dist")));
const server = app.listen(port, "127.0.0.1", () =>
  console.log("BloodLink running at http://127.0.0.1:" + port),
);
async function stop() {
  server.close();
  await client.close();
  await local?.stop({ doCleanup: false });
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
