const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const Build = require('../models/build.js');
const authMiddleware = require('../middleware/authmiddleware');

router.get('/builds/:id/stream', authMiddleware, (req, res) => {
    const buildId = req.params.id;
    const logsPath = path.join(__dirname, '..', '..', 'builds', buildId, 'logs.txt');

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    let fileSize = 0;
    let interval;

    const sendExisting = () => {
        try {
            if (fs.existsSync(logsPath)) {
                const content = fs.readFileSync(logsPath, 'utf8');
                if (content.length > fileSize) {
                    const newContent = content.slice(fileSize);
                    fileSize = content.length;
                    res.write(`data: ${JSON.stringify({ type: 'log', content: newContent })}\n\n`);
                }
            }
        } catch (e) {
            // File may not exist yet during early build phases
        }
    };

    const checkBuildStatus = async () => {
        try {
            const build = await Build.findOne({ buildId });
            if (build && ['success', 'failed', 'timeout'].includes(build.status)) {
                sendExisting();
                res.write(`data: ${JSON.stringify({ type: 'complete', status: build.status })}\n\n`);
                clearInterval(interval);
                res.end();
            }
        } catch (e) {
            // Continue polling
        }
    };

    sendExisting();
    interval = setInterval(() => {
        sendExisting();
        checkBuildStatus();
    }, 1000);

    req.on('close', () => {
        clearInterval(interval);
    });
});

router.post('/builds/:id/analyze', authMiddleware, async (req, res) => {
    const buildId = req.params.id;

    try {
        const build = await Build.findOne({ buildId, userId: req.userId });
        if (!build) {
            return res.status(404).json({ message: 'Build not found' });
        }

        if (build.aiAnalysis && build.aiAnalysis.rootCause) {
            return res.json({
                message: 'Analysis already exists',
                analysis: build.aiAnalysis
            });
        }

        const scriptPath = path.join(__dirname, '..', '..', 'ai_core', 'analyze_cli.py');
        const python = spawn('python3', [scriptPath, buildId]);

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        python.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        python.on('close', async (code) => {
            try {
                let analysis;
                if (code === 0 && output.trim()) {
                    analysis = JSON.parse(output.trim());
                } else {
                    analysis = {
                        rootCause: errorOutput || 'AI analysis process failed',
                        severity: 'unknown',
                        suggestedFix: 'Check that AI provider is configured correctly',
                        errorCategory: 'unknown',
                    };
                }

                await Build.findOneAndUpdate(
                    { buildId },
                    {
                        $set: {
                            'aiAnalysis.rootCause': analysis.root_cause || analysis.rootCause,
                            'aiAnalysis.severity': analysis.severity,
                            'aiAnalysis.suggestedFix': analysis.suggested_fix || analysis.suggestedFix,
                            'aiAnalysis.errorCategory': analysis.error_category || analysis.errorCategory,
                            'aiAnalysis.analyzedAt': new Date(),
                        }
                    }
                );

                res.json({ message: 'Analysis complete', analysis });
            } catch (parseError) {
                res.status(500).json({ message: 'Failed to parse AI analysis', error: parseError.message });
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error running analysis', error: error.message });
    }
});

module.exports = router;
