import fs from "fs";
import os from "os";
import path from "path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "homepage-admin-test-"));

vi.mock("utils/auth", () => ({
  withAuth: (handler) => handler,
}));

vi.mock("utils/config/config", () => ({
  CONF_DIR: tempDir,
  default: vi.fn(() => true),
}));

vi.mock("utils/logger", () => ({
  default: () => ({
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  }),
}));

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(key, value) {
      this.headers[key] = value;
    },
    json(data) {
      this.body = data;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    },
  };
  return res;
}

describe("admin API routes", () => {
  beforeEach(() => {
    fs.writeFileSync(path.join(tempDir, "settings.yaml"), "title: My Dashboard\n", "utf8");
  });

  afterEach(() => {
    for (const f of fs.readdirSync(tempDir)) {
      fs.unlinkSync(path.join(tempDir, f));
    }
  });

  it("GET /api/admin/config reads and parses a valid config file", async () => {
    const { default: handler } = await import("./config");
    const req = { method: "GET", query: { file: "settings.yaml" } };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.file).toBe("settings.yaml");
    expect(res.body.parsed).toEqual({ title: "My Dashboard" });
  });

  it("PUT /api/admin/config rejects unsupported files", async () => {
    const { default: handler } = await import("./config");
    const req = { method: "PUT", body: { file: "../secret.yaml", raw: "a: 1" } };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(400);
  });

  it("PUT /api/admin/config saves parsed object as YAML", async () => {
    const { default: handler } = await import("./config");
    const req = { method: "PUT", body: { file: "settings.yaml", parsed: { title: "Updated" } } };
    const res = createMockRes();

    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.parsed).toEqual({ title: "Updated" });
    expect(fs.readFileSync(path.join(tempDir, "settings.yaml"), "utf8")).toContain("Updated");
  });

  it("GET /api/admin/backup exports existing YAML files", async () => {
    const { default: backupHandler } = await import("./backup");
    const req = { method: "GET" };
    const res = createMockRes();

    await backupHandler(req, res);

    expect(res.statusCode).toBe(200);
    const payload = JSON.parse(res.body);
    expect(payload.version).toBe(1);
    expect(payload.files["settings.yaml"]).toBe("title: My Dashboard\n");
  });

  it("POST /api/admin/restore validates and restores YAML files", async () => {
    const { default: restoreHandler } = await import("./restore");
    const req = {
      method: "POST",
      body: {
        files: {
          "bookmarks.yaml": "- Dev:\n  - GitHub:\n    - href: https://github.com\n",
        },
      },
    };
    const res = createMockRes();

    await restoreHandler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.restored).toEqual(["bookmarks.yaml"]);
    expect(fs.existsSync(path.join(tempDir, "bookmarks.yaml"))).toBe(true);
  });
});
