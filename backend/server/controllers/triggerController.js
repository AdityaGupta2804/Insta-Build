const { spawn } = require('child_process');
const Build = require('../models/build');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs').promises;
const { sendDiscordNotification } = require('../utils/notifier');

const triggerBuild = async (req, res) => {
    const { repoUrl, vercel_token, render_hook } = req.body;

    if (!repoUrl) {
        return res.status(400).json({ error: 'repoUrl is required' });
    }

    const buildId = uuidv4();
    const startTime = Date.now();

    const build = new Build({
        buildId,
        userId: req.userId,
        repoUrl,
        status: 'running',
        tokensUsed: {
            frontend: vercel_token || null,
            backend: render_hook || null
        }
    });

    await build.save();

    const scriptPath = path.join(__dirname, '../../ci-core/main.py');
    const python = spawn('python3', [scriptPath, repoUrl, buildId], {
        env: { ...process.env }
    });

    let pythonOutput = '';

    python.stdout.on('data', (data) => {
        pythonOutput += data.toString();
        console.log(`[Build ${buildId}] ${data}`);
    });

    python.stderr.on('data', (data) => {
        pythonOutput += data.toString();
        console.error(`[Build ${buildId}] stderr: ${data}`);
    });

    python.on('close', async (code) => {
        const duration = Date.now() - startTime;
        try {
            const buildDir = path.join(__dirname, `../../builds/${buildId}`);
            let finalStatus = 'failed';

            try {
                const statusJson = await fs.readFile(path.join(buildDir, 'status.json'), 'utf8');
                const statusData = JSON.parse(statusJson);
                finalStatus = statusData.status === 'SUCCESS' ? 'success' : 'failed';
            } catch (e) {
                finalStatus = code === 0 ? 'success' : 'failed';
            }

            await Build.findOneAndUpdate(
                { buildId },
                {
                    status: finalStatus,
                    duration,
                    completedAt: new Date()
                }
            );

            console.log(`[Build ${buildId}] completed: ${finalStatus} (${duration}ms)`);

            if (process.env.DISCORD_WEBHOOK_URL) {
                await sendDiscordNotification(buildId, finalStatus, repoUrl);
            }
        } catch (error) {
            console.error(`[Build ${buildId}] Error updating status:`, error);
        }
    });

    res.json({ message: 'Build triggered', buildId });
};

module.exports = triggerBuild;
