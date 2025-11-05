"use strict";

const { setupTestApp } = require("../helpers/test-app");

let agent;
let close;
let profile;
let user;
let comment;

beforeAll(async () => {
    const setup = await setupTestApp();
    agent = setup.agent;
    close = setup.close;

    const profileResponse = await agent.get("/api/profile");
    expect(profileResponse.status).toBe(200);
    profile = profileResponse.body;

    const userResponse = await agent.post("/api/users").send({ name: "Commenter" });
    expect(userResponse.status).toBe(201);
    user = userResponse.body;
});

afterAll(async () => {
    if (close) {
        await close();
    }
});

describe("Comments API", () => {
    test("requires valid profileId when listing comments", async () => {
        const response = await agent.get("/api/comments");

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty("message");
    });

    test("creates a comment tied to the profile", async () => {
        const payload = {
            userId: user.id,
            profileId: profile._id,
            content: "Great profile!",
        };

        const response = await agent.post("/api/comments").send(payload);

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            content: payload.content,
            profileId: profile._id,
        });
        expect(response.body).toHaveProperty("id");

        expect(response.body.user).toMatchObject({
            id: user.id,
            name: user.name,
        });

        comment = response.body;
    });

    test("lists comments using the profile filter", async () => {
        const response = await agent.get("/api/comments").query({ profileId: profile._id });

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);

        const found = response.body.find((candidate) => candidate.id === comment.id);
        expect(found).toBeDefined();
        expect(found.user).toMatchObject({
            id: user.id,
            name: user.name,
        });
    });

    test("adds a like to the comment", async () => {
        const response = await agent.post(`/api/comments/${comment.id}/likes`).send({ userId: user.id });

        expect(response.status).toBe(200);
        expect(response.body.likeCount).toBe(1);
        expect(response.body.likes).toContain(user.id);

        comment = response.body;
    });

    test("removes a like from the comment", async () => {
        const response = await agent.delete(`/api/comments/${comment.id}/likes`).send({ userId: user.id });

        expect(response.status).toBe(200);
        expect(response.body.likeCount).toBe(0);
        expect(response.body.likes).not.toContain(user.id);
    });
});
