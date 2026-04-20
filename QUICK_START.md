# 🚀 Quick Start Guide - 15 Minutes Setup

## Prerequisites
- Node.js 18+ installed ([Download](https://nodejs.org))
- Git installed
- Code editor (VS Code recommended)

---

## Option 1: Fastest Way (Git Clone)

### Step 1: Clone the Repository
```bash
# Clone the complete project
git clone https://github.com/your-username/document-merger.git
cd document-merger
```

### Step 2: Setup & Run Everything
```bash
# Run setup script (creates both frontend and backend)
chmod +x setup.sh
./setup.sh

# This will:
# - Install frontend dependencies
# - Install backend dependencies
# - Create .env files
# - Start both servers in parallel
```

### Step 3: Open in Browser
```
Frontend: http://localhost:3000
Backend:  http://localhost:5000
```

---

## Option 2: Manual Setup (5 Terminal Windows)

### Terminal 1: Frontend Setup
```bash
# Create frontend
npx create-vite@latest document-merger-frontend -- --template react-ts
cd document-merger-frontend

# Install dependencies
npm install react-hook-form lucide-react pdfjs-dist axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Replace src/App.tsx with content from FRONTEND_COMPLETE.tsx
# Replace src/index.css with the CSS from FRONTEND_COMPLETE.tsx
# Copy all component files

# Start frontend
npm run dev
# Opens at http://localhost:5173
```

### Terminal 2: Backend Setup
```bash
# Create backend
mkdir document-merger-backend
cd document-merger-backend

# Initialize
npm init -y

# Install dependencies
npm install express cors dotenv multer pdf-lib uuid fs-extra
npm install -D typescript @types/node @types/express ts-node

# Initialize TypeScript
npx tsc --init

# Copy files from BACKEND_COMPLETE.ts
# mkdir -p src/routes src/controllers src/middleware

# Start backend
npm run dev
# Runs on http://localhost:5000
```

---

## Option 3: Docker (One Command)

```bash
# If you have Docker installed
docker-compose up

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

---

## First Time Users: Complete Walkthrough

### 1. Create a Sample Template (2 minutes)

**Option A: Use a Pre-built Template**
```bash
# Download free fax cover sheet template
# From: https://www.template.net/documents/fax-cover-sheet/

# Save as: backend/templates/sample-fax.pdf
```

**Option B: Create from Scratch with PDFKit**
```bash
# Create a Node script: create-sample-template.js
const PDFDocument = require('pdfkit');
const fs = require('fs');

const doc = new PDFDocument();
const stream = fs.createWriteStream('sample-template.pdf');

doc.pipe(stream);
doc.fontSize(24).text('FAX COVER SHEET', 100, 50);
doc.fontSize(12).text('To: ___________________', 100, 120);
doc.text('From: ___________________', 100, 160);
doc.text('Date: ___________________', 100, 200);
doc.text('Subject: ___________________', 100, 240);
doc.text('Number of pages: ___________________', 100, 280);

doc.end();

stream.on('finish', () => {
  console.log('Template created: sample-template.pdf');
});

// Run: node create-sample-template.js
```

### 2. Test the Application (3 minutes)

**Step 1: Upload Template**
1. Open http://localhost:3000
2. Click "Manage Templates"
3. Click "Upload Template"
4. Select your PDF template
5. Click upload

**Step 2: Create a Merge**
1. Go to "Create Merge"
2. Select the template you just uploaded
3. Fill in form fields
4. Add some test documents
5. Click "Create & Download PDF"

**Step 3: Verify Output**
1. Check your Downloads folder
2. Open the merged PDF
3. Verify all pages are there

---

## Common First-Time Issues & Fixes

### Issue: "Cannot find module 'express'"
```bash
# Solution: Install dependencies
npm install
```

### Issue: "Port 5000 already in use"
```bash
# Find and kill process
lsof -ti:5000 | xargs kill -9

# Or use different port
PORT=5001 npm run dev
```

### Issue: "CORS error when uploading"
```bash
# Make sure backend is running
# Check backend logs for errors
# Verify environment variables
```

### Issue: "PDF won't merge"
```bash
# Check if PDF is password protected
# Try with a simple PDF first
# Check console logs for errors
```

---

## Project Structure Overview

```
document-merger/
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Page components
│   │   ├── App.tsx              # Main app
│   │   └── index.css            # Styling
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── routes/              # API routes
│   │   ├── controllers/         # Business logic
│   │   ├── middleware/          # Express middleware
│   │   ├── app.ts               # Express app
│   │   └── server.ts            # Server entry
│   ├── templates/               # Stored templates
│   ├── uploads/                 # Temporary uploads
│   ├── output/                  # Generated PDFs
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml           # Docker setup
├── setup.sh                      # Automated setup
└── README.md                     # Documentation
```

---

## Next: Going to Production

When ready to deploy:

### Deploy Frontend (2 minutes)
```bash
cd frontend
npm run build

# Then:
# - Sign up at https://vercel.com
# - Connect GitHub repo
# - Deploy automatically
# OR
# - Use: vercel --prod
```

### Deploy Backend (2 minutes)
```bash
cd backend
npm run build

# Then:
# - Sign up at https://railway.app
# - Connect GitHub repo
# - Set environment variables
# - Deploy automatically
```

See **DEPLOYMENT_GUIDE.md** for detailed instructions.

---

## Testing the API Directly

### Test Template Upload
```bash
curl -X POST http://localhost:5000/api/templates/upload \
  -F "file=@path/to/template.pdf"
```

### Test Get Templates
```bash
curl http://localhost:5000/api/templates
```

### Test Health Check
```bash
curl http://localhost:5000/api/health
```

---

## Useful Commands

### Frontend
```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run linter
```

### Backend
```bash
npm run dev              # Start with ts-node
npm run build            # Compile TypeScript
npm start                # Run compiled version
npm run test             # Run tests
```

---

## Tips for Success

1. **Start Simple**: Upload 1 template first, test merging
2. **Check Logs**: Look at console output for errors
3. **Use Browser DevTools**: F12 to see network requests
4. **Test Upload**: Verify your PDF works in other apps first
5. **File Sizes**: Start with small files (< 5MB)
6. **Keep It Fresh**: Restart servers if something seems stuck

---

## Getting Help

If something doesn't work:

1. **Check the logs**
   ```bash
   # Frontend logs: Browser DevTools Console (F12)
   # Backend logs: Terminal where npm run dev is running
   ```

2. **Verify requirements**
   ```bash
   node --version  # Should be 18+
   npm --version   # Should be 8+
   ```

3. **Try fresh install**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Check ports**
   ```bash
   # Frontend should be on 3000 or 5173
   # Backend should be on 5000
   ```

---

## What's Next?

After running successfully:

1. **Customize UI**: Edit colors, fonts in `App.css`
2. **Add more templates**: Upload different template types
3. **Deploy to cloud**: Follow DEPLOYMENT_GUIDE.md
4. **Add features**: Database, authentication, email sharing
5. **Join the community**: Star ⭐ the repo, share with others

---

## Video Tutorial (Optional)

[Coming Soon] - Full video walkthrough of setup and first merge

---

## Support Links

- **Issues**: https://github.com/your-repo/issues
- **Discussions**: https://github.com/your-repo/discussions
- **Email**: support@yourdomain.com

---

**Congratulations! 🎉 Your document merger is running!**

Next step: Deploy to production with DEPLOYMENT_GUIDE.md

