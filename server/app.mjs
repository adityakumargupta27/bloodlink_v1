import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const hash = (value) => createHash("sha256").update(value).digest("hex");
const groups = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const now = () => new Date().toISOString();
const publicFields = { _id: 0, salt: 0, digest: 0 };

function fields(body, keys) {
  return Object.fromEntries(
    keys.map((key) => {
      const value = body?.[key];
      if (typeof value !== "string" || !value.trim() || value.length > 250)
        fail(400, "Invalid " + key.replaceAll("_", " "));
      return [key, value.trim()];
    }),
  );
}
function checkGroup(value) {
  if (!groups.includes(value)) fail(400, "Select a valid blood group.");
}
function profile(body) {
  const data = fields(body, ["full_name", "blood_group", "city", "phone"]);
  checkGroup(data.blood_group);
  if (!/^\+?[\d ()-]{7,20}$/.test(data.phone)) fail(400, "Invalid phone number.");
  return data;
}

export async function createApp(db) {
  const app = express();
  const users = db.collection("users"),
    sessions = db.collection("sessions");
  const camps = db.collection("camps"),
    requests = db.collection("requests"),
    donations = db.collection("donations");
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    users.createIndex({ id: 1 }, { unique: true }),
    sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
  ]);
  app.use(helmet({ contentSecurityPolicy: { directives: { "upgrade-insecure-requests": null } } }));
  app.use("/api", express.json({ limit: "16kb" }), (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method !== "GET" &&
      req.headers.origin &&
      new URL(req.headers.origin).host !== req.headers.host
    )
      return res.sendStatus(403);
    next();
  });
  const loginLimit = rateLimit({ windowMs: 600000, limit: 40 });
  app.post("/api/register", loginLimit, async (req, res) => {
    const data = profile(req.body);
    const { email, role } = fields(req.body, ["email", "role"]);
    const password = req.body.password;
    if (
      !/^\S+@\S+\.\S+$/.test(email) ||
      !["donor", "seeker"].includes(role) ||
      typeof password !== "string" ||
      password.length < 6 ||
      password.length > 256
    )
      fail(400, "Invalid account details.");
    const salt = randomBytes(16).toString("hex");
    const digest = (await derive(password, salt, 64)).toString("hex");
    await users.insertOne({
      ...data,
      email: email.toLowerCase(),
      role,
      id: randomUUID(),
      created_at: now(),
      salt,
      digest,
    });
    res.status(201).json({});
  });
  app.post("/api/login", loginLimit, async (req, res) => {
    const { email } = fields(req.body, ["email"]);
    const password = req.body.password;
    if (typeof password !== "string" || password.length > 256) fail(400, "Invalid password.");
    const user = await users.findOne({ email: email.toLowerCase() });
    const digest = await derive(password, user?.salt ?? "bloodlink-login", 64);
    if (!user || !timingSafeEqual(digest, Buffer.from(user.digest, "hex")))
      fail(401, "Email or password is incorrect.");
    const token = randomBytes(32).toString("hex");
    const maxAge = 7 * 86400000;
    await sessions.insertOne({
      _id: hash(token),
      userId: user.id,
      expires: new Date(Date.now() + maxAge),
    });
    res.cookie("bloodlink", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: req.secure || process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true",
      maxAge,
    });
    res.json({ user: { id: user.id } });
  });
  app.use("/api", async (req, res, next) => {
    const token = /(?:^|;\s*)bloodlink=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie ?? "")?.[1];
    const session =
      token && (await sessions.findOne({ _id: hash(token), expires: { $gt: new Date() } }));
    if (!session)
      return req.path === "/session"
        ? res.json(null)
        : res.status(401).json({ error: "Please sign in." });
    req.account = await users.findOne({ id: session.userId }, { projection: publicFields });
    if (!req.account) return res.sendStatus(401);
    req.sessionKey = session._id;
    next();
  });
  app.get("/api/session", (req, res) => res.json({ user: { id: req.account.id } }));
  app.post("/api/logout", async (req, res) => {
    await sessions.deleteOne({ _id: req.sessionKey });
    res.clearCookie("bloodlink").json({});
  });
  app.get("/api/profile", (req, res) => res.json(req.account));
  app.put("/api/profile", async (req, res) => {
    await users.updateOne({ id: req.account.id }, { $set: profile(req.body) });
    res.json({});
  });
  app.get("/api/users", async (req, res) => {
    const query = {};
    if (["donor", "seeker"].includes(req.query.role)) query.role = req.query.role;
    if (typeof req.query.blood_group === "string") query.blood_group = req.query.blood_group;
    if (typeof req.query.city === "string")
      query.city = { $regex: req.query.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    res.json(
      await users.find(query, { projection: publicFields }).sort({ created_at: -1 }).toArray(),
    );
  });
  app.get("/api/requests", async (req, res) =>
    res.json(
      await requests
        .find({}, { projection: { _id: 0 } })
        .sort({ created_at: -1 })
        .toArray(),
    ),
  );
  app.post("/api/requests", async (req, res) => {
    const data = fields(req.body, [
      "patient_name",
      "blood_group",
      "hospital_name",
      "city",
      "contact_number",
    ]);
    checkGroup(data.blood_group);
    await requests.insertOne({
      ...data,
      user_id: req.account.id,
      id: randomUUID(),
      created_at: now(),
    });
    res.status(201).json({});
  });
  app.get("/api/donations", async (req, res) =>
    res.json(
      await donations
        .find({ donor_id: req.account.id }, { projection: { _id: 0 } })
        .sort({ donated_at: -1 })
        .toArray(),
    ),
  );
  app.post("/api/donations", async (req, res) => {
    if (req.account.role !== "donor") fail(403, "Donor account required.");
    const data = { id: randomUUID(), donor_id: req.account.id, donated_at: now() };
    for (const key of [
      "recipient_id",
      "request_id",
      "recipient_name",
      "blood_group",
      "city",
      "note",
    ]) {
      if (req.body[key] != null) Object.assign(data, fields(req.body, [key]));
    }
    await donations.insertOne({ ...data });
    res.status(201).json(data);
  });
  app.delete("/api/donations/:id", async (req, res) => {
    const result = await donations.deleteOne({ id: req.params.id, donor_id: req.account.id });
    if (!result.deletedCount) fail(404, "Donation not found.");
    res.json({});
  });
  app.get("/api/camps", async (req, res) => {
    const rows = await camps.find().sort({ starts_at: 1 }).toArray();
    res.json(
      rows.map(({ _id, members = [], ...camp }) => ({
        ...camp,
        count: members.length,
        registered: members.includes(req.account.id),
      })),
    );
  });
  app.put("/api/camps/:id/registration", async (req, res) => {
    if (typeof req.body.registered !== "boolean") fail(400, "Specify registration status.");
    const update = req.body.registered
      ? { $addToSet: { members: req.account.id } }
      : { $pull: { members: req.account.id } };
    const result = await camps.updateOne({ id: req.params.id }, update);
    if (!result.matchedCount) fail(404, "Camp not found.");
    res.json({});
  });
  app.use("/api/camps", (req, res, next) =>
    req.account.role === "admin"
      ? next()
      : res.status(403).json({ error: "Administrator access required." }),
  );
  function campData(body) {
    const data = fields(body, ["name", "address", "city", "starts_at"]);
    for (const key of ["ends_at", "organizer", "notes", "contact_number"])
      data[key] = body[key] ? fields(body, [key])[key] : null;
    if (
      !Number.isFinite(Date.parse(data.starts_at)) ||
      (data.ends_at && !(Date.parse(data.ends_at) >= Date.parse(data.starts_at)))
    )
      fail(400, "Invalid camp dates.");
    return data;
  }
  app.post("/api/camps", async (req, res) => {
    await camps.insertOne({
      ...campData(req.body),
      id: randomUUID(),
      created_by: req.account.id,
      created_at: now(),
      members: [],
    });
    res.status(201).json({});
  });
  app.put("/api/camps/:id", async (req, res) => {
    const r = await camps.updateOne({ id: req.params.id }, { $set: campData(req.body) });
    if (!r.matchedCount) fail(404, "Camp not found.");
    res.json({});
  });
  app.delete("/api/camps/:id", async (req, res) => {
    await camps.deleteOne({ id: req.params.id });
    res.json({});
  });
  app.use("/api", (req, res) => res.status(404).json({ error: "Unknown endpoint." }));
  app.use((err, req, res, next) => {
    const status = err.code === 11000 ? 409 : err.status || 500;
    res
      .status(status)
      .json({
        error:
          status === 409
            ? "Account already exists."
            : status >= 500
              ? "Database operation failed."
              : err.message,
      });
  });
  return app;
}
