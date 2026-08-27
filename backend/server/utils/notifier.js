const axios = require('axios');

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

async function sendDiscordNotification(buildId, status, repoUrl) {
    if (!DISCORD_WEBHOOK_URL) {
        console.log('[Notifier] Discord webhook not configured, skipping notification');
        return;
    }

    const message = {
        content: `**InstaBuild Notification**\n**Build ID:** ${buildId}\n**Status:** ${status === "success" ? "SUCCESS" : "FAILED"}\n**Repo:** ${repoUrl}\nCheck Logs: http://localhost:5173/builds/${buildId}`,
    };

    try {
        await axios.post(DISCORD_WEBHOOK_URL, message);
        console.log('[Notifier] Discord notification sent');
    } catch (err) {
        console.error('[Notifier] Failed to send Discord notification:', err.message);
    }
}

module.exports = { sendDiscordNotification };
