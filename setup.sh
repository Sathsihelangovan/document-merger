#!/bin/bash

# Document Merger - Automated Setup Script
# This script sets up the entire project in one go

set -e

echo "========================================"
echo "🚀 Document Merger - Setup Script"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js version
echo -e "${BLUE}Checking Node.js version...${NC}"
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${YELLOW}⚠️  Node.js 18+ is required${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js version: $(node -v)${NC}"
echo ""

# Setup Frontend
echo -e "${BLUE}Setting up Frontend...${NC}"
if [ ! -d "frontend" ]; then
    echo "Creating React project with Vite..."
    npx create-vite@latest frontend -- --template react-ts
fi

cd frontend

echo "Installing frontend dependencies..."
npm install \
    react-hook-form \
    lucide-react \
    pdfjs-dist \
    axios \
    react-router-dom

npm install -D \
    tailwindcss \
    postcss \
    autoprefixer

# Initialize Tailwind
npx tailwindcss init -p > /dev/null 2>&1 || true

echo -e "${GREEN}✓ Frontend setup complete${NC}"
cd ..
echo ""

# Setup Backend
echo -e "${BLUE}Setting up Backend...${NC}"
if [ ! -d "backend" ]; then
    mkdir -p backend
fi

cd backend

# Initialize npm if needed
if [ ! -f "package.json" ]; then
    npm init -y > /dev/null
fi

echo "Installing backend dependencies..."
npm install \
    express \
    cors \
    dotenv \
    multer \
    pdf-lib \
    pdfkit \
    uuid \
    fs-extra

npm install -D \
    typescript \
    @types/node \
    @types/express \
    @types/multer \
    @types/fs-extra \
    ts-node

# Initialize TypeScript
if [ ! -f "tsconfig.json" ]; then
    npx tsc --init > /dev/null 2>&1 || true
fi

# Create directory structure
mkdir -p src/{routes,controllers,middleware,utils}
mkdir -p uploads templates output

# Create .env file
if [ ! -f ".env" ]; then
    cat > .env << EOF
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
UPLOAD_DIR=./uploads
TEMPLATES_DIR=./templates
MAX_FILE_SIZE=50000000
EOF
    echo -e "${GREEN}✓ Created .env file${NC}"
fi

echo -e "${GREEN}✓ Backend setup complete${NC}"
cd ..
echo ""

# Create .gitignore
echo -e "${BLUE}Creating .gitignore...${NC}"
cat > .gitignore << EOF
node_modules/
dist/
build/
*.log
.env
.env.local
.DS_Store
uploads/*
output/*
*.pdf
!README.md
EOF
echo -e "${GREEN}✓ .gitignore created${NC}"
echo ""

# Create README
echo -e "${BLUE}Creating project README...${NC}"
cat > README.md << EOF
# Document Merger

A web-based application for merging cover sheet templates with supporting documents.

## Features
- 📋 Template management
- 📎 Multiple file attachments
- 🔀 Smart PDF merging
- 👁️ Preview before download
- 🎨 Clean, intuitive UI

## Quick Start

### Development
\`\`\`bash
# Terminal 1 - Frontend
cd frontend && npm run dev

# Terminal 2 - Backend
cd backend && npm run dev
\`\`\`

Open http://localhost:3000 (or 5173 for Vite)

### Production
See DEPLOYMENT_GUIDE.md for detailed instructions.

## Project Structure
- \`frontend/\` - React application
- \`backend/\` - Express.js API
- \`docs/\` - Documentation

## Documentation
- QUICK_START.md - Get running in 15 minutes
- FAX_MERGE_SYSTEM.md - Complete system design
- DEPLOYMENT_GUIDE.md - Production deployment
- FRONTEND_COMPLETE.tsx - Frontend code
- BACKEND_COMPLETE.ts - Backend code

## Tech Stack
- Frontend: React, TypeScript, Tailwind CSS, Vite
- Backend: Node.js, Express, TypeScript, PDF-lib
- Hosting: Vercel (frontend), Railway (backend)

## License
MIT

## Support
For issues and questions, please use GitHub Issues.
EOF

echo -e "${GREEN}✓ README.md created${NC}"
echo ""

# Summary
echo "========================================"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "========================================"
echo ""
echo "Next steps:"
echo ""
echo -e "${BLUE}1. Frontend:${NC}"
echo "   cd frontend && npm run dev"
echo "   Opens at http://localhost:5173"
echo ""
echo -e "${BLUE}2. Backend (new terminal):${NC}"
echo "   cd backend && npm run dev"
echo "   Runs at http://localhost:5000"
echo ""
echo -e "${BLUE}3. Open browser:${NC}"
echo "   http://localhost:3000 (or 5173)"
echo ""
echo -e "${YELLOW}Documentation:${NC}"
echo "   - Quick Start: QUICK_START.md"
echo "   - System Design: FAX_MERGE_SYSTEM.md"
echo "   - Deployment: DEPLOYMENT_GUIDE.md"
echo ""
echo "========================================"
echo "Happy coding! 🚀"
echo "========================================"
