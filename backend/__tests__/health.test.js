
const request = require("supertest");
const createApp = require("../app");

let app;

beforeAll(async () => {
  app = await createApp({}); // dummy db, health route doesn't use it
});

test("GET / returns API index", async () => {
  const res = await request(app).get("/");
  expect(res.status).toBe(200);
  expect(res.body.message).toContain("SmartHire API is running");
  expect(res.body.endpoints).toBeDefined();
});