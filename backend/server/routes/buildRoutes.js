const express = require('express');
const router = express.Router();
const Build = require('../models/build.js');
const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');
const authMiddleware = require('../middleware/authmiddleware');

router.get('/builds', authMiddleware, async (req, res) => {
    try {
        const builds = await Build.find({ userId: req.userId })
            .select('buildId repoUrl status createdAt completedAt duration aiAnalysis')
            .sort({ createdAt: -1 });
        res.json(builds);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching builds' });
    }
});

router.get('/builds/:id', authMiddleware, async (req, res) => {
    try {
        const build = await Build.findOne({ buildId: req.params.id, userId: req.userId });
        if (!build) return res.status(404).json({ message: 'Build not found' });

        const buildDir = path.join(__dirname, `../../builds/${build.buildId}`);
        let status = null;
        let logs = '';

        try {
            const statusRaw = await fsPromises.readFile(path.join(buildDir, 'status.json'), 'utf8');
            status = JSON.parse(statusRaw);
        } catch (e) {
            status = { status: build.status, steps: {} };
        }

        try {
            logs = await fsPromises.readFile(path.join(buildDir, 'logs.txt'), 'utf8');
        } catch (e) {
            logs = '';
        }

        res.json({
            buildId: build.buildId,
            repoUrl: build.repoUrl,
            status,
            logs,
            aiAnalysis: build.aiAnalysis || null,
            deploymentUrls: build.deploymentUrls,
            duration: build.duration,
            createdAt: build.createdAt,
            completedAt: build.completedAt,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching build details' });
    }
});

router.get('/logs/:id/download', authMiddleware, async (req, res) => {
    const buildId = req.params.id;

    try {
        const build = await Build.findOne({ buildId, userId: req.userId });
        if (!build) {
            return res.status(404).json({ message: 'Build not found' });
        }

        const logsPath = path.join(__dirname, '..', '..', 'builds', buildId, 'logs.txt');

        try {
            await fsPromises.access(logsPath);
        } catch {
            return res.status(404).json({ message: 'Logs file not found' });
        }

        res.download(logsPath, `logs-${buildId}.txt`, (err) => {
            if (err && !res.headersSent) {
                res.status(500).json({ message: 'Error sending file' });
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Error downloading logs' });
    }
});

router.post('/update-deployment', async (req, res) => {
    const { buildId, frontendUrl, backendUrl } = req.body;

    if (!buildId) {
        return res.status(400).json({ error: 'buildId is required' });
    }

    try {
        const updatedBuild = await Build.findOneAndUpdate(
            { buildId },
            {
                $set: {
                    'deploymentUrls.frontend': frontendUrl || null,
                    'deploymentUrls.backend': backendUrl || null,
                },
            },
            { new: true }
        );

        if (!updatedBuild) {
            return res.status(404).json({ message: 'Build not found' });
        }

        res.status(200).json({ message: 'Deployment URLs updated', data: updatedBuild });
    } catch (err) {
        res.status(500).json({ error: 'Server error', details: err.message });
    }
});

module.exports = router;
