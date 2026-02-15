const express = require('express');
const cors = require('cors');
const config = require('./config');
const predictionsRouter = require('./routes/predictions');
const subscriptionsRouter = require('./routes/subscriptions');
const usersRouter = require('./routes/users');
const adminRouter = require('./routes/admin');
const blogRouter = require('./routes/blog');
const sportsRouter = require('./routes/sports');
const logger = require('./utils/logger');

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl,
  credentials: true
}));

app.use(express.json());

// Routes
app.use('/api/predictions', predictionsRouter);
app.use('/api/subscriptions', subscriptionsRouter);
app.use('/api/users', usersRouter);
app.use('/api/admin', adminRouter);
app.use('/api/blog', blogRouter);
app.use('/api/sports', sportsRouter); // New sports data route

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV
  });
});

// Error handling
app.use((err, req, res, next) => {
  logger.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const PORT = config.PORT;
app.listen(PORT, () => {
  logger.success(`Server running on port ${PORT}`);
  logger.info(`Environment: ${config.NODE_ENV}`);
  logger.info(`Frontend URL: ${config.frontendUrl}`);
});
