const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const winston = require('winston');
const { signup, login } = require('./auth/controller');
const { createSubscription, handleWebhook } = require('./stripe/controller');
const { pushToGitHub } = require('./utils/githubSync');
const { sendEmail } = require('./utils/email');
const { sendSMS } = require('./utils/sms');
const { checkTenantAccess } = require('./auth/middleware');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

app.use(cors());
app.use(express.json());

// Rate limiting per tenant
const tenantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  keyGenerator: (req) => req.headers['x-tenant-id'] || req.ip
});
app.use(tenantLimiter);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => logger.info('MongoDB connected'))
  .catch(err => logger.error('MongoDB error:', err));

app.get('/', (req, res) => res.send('Pro Backend is running 🚀'));

app.post('/api/auth/signup', signup);
app.post('/api/auth/login', login);
app.post('/api/stripe/create-subscription', createSubscription);
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleWebhook);
app.post('/api/github/push', pushToGitHub);
app.post('/api/email/send', sendEmail);
app.post('/api/sms/send', sendSMS);
app.get('/api/tenants', checkTenantAccess, (req, res) => res.json({ tenants: ['tenant1', 'tenant2'] }));
app.get('/api/users/me', checkTenantAccess, (req, res) => res.json({ user: req.user }));

app.listen(PORT, () => {
  logger.info(`Pro Backend running on port ${PORT}`);
});
