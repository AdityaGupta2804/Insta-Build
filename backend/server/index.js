const express = require('express');
const connectDB = require('./config/db.js');
const triggerRoute = require('./routes/triggerRoutes.js');
const buildRoute = require('./routes/buildRoutes.js');
const analysisRoute = require('./routes/analysisRoutes.js');
const cors = require('cors');
const authRoutes = require('./routes/auth');

require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.CORS_ORIGIN || ['http://localhost:5173', 'http://localhost:8080'],
    credentials: true,
}));

app.use('/api/auth', authRoutes);

connectDB();

app.use('/api', triggerRoute);
app.use('/api', buildRoute);
app.use('/api', analysisRoute);

app.get('/api/health', async (req, res) => {
    const mongoose = require('mongoose');
    const dbState = mongoose.connection.readyState;
    res.json({
        status: 'ok',
        db: dbState === 1 ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString(),
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
