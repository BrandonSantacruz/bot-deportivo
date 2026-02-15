#!/bin/bash

# PredictPro Installation Script
# This script automates the setup process

set -e

echo "🚀 PredictPro Setup Script"
echo "========================="

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js version: $NODE_VERSION"

# Install Frontend
echo ""
echo "📦 Installing Frontend dependencies..."
cd frontend
npm install
echo "✅ Frontend dependencies installed"

# Install Backend
echo ""
echo "📦 Installing Backend dependencies..."
cd ../backend
npm install
echo "✅ Backend dependencies installed"

# Setup environment files
echo ""
echo "📝 Setting up environment files..."
cd ../frontend
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "✅ Frontend .env.local created (update with your values)"
else
    echo "⚠️  Frontend .env.local already exists"
fi

cd ../backend
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Backend .env created (update with your values)"
else
    echo "⚠️  Backend .env already exists"
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update frontend/.env.local with your Supabase credentials"
echo "2. Update backend/.env with your Supabase and Stripe keys"
echo "3. Run DATABASE_SCHEMA.sql in your Supabase SQL editor"
echo "4. Start backend: cd backend && npm run dev"
echo "5. Start frontend: cd frontend && npm run dev"
