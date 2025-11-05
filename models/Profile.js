'use strict';

const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    mbti: { type: String, required: true },
    enneagram: { type: String, required: true },
    variant: { type: String, required: true },
    tritype: { type: String, required: true },
    socionics: { type: String, required: true },
    sloan: { type: String, required: true },
    psyche: { type: String, required: true },
    temperaments: { type: String, default: '' },
    image: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Profile', profileSchema);
