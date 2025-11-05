"use strict";

const express = require("express");

module.exports = function usersRouter(User) {
    const router = express.Router();

    router.post("/", async (req, res, next) => {
        try {
            const { name } = req.body || {};

            if (!name || typeof name !== "string" || !name.trim()) {
                return res.status(400).json({ message: "Name is required." });
            }

            const user = await User.create({ name: name.trim() });

            return res.status(201).json(formatUser(user));
        } catch (error) {
            return next(error);
        }
    });

    router.get("/", async (req, res, next) => {
        try {
            const users = await User.find().sort({ createdAt: -1 }).lean();

            return res.json(users.map(formatUser));
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

function formatUser(user) {
    return {
        id: String(user._id),
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}
