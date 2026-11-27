const request = require("supertest");
const createApp = require("../app");

let app;

beforeAll(async () => {
  app = await createApp({}); // dummy db, health route doesn't use it
});

test("GET / returns API banner", async () => {
  const res = await request(app).get("/");
  expect(res.status).toBe(200);
  expect(res.text).toContain("Placement Tracker API is running");
});