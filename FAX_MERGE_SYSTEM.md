# Document Merger System - Complete Setup Guide

## Project Overview
A web-based application for creating fax-ready PDFs by merging cover sheet templates with supporting documents.

---

## 🛠️ Tech Stack (All Free)

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Hook Form** - Form management
- **PDF.js** - PDF preview
- **Lucide React** - Icons

### Backend
- **Node.js + Express** - API server
- **PDF-lib** - PDF manipulation
- **Multer** - File uploads
- **Dotenv** - Environment variables
- **CORS** - Cross-origin requests

### Database/Storage
- **JSON files** (local) OR
- **Supabase** (free PostgreSQL + storage) OR
- **Firebase** (free tier)

### Hosting
- **Frontend**: Vercel or Netlify (free)
- **Backend**: Railway, Render, or Replit (free tier)

---

## 📁 Project Structure

```
document-merger/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── TemplateSelector.tsx
│   │   │   ├── DocumentUploader.tsx
│   │   │   ├── FormFields.tsx
│   │   │   ├── PreviewPanel.tsx
│   │   │   └── Dashboard.tsx
│   │   ├── pages/
│   │   │   ├── Editor.tsx
│   │   │   ├── Templates.tsx
│   │   │   └── Home.tsx
│   │   ├── hooks/
│   │   │   └── useMergeDocument.ts
│   │   ├── utils/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── index.css
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                  # Node.js/Express API
│   ├── src/
│   │   ├── routes/
│   │   │   ├── templates.ts
│   │   │   ├── merge.ts
│   │   │   └── upload.ts
│   │   ├── controllers/
│   │   │   ├── pdfController.ts
│   │   │   └── templateController.ts
│   │   ├── utils/
│   │   │   ├── pdfMerger.ts
│   │   │   └── fileHandler.ts
│   │   ├── middleware/
│   │   │   └── upload.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── uploads/              # Temporary file storage
│   ├── templates/            # Stored templates
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml        # Optional: Local dev environment
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ installed
- npm or yarn
- Git

### 1. Clone & Setup Frontend

```bash
# Create project
npx create-vite@latest document-merger-frontend -- --template react-ts
cd document-merger-frontend

# Install dependencies
npm install react-hook-form lucide-react pdfjs-dist axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 2. Setup Backend

```bash
mkdir document-merger-backend
cd document-merger-backend

# Initialize Node project
npm init -y

# Install dependencies
npm install express cors dotenv multer pdf-lib pdfkit
npm install -D typescript @types/node @types/express ts-node
```

### 3. Environment Setup

**Backend `.env`**:
```
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
MAX_FILE_SIZE=50000000
UPLOAD_DIR=./uploads
TEMPLATES_DIR=./templates
```

---

## 📋 Core Features Implementation

### Feature 1: Template Management

**Backend API Endpoints**:
```
POST   /api/templates/upload     - Upload new template
GET    /api/templates            - List all templates
GET    /api/templates/:id        - Get template details
DELETE /api/templates/:id        - Delete template
PATCH  /api/templates/:id        - Update template
```

**Template Schema**:
```json
{
  "id": "uuid",
  "name": "Fax Cover Sheet",
  "type": "pdf",
  "uploadedAt": "2024-01-15T10:30:00Z",
  "fields": [
    {
      "name": "recipientFax",
      "type": "text",
      "placeholder": "123-456-7890",
      "required": true
    },
    {
      "name": "senderName",
      "type": "text",
      "required": true
    },
    {
      "name": "dateTime",
      "type": "date",
      "default": "today"
    }
  ],
  "metadata": {
    "pageCount": 1,
    "fileSize": 50000
  }
}
```

### Feature 2: Dynamic Form Fields

**FormFields Component**:
- Automatically generates form fields based on template definition
- Supports: text, email, phone, date, textarea, number
- Field validation
- Auto-fill with current date/time
- Prefill from Teams context

### Feature 3: Document Merge Process

**Workflow**:
1. User selects template → `GET /api/templates/:id`
2. Fills dynamic form fields
3. Uploads supporting documents → `POST /api/upload`
4. Triggers merge → `POST /api/merge`
5. Backend:
   - Loads template PDF
   - Fills form fields (uses PDF-lib for AcroForms or overlays text)
   - Appends uploaded documents
   - Generates final PDF
