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

describe("Users API", () => {
    test("returns validation error when name is empty", async () => {
        const response = await agent.post("/api/users").send({ name: "" });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty("message");
    });

    test("creates and lists users", async () => {
        const create = await agent.post("/api/users").send({ name: "Jane Doe" });

        expect(create.status).toBe(201);
        expect(create.body).toMatchObject({
            name: "Jane Doe",
        });
        expect(create.body).toHaveProperty("id");

        const list = await agent.get("/api/users");

        expect(list.status).toBe(200);
        expect(Array.isArray(list.body)).toBe(true);
        expect(list.body.some((user) => user.id === create.body.id)).toBe(true);
    });
});
