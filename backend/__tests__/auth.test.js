const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { MongoClient } = require("mongodb");
const createApp = require("../app");

let mongod, client, db, app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  client = new MongoClient(mongod.getUri());
  await client.connect();
  db = client.db("test");
  app = await createApp(db);
}, 60000);

afterAll(async () => {
  if (client) await client.close();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await db.collection("students").deleteMany({});
});

const validUser = {
  name: "Baljeet",
  email: "baljeet@example.com",
  password: "secret123",
  role: "student",
};

describe("POST /auth/register", () => {
  test("creates a user and hashes the password", async () => {
    const res = await request(app).post("/auth/register").send(validUser);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");

    const stored = await db.collection("students").findOne({ email: validUser.email });
    expect(stored).toBeTruthy();
    expect(stored.password).not.toBe(validUser.password);
    expect(stored.password.startsWith("$2")).toBe(true); // bcrypt hash
  });

  test("rejects duplicate email", async () => {
    await request(app).post("/auth/register").send(validUser);
    const res = await request(app).post("/auth/register").send(validUser);

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already registered/i);
  });

  test("rejects invalid role", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ ...validUser, email: "x@y.com", role: "admin" });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/invalid role/i);
  });

  test("rejects missing fields", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "a@b.com" });

    expect(res.status).toBe(400);
  });
});

describe("POST /auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/auth/register").send(validUser);
  });

  test("returns a token on valid credentials", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(typeof res.body.token).toBe("string");
  });

  test("rejects wrong password", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: validUser.email, password: "wrongpass" });

    expect(res.status).toBe(401);
  });

  test("rejects unknown email", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "nobody@example.com", password: "whatever" });

    expect(res.status).toBe(401);
  });
});

describe("RBAC on protected route (GET /users/profile)", () => {
  test("401 without token", async () => {
    const res = await request(app).get("/users/profile");
    expect(res.status).toBe(401);
  });

  test("401 with malformed token", async () => {
    const res = await request(app)
      .get("/users/profile")
      .set("Authorization", "Bearer not-a-real-token");
    expect(res.status).toBe(401);
  });

  test("200 with valid token and returns user without password", async () => {
    await request(app).post("/auth/register").send(validUser);
    const login = await request(app)
      .post("/auth/login")
      .send({ email: validUser.email, password: validUser.password });

    const token = login.body.token;
    const res = await request(app)
      .get("/users/profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(validUser.email);
    expect(res.body.password).toBeUndefined();
  });
});