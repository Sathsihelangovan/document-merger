// ============================================
// BACKEND - COMPLETE EXPRESS.JS APPLICATION
// ============================================

// 1. server.ts - Main Server File
import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs-extra';
import multer from 'multer';

// Load environment variables
dotenv.config();

// Import routes
import templateRoutes from './routes/templates';
import mergeRoutes from './routes/merge';

const app: Express = express();
const PORT = process.env.PORT || 5000;

// Ensure directories exist
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const TEMPLATES_DIR = process.env.TEMPLATES_DIR || './templates';
const OUTPUT_DIR = './output';

[UPLOAD_DIR, TEMPLATES_DIR, OUTPUT_DIR].forEach(dir => {
  fs.ensureDirSync(dir);
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Static files
app.use('/api/download', express.static(OUTPUT_DIR));
app.use('/api/uploads', express.static(UPLOAD_DIR));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/templates', templateRoutes);
app.use('/api/merge', mergeRoutes);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Upload directory: ${UPLOAD_DIR}`);
  console.log(`📄 Templates directory: ${TEMPLATES_DIR}`);
});

export default app;

// ============================================

// 2. routes/templates.ts - Template Management Routes
import { Router, Request, Response } from 'express';
import { uploadTemplate, getTemplates, getTemplateById, deleteTemplate } from '../controllers/templateController';
import { uploadMiddleware } from '../middleware/upload';

const router = Router();

// POST - Upload new template
router.post('/upload', uploadMiddleware.single('file'), uploadTemplate);

// GET - List all templates
router.get('/', getTemplates);

// GET - Get specific template
router.get('/:id', getTemplateById);

// DELETE - Delete template
router.delete('/:id', deleteTemplate);

export default router;

// ============================================

// 3. routes/merge.ts - Document Merge Routes
import { Router, Request, Response } from 'express';
import { mergeDocuments } from '../controllers/pdfController';
import { uploadMiddleware } from '../middleware/upload';

const router = Router();

// POST - Merge template with documents
router.post(
  '/',
  uploadMiddleware.array('files', 10),
  mergeDocuments
);

export default router;

// ============================================

// 4. controllers/templateController.ts
import { Request, Response } from 'express';
import fs from 'fs-extra';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { PDFDocument } from 'pdf-lib';

const TEMPLATES_DIR = process.env.TEMPLATES_DIR || './templates';
const TEMPLATES_DB = path.join(TEMPLATES_DIR, 'templates.json');

interface Template {
  id: string;
  name: string;
  type: string;
  fileName: string;
  filePath: string;
  uploadedAt: string;
  fields: Array<{
    name: string;
    type: string;
    placeholder?: string;
    required: boolean;
    default?: string;
  }>;
  metadata: {
    pageCount: number;
    fileSize: number;
  };
}

// Load templates from JSON
async function loadTemplates(): Promise<Template[]> {
  try {
    if (await fs.pathExists(TEMPLATES_DB)) {
      return await fs.readJSON(TEMPLATES_DB);
    }
  } catch (error) {
    console.error('Error loading templates:', error);
  }
  return [];
}

// Save templates to JSON
async function saveTemplates(templates: Template[]): Promise<void> {
  await fs.writeJSON(TEMPLATES_DB, templates, { spaces: 2 });
}

// Extract fields from PDF (if form fields exist)
async function extractPDFFields(filePath: string): Promise<string[]> {
  try {
    const pdfBuffer = await fs.readFile(filePath);
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const form = pdfDoc.getForm();
    
    return form.getFields().map(field => ({
      name: field.getName(),
      type: 'text',
      required: false,
      placeholder: `Enter ${field.getName()}`
    })) as any;
  } catch (error) {
    console.log('No form fields found in PDF');
    return [];
  }
}

// Upload template
export async function uploadTemplate(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const templateId = uuidv4();
    const fileName = `${templateId}-${req.file.originalname}`;
    const filePath = path.join(TEMPLATES_DIR, fileName);

    // Move file to templates directory
    await fs.move(req.file.path, filePath);

    // Extract metadata
    const stats = await fs.stat(filePath);
    const fields = await extractPDFFields(filePath);

    // Get PDF page count
    let pageCount = 1;
    try {
      const pdfBuffer = await fs.readFile(filePath);
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      pageCount = pdfDoc.getPageCount();
    } catch (error) {
      console.log('Could not extract page count');
    }

    const template: Template = {
      id: templateId,
      name: req.body.name || req.file.originalname.replace(/\.[^/.]+$/, ''),
      type: path.extname(req.file.originalname).toLowerCase().replace('.', '').toUpperCase(),
      fileName,
      filePath,
      uploadedAt: new Date().toISOString(),
      fields: fields.length > 0 ? fields : [
        { name: 'recipientFax', type: 'text', placeholder: '123-456-7890', required: true },
        { name: 'senderName', type: 'text', required: true },
        { name: 'senderFax', type: 'text', placeholder: '123-456-7890', required: false },
        { name: 'date', type: 'date', required: false, default: new Date().toISOString().split('T')[0] },
        { name: 'numberOfPages', type: 'number', required: false },
        { name: 'subject', type: 'text', required: false },
        { name: 'notes', type: 'textarea', required: false }
      ],
      metadata: {
        pageCount,
        fileSize: stats.size
      }
    };

    const templates = await loadTemplates();
    templates.push(template);
    await saveTemplates(templates);

    res.status(201).json(template);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
}

// Get all templates
export async function getTemplates(req: Request, res: Response) {
  try {
    const templates = await loadTemplates();
    res.json(templates);
  } catch (error) {
    console.error('Fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
}

// Get specific template
export async function getTemplateById(req: Request, res: Response) {
  try {
    const templates = await loadTemplates();
    const template = templates.find(t => t.id === req.params.id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch template' });
  }
}

// Delete template
export async function deleteTemplate(req: Request, res: Response) {
  try {
    const templates = await loadTemplates();
    const template = templates.find(t => t.id === req.params.id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Delete file
    await fs.remove(template.filePath);

    // Remove from list
    const updated = templates.filter(t => t.id !== req.params.id);
    await saveTemplates(updated);

    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete template' });
  }
}

// ============================================

// 5. controllers/pdfController.ts - PDF Merging Logic
import { Request, Response } from 'express';
import { PDFDocument } from 'pdf-lib';
import fs from 'fs-extra';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const TEMPLATES_DIR = process.env.TEMPLATES_DIR || './templates';
const OUTPUT_DIR = './output';

export async function mergeDocuments(req: Request, res: Response) {
  let uploadedFiles: string[] = [];
  
  try {
    const { templateId, formData } = req.body;
    const parsedFormData = typeof formData === 'string' ? JSON.parse(formData) : formData;

    if (!templateId) {
      return res.status(400).json({ error: 'Template ID required' });
    }

    // Load template
    const templates = await fs.readJSON(path.join(TEMPLATES_DIR, 'templates.json'));
    const template = templates.find((t: any) => t.id === templateId);

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Load template PDF
    const templateBuffer = await fs.readFile(template.filePath);
    const pdfDoc = await PDFDocument.load(templateBuffer);

    // Fill form fields if they exist
    try {
      const form = pdfDoc.getForm();
      const fields = form.getFields();
      
      fields.forEach(field => {
        const fieldName = field.getName();
        if (parsedFormData[fieldName]) {
          field.setText(String(parsedFormData[fieldName]));
        }
      });

      form.flatten(); // Flatten form after filling
    } catch (error) {
      console.log('Could not fill form fields, continuing with merge...');
    }

    // Merge uploaded documents
    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files) {
        uploadedFiles.push(file.path);

        try {
          if (file.mimetype === 'application/pdf') {
            // Merge PDF
            const attachmentBuffer = await fs.readFile(file.path);
            const attachmentDoc = await PDFDocument.load(attachmentBuffer);
            const copiedPages = await pdfDoc.copyPages(
              attachmentDoc,
              attachmentDoc.getPageIndices()
            );
            copiedPages.forEach(page => pdfDoc.addPage(page));
          } else if (file.mimetype.startsWith('image/')) {
            // Add image as new page
            const imageBuffer = await fs.readFile(file.path);
            const page = pdfDoc.addPage();
            const image = await pdfDoc.embedPng(imageBuffer);
            const { width, height } = image.scale(0.5);
            page.drawImage(image, {
              x: 50,
              y: page.getHeight() - height - 50,
              width,
              height
            });
          }
        } catch (error) {
          console.error(`Failed to merge file ${file.originalname}:`, error);
        }
      }
    }

    // Generate output
    const outputFileName = `merged_${uuidv4()}_${Date.now()}.pdf`;
    const outputPath = path.join(OUTPUT_DIR, outputFileName);
    
    const pdfBytes = await pdfDoc.save();
    await fs.writeFile(outputPath, pdfBytes);

    // Cleanup uploaded files
    for (const filePath of uploadedFiles) {
      try {
        await fs.remove(filePath);
      } catch (error) {
        console.log(`Could not delete temp file: ${filePath}`);
      }
    }

    // Cleanup old files (older than 24 hours)
    const files = await fs.readdir(OUTPUT_DIR);
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours

    for (const file of files) {
      const filePath = path.join(OUTPUT_DIR, file);
      const stats = await fs.stat(filePath);
      if (now - stats.mtimeMs > maxAge) {
        await fs.remove(filePath);
      }
    }

    res.json({
      success: true,
      message: 'Documents merged successfully',
      downloadUrl: `/api/download/${outputFileName}`,
      fileName: outputFileName,
      pageCount: pdfDoc.getPageCount()
    });

  } catch (error) {
    console.error('Merge error:', error);
    
    // Cleanup on error
    for (const filePath of uploadedFiles) {
      try {
        await fs.remove(filePath);
      } catch (e) {
        console.log(`Could not clean up: ${filePath}`);
      }
    }

    res.status(500).json({
      error: 'Failed to merge documents',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ============================================

// 6. middleware/upload.ts - File Upload Middleware
import multer from 'multer';
import path from 'path';
import fs from 'fs-extra';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

// Ensure upload directory exists
fs.ensureDirSync(UPLOAD_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Allowed file types
  const allowedMimes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'image/jpeg',
    'image/png',
    'image/tiff',
    'image/x-tiff'
  ];

  const allowedExt = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.tiff', '.tif'];

  const ext = path.extname(file.originalname).toLowerCase();
  const mimeOk = allowedMimes.includes(file.mimetype);
  const extOk = allowedExt.includes(ext);

  if (mimeOk || extOk) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}`));
  }
};