6. Returns download URL

**Merge Endpoint**:
```
POST /api/merge
Content-Type: multipart/form-data

{
  "templateId": "uuid",
  "formData": { /* filled fields */ },
  "documents": [ /* file uploads */ ]
}

Response:
{
  "success": true,
  "downloadUrl": "/api/download/merged_12345.pdf",
  "fileName": "FaxCoverSheet_2024-01-15.pdf"
}
```

### Feature 4: File Security

**Best Practices**:
- Validate file types (whitelist: PDF, DOCX, JPG, PNG)
- Limit file sizes (max 50MB per file, total 200MB)
- Scan files with VirusTotal API (optional)
- Store with unique IDs (not original names)
- Auto-delete uploads after 24 hours
- Virus scanning using ClamAV (optional)

```typescript
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.jpg', '.jpeg', '.png', '.tiff'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const TOTAL_SIZE_LIMIT = 200 * 1024 * 1024; // 200MB
```

---

## 🎨 UI/UX Features

### Pages

1. **Home/Dashboard**
   - Quick access to recent merges
   - Template gallery
   - Quick merge button
   - Upload area

2. **Template Manager**
   - List of available templates
   - Upload new template
   - Edit template details
   - Delete template
   - Preview template

3. **Merge Editor**
   - Template selection
   - Dynamic form fields
   - Document uploader (drag-drop)
   - Live preview panel
   - Merge button
   - Download ready

4. **Preview Modal**
   - PDF preview (first page + page count)
   - File list review
   - Form field review
   - Edit button to go back

---

## 🔄 Data Flow Diagram

```
User Interface
     ↓
┌─────────────────────────────┐
│  Select Template            │
│  Fill Form Fields           │
│  Upload Documents           │
└──────────────┬──────────────┘
               ↓
         Frontend API Call
               ↓
┌─────────────────────────────┐
│  Backend Express Server     │
│  - Validate inputs          │
│  - Process template         │
│  - Merge documents          │
│  - Generate PDF             │
└──────────────┬──────────────┘
               ↓
      PDF-lib / PDFKit
               ↓
    ┌──────────────────┐
    │  Output PDF      │
    │  (Fax-Ready)     │
    └──────────────────┘
               ↓
        Download / Share
```

---

## 📦 PDF Merging Logic

### Approach 1: Using PDF-lib (Recommended)

```typescript
import { PDFDocument } from 'pdf-lib';
import { readFileSync } from 'fs';

async function mergeDocuments(templatePath: string, attachmentPaths: string[]) {
  // Load template
  const templateBuffer = readFileSync(templatePath);
  const pdfDoc = await PDFDocument.load(templateBuffer);
  
  // Fill form fields if they exist
  const form = pdfDoc.getForm();
  form.getFields().forEach(field => {
    console.log(field.getName());
  });
  
  // Merge attachments
  for (const attachmentPath of attachmentPaths) {
    const attachmentBuffer = readFileSync(attachmentPath);
    const attachmentDoc = await PDFDocument.load(attachmentBuffer);
    const copiedPages = await pdfDoc.copyPages(attachmentDoc, 
      attachmentDoc.getPageIndices());
    copiedPages.forEach(page => pdfDoc.addPage(page));
  }
  
  // Save result
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}
```

### Approach 2: Using PDFKit (For Creating Templates)

```typescript
import PDFDocument from 'pdfkit';
import { createWriteStream } from 'fs';

function createCoverSheet(data: any) {
  const doc = new PDFDocument();
  const stream = createWriteStream('output.pdf');
  
  doc.pipe(stream);
  
  // Header
  doc.fontSize(20).text('FAX COVER SHEET', 100, 50);
  doc.moveTo(100, 80).lineTo(500, 80).stroke();
  
  // Form fields
  doc.fontSize(12).text('To:', 100, 120);
  doc.fontSize(10).text(data.recipientFax, 150, 120);
  
  doc.text('From:', 100, 160);
  doc.fontSize(10).text(data.senderName, 150, 160);
  
  doc.text('Date:', 100, 200);
  doc.fontSize(10).text(data.date, 150, 200);
  
  doc.end();
  return stream;
}
```

---

## 🔐 Security Checklist

- [x] File type validation (whitelist approach)
- [x] File size limits enforced
- [x] Unique file naming (UUID)
- [x] CORS properly configured
- [x] Rate limiting on upload/merge endpoints
- [x] Input sanitization (template data)
- [x] Secure file deletion after processing
- [x] HTTPS in production
- [x] Environment variables for secrets
- [x] Error handling without exposing paths

---

## 🚀 Deployment Guide

### Frontend (Vercel)

```bash
# Deploy with Vercel
npm install -g vercel
vercel login
vercel

# Set environment variables in Vercel dashboard
# VITE_API_URL=https://your-backend-url.com
```

### Backend (Railway.app - Recommended)

1. Push code to GitHub
2. Connect GitHub to Railway
3. Set environment variables:
   ```
   PORT=5000
   NODE_ENV=production
   ```
4. Deploy automatically

**Alternative Backends**:
- **Render.com**: Similar to Railway, free tier available
- **Heroku**: Paid but reliable (free tier discontinued)
- **Replit**: Good for testing, limited resources

### Database (if using Supabase)

```bash
npm install @supabase/supabase-js

# Create tables for templates and merge history
```

---

## 📊 Performance Optimization

1. **Frontend**:
   - Code splitting with React.lazy()
   - Image optimization
   - Gzip compression
   - Caching strategies

2. **Backend**:
   - Stream large files instead of loading in memory
   - Compress PDFs before returning
   - Use worker threads for CPU-intensive PDF operations
   - Cache template metadata

3. **PDF Processing**:
   - Compress images in PDFs (optional)
   - Limit PDF resolution for preview
   - Cache template parsing

---

## 🧪 Testing Strategy

```bash
# Frontend
npm run test

# Backend
npm run test:backend

# E2E
npm run test:e2e
```

**Test Coverage**:
- Template upload validation
- Form field validation
- Document merge accuracy
- File security
- API response handling

---

## 📝 Additional Notes

### Teams Integration (Optional)
```typescript
// In Teams tab
const context = window.microsoftTeams.app.getContext();
const userEmail = context.user?.userPrincipalName;

// Pre-fill sender name
formData.senderName = userEmail?.split('@')[0];
```

### Email Integration (Optional)
```bash
npm install nodemailer

// Send merged document via email
```

### Database Integration (Optional)
```bash
# For tracking merge history, storing template metadata
npm install prisma @prisma/client
npx prisma init
```

---

## ✅ Implementation Checklist

- [ ] Frontend project setup
- [ ] Backend project setup
- [ ] Template upload feature
- [ ] Form field validation
- [ ] Document uploader
- [ ] PDF merge logic
- [ ] Preview functionality
- [ ] Download feature
- [ ] File security implementation
- [ ] Error handling
- [ ] UI/UX polish
- [ ] Deploy frontend
- [ ] Deploy backend
- [ ] Test full workflow
- [ ] Document API
- [ ] Create user guide

---

## 📚 Useful Resources

- **PDF-lib Docs**: https://pdf-lib.js.org/
- **PDFKit Docs**: http://pdfkit.org/
- **React Documentation**: https://react.dev/
- **Express.js Guide**: https://expressjs.com/
- **Vercel Deployment**: https://vercel.com/docs
- **Railway Documentation**: https://docs.railway.app/

---

## 💡 Future Enhancements

1. **Batch Processing**: Merge multiple sets at once
2. **Template Designer**: WYSIWYG template editor
3. **OCR**: Extract fields from scanned templates
4. **Audit Logging**: Track all merges for compliance
5. **Advanced Annotations**: Add stamps, signatures
6. **Integration**: Slack, Microsoft Teams, Zapier
7. **Analytics**: Usage metrics, performance tracking
8. **Mobile App**: React Native version
9. **Offline Mode**: Service worker support
10. **E-signature**: Integration with DocuSign API

---

## 📞 Support & Troubleshooting

### Common Issues

**PDF not merging?**
- Check if PDF is password-protected
- Verify file format compatibility
- Check file size limits

**Form fields not filling?**
- Ensure template has AcroForms
- Use text overlay if no form fields exist
- Test with sample template

**Upload fails?**
- Check file type and size
- Verify CORS settings
- Check backend logs

---

**Ready to build? Start with the frontend setup, then backend, then connect them!**
