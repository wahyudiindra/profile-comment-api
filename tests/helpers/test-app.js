"use strict";

const request = require("supertest");

const bootstrap = require("../../app");

async function setupTestApp() {
    const { app, close } = await bootstrap();
    const agent = request(app);

    return { app, agent, close };
}

module.exports = {
    setupTestApp,
};
