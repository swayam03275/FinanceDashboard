import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../../src/app.js";
import Record from "../../src/models/Record.js";
import { User } from "../../src/models/User.js";

const createUser = async ({
  name,
  email,
  password,
  role,
  status = "active",
}) => {
  return User.create({ name, email, password, role, status });
};

describe("Public endpoints", () => {
  it("returns 200 for health endpoint", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("returns docs spec json", async () => {
    const res = await request(app).get("/docs.json");

    expect(res.status).toBe(200);
    expect(res.body.openapi).toBeTypeOf("string");
  });
});

describe("Auth and RBAC", () => {
  it("registers a user and gets profile with access token", async () => {
    const email = `viewer${Date.now()}@finance.local`;

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Viewer Test",
      email,
      password: "Viewer@123",
    });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.user.role).toBe("viewer");
    expect(registerRes.body.accessToken).toBeTruthy();

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${registerRes.body.accessToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe(email);
  });

  it("blocks viewer from admin user APIs", async () => {
    const viewerEmail = `viewer-rbac-${Date.now()}@finance.local`;

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Viewer RBAC",
      email: viewerEmail,
      password: "Viewer@123",
    });

    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${registerRes.body.accessToken}`);

    expect(res.status).toBe(403);
  });

  it("allows admin to access user listing", async () => {
    await createUser({
      name: "Admin Test",
      email: "admin-test@finance.local",
      password: "Admin@123",
      role: "admin",
    });

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "admin-test@finance.local",
      password: "Admin@123",
    });

    const usersRes = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${loginRes.body.accessToken}`);

    expect(usersRes.status).toBe(200);
    expect(usersRes.body.data.length).toBeGreaterThan(0);
  });

  it("refreshes access token using refresh token", async () => {
    const email = `refresh-${Date.now()}@finance.local`;

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Refresh User",
      email,
      password: "Refresh@123",
    });

    const refreshRes = await request(app).post("/api/auth/refresh").send({
      refreshToken: registerRes.body.refreshToken,
    });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.accessToken).toBeTruthy();
    expect(refreshRes.body.refreshToken).toBeTruthy();
  });

  it("revokes refresh session on logout-all", async () => {
    const email = `logout-all-${Date.now()}@finance.local`;

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Logout All User",
      email,
      password: "Logout@123",
    });

    const logoutAllRes = await request(app)
      .post("/api/auth/logout-all")
      .set("Authorization", `Bearer ${registerRes.body.accessToken}`);

    expect(logoutAllRes.status).toBe(204);

    const refreshRes = await request(app).post("/api/auth/refresh").send({
      refreshToken: registerRes.body.refreshToken,
    });

    expect(refreshRes.status).toBe(401);
  });
});

describe("Records APIs", () => {
  it("creates, lists, updates, and soft deletes a record", async () => {
    await createUser({
      name: "Analyst Test",
      email: "analyst-test@finance.local",
      password: "Analyst@123",
      role: "analyst",
    });

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "analyst-test@finance.local",
      password: "Analyst@123",
    });

    const token = loginRes.body.accessToken;

    const createRes = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${token}`)
      .send({
        amount: 1200,
        type: "expense",
        category: "Rent",
        date: "2026-04-01",
        notes: "April rent",
      });

    expect(createRes.status).toBe(201);

    const listRes = await request(app)
      .get("/api/records?search=Rent&page=1&limit=10")
      .set("Authorization", `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.pagination.page).toBe(1);
    expect(listRes.body.data.length).toBe(1);

    const recordId = createRes.body._id;

    const patchRes = await request(app)
      .patch(`/api/records/${recordId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ notes: "April rent paid" });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.notes).toBe("April rent paid");

    const deleteRes = await request(app)
      .delete(`/api/records/${recordId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteRes.status).toBe(204);

    const dbRecord = await Record.findById(recordId).lean();
    expect(dbRecord.isDeleted).toBe(true);
  });

  it("returns 401 for records endpoint without token", async () => {
    const res = await request(app).get("/api/records");

    expect(res.status).toBe(401);
  });

  it("returns 400 for invalid record payload", async () => {
    await createUser({
      name: "Analyst Validation",
      email: "analyst-validation@finance.local",
      password: "Analyst@123",
      role: "analyst",
    });

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "analyst-validation@finance.local",
      password: "Analyst@123",
    });

    const token = loginRes.body.accessToken;

    const invalidRes = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${token}`)
      .send({
        amount: -10,
        type: "expense",
        category: "Invalid",
        date: "2026-04-01",
      });

    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.message).toBe("Validation failed");
  });
});

describe("Summary APIs", () => {
  it("allows viewer to access summaries", async () => {
    const email = `summary-viewer-${Date.now()}@finance.local`;

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Summary Viewer",
      email,
      password: "Viewer@123",
    });

    const res = await request(app)
      .get("/api/summaries")
      .set("Authorization", `Bearer ${registerRes.body.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.totals).toHaveProperty("income");
    expect(res.body.totals).toHaveProperty("expenses");
    expect(res.body.totals).toHaveProperty("netBalance");
  });
});
