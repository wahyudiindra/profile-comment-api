"use strict";

const express = require("express");
const path = require("path");

const { connect, disconnect } = require("./db/mongoose");
const Profile = require("./models/Profile");
const User = require("./models/User");
const Comment = require("./models/Comment");
const registerProfileRoutes = require("./routes/api/profile");
const registerUserRoutes = require("./routes/api/users");
const registerCommentRoutes = require("./routes/api/comments");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const port = process.env.PORT || 3000;

function createApp() {
    const app = express();

    app.set("view engine", "ejs");
    app.set("views", path.join(__dirname, "views"));
    app.use(express.static(path.join(__dirname, "public")));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use("/api/users", registerUserRoutes(User));
    app.use("/api/comments", registerCommentRoutes(Comment, User, Profile));
    app.use("/api/profile", registerProfileRoutes(Profile));

    const openapiDocument = YAML.load(path.join(__dirname, "docs/openapi.yaml"));
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));

    return app;
}

function setupGracefulShutdown(server, close) {
    let shuttingDown = false;

    const handleSignal = async (signal) => {
        if (shuttingDown) {
            return;
        }
        shuttingDown = true;

        try {
            console.log(`Received ${signal}. Shutting down gracefully...`);
            await close();
            process.exit(0);
        } catch (error) {
            console.error("Error during shutdown", error);
            process.exit(1);
        }
    };

    ["SIGINT", "SIGTERM"].forEach((signal) => {
        process.on(signal, () => handleSignal(signal));
    });
}

async function bootstrap() {
    await connect();

    const app = createApp();
    const server = app.listen(port, () => {
        console.log("Express started. Listening on %s", port);
    });

    const close = async () => {
        await disconnect();
        await new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    };

    if (require.main === module) {
        setupGracefulShutdown(server, close);
    }

    return { app, server, close };
}

if (require.main === module) {
    bootstrap().catch((error) => {
        console.error("Failed to start server", error);
        process.exit(1);
    });
}

module.exports = bootstrap;
