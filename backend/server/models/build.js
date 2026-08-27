const mongoose = require('mongoose');

const buildSchema = new mongoose.Schema({
    buildId: {
        type: String,
        required: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    repoUrl: {
        type: String,
    },
    status: {
        type: String,
        default: 'pending',
    },
    deploymentUrls: {
        frontend: { type: String, default: null },
        backend: { type: String, default: null },
    },
    tokensUsed: {
        frontend: { type: String, default: null },
        backend: { type: String, default: null },
    },
    aiAnalysis: {
        rootCause: { type: String, default: null },
        severity: { type: String, default: null },
        suggestedFix: { type: String, default: null },
        errorCategory: { type: String, default: null },
        analyzedAt: { type: Date, default: null },
    },
    duration: {
        type: Number,
        default: null,
    },
    completedAt: {
        type: Date,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model('Build', buildSchema, 'job');
