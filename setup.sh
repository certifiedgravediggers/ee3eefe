#!/bin/bash

# Encrypted Chat Application Setup Script
# This script helps you set up the development environment

set -e  # Exit on error

echo "🔐 Encrypted Chat Application Setup"
echo "===================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version 18+ required (you have $(node -v))${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js $(node -v) detected${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ npm $(npm -v) detected${NC}"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
echo ""

echo "Installing root dependencies..."
npm install

echo ""
echo "Installing client dependencies..."
cd client && npm install && cd ..

echo ""
echo "Installing server dependencies..."
cd server && npm install && cd ..

echo ""
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Setup environment files
echo "⚙️  Setting up environment files..."
echo ""

# Server .env
if [ ! -f "server/.env" ]; then
    echo "Creating server/.env from template..."
    cp server/.env.example server/.env
    
    # Generate JWT secret
    JWT_SECRET=$(openssl rand -base64 32 2>/dev/null || echo "CHANGE-THIS-SECRET-IN-PRODUCTION-$(date +%s)")
    
    # Update .env file
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s|JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" server/.env
    else
        # Linux
        sed -i "s|JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" server/.env
    fi
    
    echo -e "${GREEN}✓ Created server/.env with generated JWT secret${NC}"
else
    echo -e "${YELLOW}⚠ server/.env already exists, skipping${NC}"
fi

# Client .env
if [ ! -f "client/.env" ]; then
    echo "Creating client/.env from template..."
    cp client/.env.example client/.env
    echo -e "${GREEN}✓ Created client/.env${NC}"
else
    echo -e "${YELLOW}⚠ client/.env already exists, skipping${NC}"
fi

echo ""

# Database setup
echo "🗄️  Database Configuration"
echo ""
echo "Choose your database:"
echo "1) SQLite (recommended for development)"
echo "2) PostgreSQL (recommended for production)"
read -p "Enter choice [1-2]: " db_choice

if [ "$db_choice" = "2" ]; then
    echo ""
    echo "PostgreSQL Configuration"
    echo "------------------------"
    read -p "Database host [localhost]: " db_host
    db_host=${db_host:-localhost}
    
    read -p "Database port [5432]: " db_port
    db_port=${db_port:-5432}
    
    read -p "Database name [encrypted_chat]: " db_name
    db_name=${db_name:-encrypted_chat}
    
    read -p "Database user [postgres]: " db_user
    db_user=${db_user:-postgres}
    
    read -sp "Database password: " db_pass
    echo ""
    
    DATABASE_URL="postgresql://${db_user}:${db_pass}@${db_host}:${db_port}/${db_name}"
    
    # Update server/.env
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s|DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|" server/.env
    else
        sed -i "s|DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|" server/.env
    fi
    
    echo -e "${GREEN}✓ PostgreSQL configured${NC}"
    echo ""
    echo -e "${YELLOW}Note: Make sure PostgreSQL is running and the database exists${NC}"
    echo "Create database with: createdb $db_name"
else
    echo -e "${GREEN}✓ Using SQLite (database.sqlite will be created automatically)${NC}"
fi

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📝 Next Steps:"
echo "-------------"
echo ""
echo "1. Review configuration files:"
echo "   - server/.env (backend configuration)"
echo "   - client/.env (frontend configuration)"
echo ""
echo "2. Start the development servers:"
echo "   npm run dev"
echo ""
echo "3. Open your browser:"
echo "   http://localhost:5173"
echo ""
echo "4. Create an account and start chatting!"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Setup and usage"
echo "   - DEPLOYMENT.md - Production deployment"
echo "   - ARCHITECTURE.md - Technical details"
echo "   - SECURITY.md - Security information"
echo ""
echo "🐛 Issues? Check the troubleshooting section in README.md"
echo ""
echo -e "${GREEN}Happy chatting! 🎉${NC}"
