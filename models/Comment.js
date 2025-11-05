"use strict";

const mongoose = require("mongoose");

const { Schema } = mongoose;

const commentSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        profile: {
            type: Schema.Types.ObjectId,
            ref: "Profile",
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 2000,
        },
        likes: [
            {
                type: Schema.Types.ObjectId,
                ref: "User",
            },
        ],
    },
    {
        timestamps: true,
    }
);

commentSchema.index({ createdAt: -1 });
commentSchema.virtual("likeCount").get(function likeCount() {
    return this.likes?.length || 0;
});

module.exports = mongoose.model("Comment", commentSchema);
