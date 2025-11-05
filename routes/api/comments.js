"use strict";

const express = require("express");
const mongoose = require("mongoose");

module.exports = function commentsRouter(Comment, User, Profile) {
    const router = express.Router();

    router.post("/", async (req, res, next) => {
        try {
            const { userId, profileId, content } = req.body || {};

            if (!userId || !mongoose.isValidObjectId(userId)) {
                return res.status(400).json({ message: "Valid userId is required." });
            }

            if (!profileId || !mongoose.isValidObjectId(profileId)) {
                return res.status(400).json({ message: "Valid profileId is required." });
            }

            const [user, profile] = await Promise.all([User.findById(userId), Profile.findById(profileId)]);

            if (!user) {
                return res.status(404).json({ message: "User not found." });
            }

            if (!profile) {
                return res.status(404).json({ message: "Profile not found." });
            }

            if (!content || typeof content !== "string" || !content.trim()) {
                return res.status(400).json({ message: "Content is required." });
            }

            const comment = await Comment.create({
                user: user._id,
                profile: profile._id,
                content: content.trim(),
            });

            const created = await Comment.findById(comment._id).populate("user", "name").lean();

            return res.status(201).json(formatComment(created));
        } catch (error) {
            return next(error);
        }
    });

    router.get("/", async (req, res, next) => {
        try {
            const { profileId, userId, sort = "latest", limit } = req.query;

            if (!profileId || !mongoose.isValidObjectId(profileId)) {
                return res.status(400).json({ message: "Valid profileId query is required." });
            }

            const filter = { profile: profileId };

            if (userId) {
                if (!mongoose.isValidObjectId(userId)) {
                    return res.status(400).json({ message: "Invalid userId filter." });
                }
                filter.user = userId;
            }

            const maxLimit = 100;
            const parsedLimit = Number(limit);
            const pageLimit =
                Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, maxLimit) : maxLimit;

            let comments = await Comment.find(filter).populate("user", "name").lean();

            comments = comments.map(formatComment);

            comments.sort((a, b) => {
                switch (sort) {
                    case "oldest":
                        return new Date(a.createdAt) - new Date(b.createdAt);
                    case "popular": {
                        const likeDiff = b.likeCount - a.likeCount;
                        return likeDiff !== 0 ? likeDiff : new Date(b.createdAt) - new Date(a.createdAt);
                    }
                    case "latest":
                    default:
                        return new Date(b.createdAt) - new Date(a.createdAt);
                }
            });

            return res.json(comments.slice(0, pageLimit));
        } catch (error) {
            return next(error);
        }
    });

    router.post("/:id/likes", async (req, res, next) => {
        try {
            const { id } = req.params;
            const { userId } = req.body || {};

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ message: "Invalid comment id." });
            }

            if (!userId || !mongoose.isValidObjectId(userId)) {
                return res.status(400).json({ message: "Valid userId is required." });
            }

            const [comment, user] = await Promise.all([Comment.findById(id), User.findById(userId)]);

            if (!comment) {
                return res.status(404).json({ message: "Comment not found." });
            }

            if (!user) {
                return res.status(404).json({ message: "User not found." });
            }

            const hasLiked = comment.likes.some((likeId) => likeId.equals(user._id));

            if (!hasLiked) {
                comment.likes.push(user._id);
                await comment.save();
            }

            const updated = await Comment.findById(comment._id).populate("user", "name").lean();

            return res.json(formatComment(updated));
        } catch (error) {
            return next(error);
        }
    });

    router.delete("/:id/likes", async (req, res, next) => {
        try {
            const { id } = req.params;
            const { userId } = req.body || req.query;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ message: "Invalid comment id." });
            }

            if (!userId || !mongoose.isValidObjectId(userId)) {
                return res.status(400).json({ message: "Valid userId is required." });
            }

            const [comment, user] = await Promise.all([Comment.findById(id), User.findById(userId)]);

            if (!comment) {
                return res.status(404).json({ message: "Comment not found." });
            }

            if (!user) {
                return res.status(404).json({ message: "User not found." });
            }

            const likeIndex = comment.likes.findIndex((likeId) => likeId.equals(user._id));

            if (likeIndex !== -1) {
                comment.likes.splice(likeIndex, 1);
                await comment.save();
            }

            const updated = await Comment.findById(comment._id).populate("user", "name").lean();

            return res.json(formatComment(updated));
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

function formatComment(comment) {
    return {
        id: String(comment._id),
        user: comment.user
            ? {
                  id: String(comment.user._id || comment.user),
                  name: comment.user.name,
              }
            : undefined,
        profileId: comment.profile ? String(comment.profile) : null,
        content: comment.content,
        likeCount: Array.isArray(comment.likes) ? comment.likes.length : 0,
        likes: Array.isArray(comment.likes) ? comment.likes.map((likeId) => String(likeId)) : [],
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
    };
}