const limits = {
  fileSize: 50 * 1024 * 1024 // 50MB per file
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits
});

// ============================================

// 7. package.json - Dependencies
{
  "name": "document-merger-backend",
  "version": "1.0.0",
  "description": "Backend for document merging application",
  "main": "dist/server.js",
  "scripts": {
    "start": "node dist/server.js",
    "dev": "ts-node src/server.ts",
    "build": "tsc",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "multer": "^1.4.5-lts.1",
    "pdf-lib": "^1.17.1",
    "pdfkit": "^0.13.0",
    "uuid": "^9.0.0",
    "fs-extra": "^11.1.1"
  },
  "devDependencies": {
    "typescript": "^5.2.2",
    "@types/node": "^20.4.5",
    "@types/express": "^4.17.17",
    "@types/multer": "^1.4.7",
    "ts-node": "^10.9.1",
    "@types/fs-extra": "^11.0.1"
  }
}

// ============================================

// 8. .env.example - Environment Variables
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
UPLOAD_DIR=./uploads
TEMPLATES_DIR=./templates
MAX_FILE_SIZE=50000000

# Optional - for production
# DATABASE_URL=postgresql://user:password@localhost:5432/merger
# AWS_S3_BUCKET=my-bucket
# AWS_REGION=us-east-1

// ============================================

// 9. tsconfig.json - TypeScript Configuration
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}

// ============================================

// 10. Dockerfile - For Docker deployment
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy built application
COPY dist/ ./dist/

# Create necessary directories
RUN mkdir -p uploads templates output

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["npm", "start"]

// ============================================

// 11. docker-compose.yml - Local Development
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/templates:/app/templates
      - ./backend/output:/app/output
    environment:
      - NODE_ENV=development
      - CORS_ORIGIN=http://localhost:3000
    command: npm run dev

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    volumes:
      - ./frontend/src:/app/src
    environment:
      - VITE_API_URL=http://localhost:5000/api

volumes:
  backend-uploads:
  backend-templates:
  backend-output:
