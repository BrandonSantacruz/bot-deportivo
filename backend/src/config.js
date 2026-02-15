const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // Supabase
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_KEY,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,

  // Stripe
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,

  // Sports Data APIs
  apiFootballKey: process.env.API_FOOTBALL_KEY,
  oddsApiKey: process.env.ODDS_API_KEY,
  footballDataKey: process.env.FOOTBALL_DATA_KEY,
  sportDataApiKey: process.env.SPORT_DATA_API_KEY,

  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',

  // CORS
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Admin
  adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',

  // Email
  emailHost: process.env.EMAIL_HOST,
  emailPort: process.env.EMAIL_PORT,
  emailUser: process.env.EMAIL_USER,
  emailPassword: process.env.EMAIL_PASSWORD,
};
