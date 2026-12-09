import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { MongoClient } from "mongodb";
import { createApp } from "../server/app.mjs";

let mongo, client, db, server, base, donor, seeker, admin, campId, entry;
const profile = {
  full_name: "Example Donor",
  city: "Test City",
  phone: "5550100100",
  blood_group: "O+",
};
const account = (name, role = "donor") => ({
  ...profile,
  email: name + "@example.test",
  role,
  password: "test-only-password",
});
async function call(path, method = "GET", body, cookie = "") {
  const r = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: r.status,
    body: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
async function create(name, role) {
  const user = account(name, role);
  assert.equal((await call("register", "POST", user)).status, 201);
  return (await call("login", "POST", user)).cookie;
}
before(async () => {
  mongo = await MongoMemoryServer.create();
  client = await MongoClient.connect(mongo.getUri());
  db = client.db("isolated_tests");
  const app = await createApp(db);
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  base = "http://127.0.0.1:" + server.address().port + "/api/";
  donor = await create("donor", "donor");
  seeker = await create("seeker", "seeker");
  admin = await create("staff", "donor");
  await db
    .collection("users")
    .updateOne({ email: "staff@example.test" }, { $set: { role: "admin" } });
});
after(async () => {
  await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
  await client?.close();
  await mongo?.stop();
});
test("anonymous access is denied", async () => assert.equal((await call("users")).status, 401));
test("duplicate emails are rejected", async () =>
  assert.equal((await call("register", "POST", account("DONOR"))).status, 409));
test("registration cannot grant admin access", async () =>
  assert.equal((await call("register", "POST", account("intruder", "admin"))).status, 400));
test("invalid blood group is rejected", async () =>
  assert.equal(
    (await call("register", "POST", { ...account("bad"), blood_group: "x" })).status,
    400,
  ));
test("incorrect password fails", async () =>
  assert.equal(
    (await call("login", "POST", { ...account("donor"), password: "wrong" })).status,
    401,
  ));
test("donor directory filters city and hides credentials", async () => {
  const { body } = await call("users?role=donor&city=test", "GET", undefined, donor);
  assert.equal(body.length, 1);
  assert.equal(body[0].digest, undefined);
  assert.equal(body[0].salt, undefined);
});
test("profile update cannot elevate role", async () => {
  await call("profile", "PUT", { ...profile, city: "Updated", role: "admin" }, donor);
  const { body } = await call("profile", "GET", undefined, donor);
  assert.equal(body.role, "donor");
  assert.equal(body.city, "Updated");
});
test("request uses signed-in user's identity", async () => {
  assert.equal(
    (
      await call(
        "requests",
        "POST",
        {
          patient_name: "Example",
          hospital_name: "Test",
          city: "City",
          blood_group: "A+",
          contact_number: "5550100100",
          user_id: "forged",
        },
        seeker,
      )
    ).status,
    201,
  );
  const { body } = await call("requests", "GET", undefined, donor);
  assert.equal(body[0].user_id, (await call("session", "GET", undefined, seeker)).body.user.id);
});
test("only an admin can create a camp", async () => {
  const data = { name: "Test Camp", address: "Test Hall", city: "City", starts_at: "2030-01-01" };
  assert.equal((await call("camps", "POST", data, donor)).status, 403);
  assert.equal((await call("camps", "POST", data, admin)).status, 201);
  campId = (await call("camps", "GET", undefined, donor)).body[0].id;
});
test("concurrent camp registrations count once and cancellation removes membership", async () => {
  await Promise.all(
    [1, 2, 3].map(() =>
      call("camps/" + campId + "/registration", "PUT", { registered: true }, donor),
    ),
  );
  assert.equal((await call("camps", "GET", undefined, donor)).body[0].count, 1);
  await call("camps/" + campId + "/registration", "PUT", { registered: false }, donor);
  assert.equal((await call("camps", "GET", undefined, donor)).body[0].registered, false);
});
test("donation history is private and only the owner can remove entries", async () => {
  entry = (await call("donations", "POST", { recipient_name: "Example" }, donor)).body.id;
  assert.ok(entry);
  assert.deepEqual((await call("donations", "GET", undefined, seeker)).body, []);
  assert.equal((await call("donations/" + entry, "DELETE", undefined, seeker)).status, 404);
  assert.equal((await call("donations/" + entry, "DELETE", undefined, donor)).status, 200);
});
test("logout invalidates the session", async () => {
  await call("logout", "POST", {}, donor);
  assert.equal((await call("profile", "GET", undefined, donor)).status, 401);
});
