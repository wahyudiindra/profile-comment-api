"use strict";

const express = require("express");

module.exports = function profileRoutes(Profile) {
    const router = express.Router();

    router.get("", async (req, res, next) => {
        try {
            let profile = await Profile.findOne().sort({ createdAt: -1 }).lean();

            if (!profile) {
                const created = await Profile.create({
                    name: "A Martinez",
                    description: "Adolph Larrue Martinez III.",
                    mbti: "ISFJ",
                    enneagram: "9w3",
                    variant: "sp/so",
                    tritype: "725",
                    socionics: "SEE",
                    sloan: "RCOEN",
                    psyche: "FEVL",
                    temperaments: "Phlegmatic",
                    image: "https://soulverse.boo.world/images/1.png",
                });
                profile = created.toObject();
            }

            return res.json(profile);
        } catch (error) {
            return next(error);
        }
    });

    return router;
};
