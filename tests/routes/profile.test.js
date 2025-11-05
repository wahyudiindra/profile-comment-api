"use strict";

const { setupTestApp } = require("../helpers/test-app");

let agent;
let close;

beforeAll(async () => {
    const setup = await setupTestApp();
    agent = setup.agent;
    close = setup.close;
});

afterAll(async () => {
    if (close) {
        await close();
    }
});

describe("Profile API", () => {
    test("returns active profile and reuses created profile on subsequent calls", async () => {
        const first = await agent.get("/api/profile");

        expect(first.status).toBe(200);
        expect(first.body).toHaveProperty("_id");
        expect(first.body).toMatchObject({
            name: expect.any(String),
            description: expect.any(String),
            image: expect.any(String),
        });

        const second = await agent.get("/api/profile");

        expect(second.status).toBe(200);
        expect(second.body._id).toBe(first.body._id);
    });
});
