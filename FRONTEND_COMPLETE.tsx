// ============================================
// FRONTEND - COMPLETE REACT APPLICATION
// ============================================

// 1. App.tsx - Main Application Component
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Editor from './pages/Editor';
import Templates from './pages/Templates';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/merge" element={<Editor />} />
          <Route path="/templates" element={<Templates />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

// ============================================

// 2. components/Navbar.tsx
import { Link } from 'react-router-dom';
import { FileText, Settings, Home as HomeIcon } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <FileText size={24} />
          <span>Document Merger</span>
        </Link>
        <ul className="nav-menu">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/merge">Create Merge</Link></li>
          <li><Link to="/templates">Templates</Link></li>
        </ul>
      </div>
    </nav>
  );
}

// ============================================

// 3. components/TemplateSelector.tsx
import React, { useEffect, useState } from 'react';
import { API } from '../utils/api';
import { Loader } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  type: string;
  fields: Array<{ name: string; type: string; placeholder?: string; required: boolean }>;
}

interface Props {
  onSelect: (template: Template) => void;
}

export default function TemplateSelector({ onSelect }: Props) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const data = await API.getTemplates();
      setTemplates(data);
    } catch (err) {
      setError('Failed to load templates');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading"><Loader className="spinner" /></div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="template-selector">
      <h2>Select a Template</h2>
      <div className="template-grid">
        {templates.map(template => (
          <div 
            key={template.id} 
            className="template-card"
            onClick={() => onSelect(template)}
          >
            <div className="template-icon">📄</div>
            <h3>{template.name}</h3>
            <p className="template-type">{template.type}</p>
            <div className="template-fields">
              {template.fields.length} field{template.fields.length !== 1 ? 's' : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================

// 4. components/FormFields.tsx
import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Field {
  name: string;
  type: string;
  placeholder?: string;
  required: boolean;
  default?: any;
}

interface Props {
  fields: Field[];
  onSubmit: (data: any) => void;
  loading?: boolean;
}

export default function FormFields({ fields, onSubmit, loading = false }: Props) {
  const { control, handleSubmit, register, formState: { errors } } = useForm({
    defaultValues: fields.reduce((acc, field) => {
      acc[field.name] = field.default || '';
      return acc;
    }, {} as any)
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="form-fields">
      <h3>Fill Template Fields</h3>
      
      {fields.map(field => (
        <div key={field.name} className="form-group">
          <label htmlFor={field.name}>
            {field.name.replace(/([A-Z])/g, ' $1').trim()}
            {field.required && <span className="required">*</span>}
          </label>
          
          {field.type === 'textarea' ? (
            <textarea
              id={field.name}
              placeholder={field.placeholder}
              {...register(field.name, { required: field.required })}
              className="form-textarea"
            />
          ) : (
            <input
              id={field.name}
              type={field.type}
              placeholder={field.placeholder}
              {...register(field.name, { required: field.required })}
              className="form-input"
            />
          )}
          
          {errors[field.name] && (
            <span className="error-message">This field is required</span>
          )}
        </div>
      ))}
      
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Processing...' : 'Continue to Upload'}
      </button>
    </form>
  );
}

// ============================================

// 5. components/DocumentUploader.tsx
import React, { useCallback, useState } from 'react';
import { Upload, X, File } from 'lucide-react';

interface Props {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  maxSize?: number;
}

export default function DocumentUploader({ 
  onFilesSelected, 
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024 // 50MB
}: Props) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter(file => {
      if (file.size > maxSize) {
        alert(`File ${file.name} is too large (max ${maxSize / 1024 / 1024}MB)`);
        return false;
      }
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['pdf', 'docx', 'doc', 'jpg', 'jpeg', 'png', 'tiff'].includes(ext || '')) {
        alert(`File ${file.name} has unsupported format`);
        return false;
      }
      return true;
    });

    const combined = [...files, ...validFiles];
    if (combined.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }

    setFiles(combined);
    onFilesSelected(combined);
  };

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    onFilesSelected(updated);
  };

  return (
    <div className="document-uploader">
      <h3>Upload Supporting Documents</h3>
      
      <div
        className={`drop-zone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Upload size={48} className="upload-icon" />
        <p className="drop-text">Drag files here or click to browse</p>
        <p className="drop-subtext">PDF, Word, Images (Max 50MB each)</p>
        <input
          type="file"
          multiple
          onChange={handleChange}
          className="file-input"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.tiff"
        />
      </div>

      {files.length > 0 && (
        <div className="files-list">
          <h4>{files.length} file{files.length !== 1 ? 's' : ''} selected</h4>
          <ul>
            {files.map((file, index) => (
              <li key={index} className="file-item">
                <File size={20} />
                <div className="file-info">
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">
                    {(file.size / 1024 / 1024).toFixed(2)}MB
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="btn-remove"
                >
                  <X size={20} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ============================================

// 6. components/PreviewPanel.tsx
import React, { useEffect, useState } from 'react';
import { Loader, FileText } from 'lucide-react';

interface Props {
  templateId: string;
  formData: any;
  files: File[];
  isLoading?: boolean;
}

export default function PreviewPanel({ 
  templateId, 
  formData, 
  files, 
  isLoading = false 
}: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    // In a real app, you'd generate a preview
    // For now, we'll just show a summary
  }, [templateId, formData, files]);

  return (
    <div className="preview-panel">
      <h3>Preview & Review</h3>
      
      <div className="preview-section">
        <h4>Template Fields</h4>
        <div className="preview-data">
          {Object.entries(formData).map(([key, value]) => (
            <div key={key} className="preview-item">
              <span className="preview-label">{key}:</span>
              <span className="preview-value">{String(value)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="preview-section">
        <h4>Attached Documents</h4>
        {files.length === 0 ? (
          <p className="preview-empty">No documents attached</p>
        ) : (
          <ul className="preview-list">
            {files.map((file, index) => (
              <li key={index}>
                <FileText size={16} />
                <span>{file.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isLoading && (
        <div className="loading-preview">
          <Loader className="spinner" />
          <p>Generating preview...</p>
        </div>
      )}
    </div>
  );
}

// ============================================

// 7. pages/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Settings } from 'lucide-react';

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <h1>Document Merger</h1>
        <p>Create professional fax-ready PDFs by merging templates with supporting documents</p>
      </section>

      <section className="quick-actions">
        <Link to="/merge" className="action-card">
          <Plus size={48} />
          <h3>Create New Merge</h3>
          <p>Start a new document merge</p>
        </Link>
        
        <Link to="/templates" className="action-card">
          <Settings size={48} />
          <h3>Manage Templates</h3>
          <p>Upload and manage templates</p>
        </Link>
      </section>

      <section className="features">
        <h2>Features</h2>
        <div className="features-grid">
          <div className="feature">
            <div className="feature-icon">📋</div>
            <h4>Template Management</h4>
            <p>Create and manage multiple cover sheet templates</p>
          </div>
          <div className="feature">
            <div className="feature-icon">📎</div>
            <h4>Multiple Attachments</h4>
            <p>Attach PDFs, Word docs, and images</p>
          </div>
          <div className="feature">
            <div className="feature-icon">🔀</div>
            <h4>Smart Merging</h4>
            <p>Automatically combine templates with documents</p>
          </div>
          <div className="feature">
            <div className="feature-icon">👁️</div>
            <h4>Preview</h4>
            <p>Review before downloading</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================

// 8. pages/Editor.tsx
import React, { useState } from 'react';
import TemplateSelector from '../components/TemplateSelector';
import FormFields from '../components/FormFields';
import DocumentUploader from '../components/DocumentUploader';
import PreviewPanel from '../components/PreviewPanel';
import { API } from '../utils/api';

export default function Editor() {
  const [step, setStep] = useState<'select' | 'form' | 'upload' | 'preview'>('select');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [formData, setFormData] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTemplateSelect = (template: any) => {
    setSelectedTemplate(template);
    setStep('form');
  };

  const handleFormSubmit = (data: any) => {
    setFormData(data);
    setStep('upload');
  };

  const handleFilesSelected = (files: File[]) => {
    setUploadedFiles(files);
  };

  const handleMerge = async () => {
    setIsProcessing(true);
    try {
      const result = await API.mergeDocuments(
        selectedTemplate.id,
        formData,
        uploadedFiles
      );
      // Handle successful merge
      alert('Merge successful!');
      window.location.href = result.downloadUrl;
    } catch (error) {
      alert('Merge failed: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="editor-page">
      <div className="editor-container">
        {step === 'select' && (
          <TemplateSelector onSelect={handleTemplateSelect} />
        )}

        {step === 'form' && selectedTemplate && (
          <FormFields 
            fields={selectedTemplate.fields}
            onSubmit={handleFormSubmit}
          />
        )}

        {step === 'upload' && (
          <div className="upload-section">
            <DocumentUploader onFilesSelected={handleFilesSelected} />
            <button 
              onClick={() => setStep('preview')}
              className="btn-primary"
            >
              Review & Merge
            </button>
          </div>
        )}

        {step === 'preview' && (
          <div className="preview-section">
            <PreviewPanel
              templateId={selectedTemplate.id}
              formData={formData}
              files={uploadedFiles}
              isLoading={isProcessing}
            />
            <button 
              onClick={handleMerge}
              disabled={isProcessing}
              className="btn-primary btn-large"
            >
              {isProcessing ? 'Merging...' : 'Create & Download PDF'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================

// 9. pages/Templates.tsx
import React, { useState, useEffect } from 'react';
import { Upload, Trash2, Eye } from 'lucide-react';
import { API } from '../utils/api';

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const data = await API.getTemplates();
      setTemplates(data);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const file = e.target.files[0];
    try {
      await API.uploadTemplate(file);
      fetchTemplates();
    } catch (error) {
      alert('Upload failed: ' + error.message);
    }
  };

  const handleDelete = async (templateId: string) => {
    if (!confirm('Delete this template?')) return;
    try {
      await API.deleteTemplate(templateId);
      fetchTemplates();
    } catch (error) {
      alert('Delete failed: ' + error.message);
    }
  };

  return (
    <div className="templates-page">
      <div className="templates-header">
        <h1>Template Manager</h1>
        <label className="btn-primary">
          <Upload size={20} />
          Upload Template
          <input type="file" onChange={handleUpload} hidden />
        </label>
      </div>

      {loading ? (
        <p>Loading templates...</p>
      ) : templates.length === 0 ? (
        <p className="empty-state">No templates yet. Upload one to get started.</p>
      ) : (
        <div className="templates-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Fields</th>
                <th>Uploaded</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((template: any) => (
                <tr key={template.id}>
                  <td>{template.name}</td>
                  <td>{template.type}</td>
                  <td>{template.fields.length}</td>
                  <td>{new Date(template.uploadedAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-icon" title="Preview">
                      <Eye size={16} />
                    </button>
                    <button 
                      className="btn-icon btn-danger"
                      onClick={() => handleDelete(template.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================

// 10. utils/api.ts
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const API = {
  async getTemplates() {
    const res = await fetch(`${API_BASE}/templates`);
    if (!res.ok) throw new Error('Failed to fetch templates');
    return res.json();
  },

  async uploadTemplate(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/templates/upload`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Upload failed');
    return res.json();
  },

  async deleteTemplate(id: string) {
    const res = await fetch(`${API_BASE}/templates/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Delete failed');
    return res.json();
  },

  async mergeDocuments(templateId: string, formData: any, files: File[]) {
    const formDataObj = new FormData();
    formDataObj.append('templateId', templateId);
    formDataObj.append('formData', JSON.stringify(formData));
    files.forEach(file => formDataObj.append('files', file));

    const res = await fetch(`${API_BASE}/merge`, {
      method: 'POST',
      body: formDataObj
    });
    if (!res.ok) throw new Error('Merge failed');
    return res.json();
  }
};

// ============================================

// 11. App.css - Main Styling
:root {
  --primary: #2563eb;
  --primary-dark: #1e40af;
  --success: #10b981;
  --danger: #ef4444;
  --gray-100: #f3f4f6;
  --gray-200: #e5e7eb;
  --gray-300: #d1d5db;
  --gray-600: #4b5563;
  --gray-900: #111827;
  --radius: 8px;
  --spacing: 1rem;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: var(--gray-100);
  color: var(--gray-900);
}

/* Navbar */
.navbar {
  background: white;
  border-bottom: 1px solid var(--gray-200);
  sticky: top 0;
  z-index: 100;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary);
  text-decoration: none;
}

.nav-menu {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-menu a {
  color: var(--gray-600);
  text-decoration: none;
  transition: color 0.2s;
}

.nav-menu a:hover {
  color: var(--primary);
}

/* Pages */
.home-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 3rem 2rem;
}

.hero {
  text-align: center;
  margin-bottom: 4rem;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: var(--gray-900);
}

.hero p {
  font-size: 1.25rem;
  color: var(--gray-600);
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;
}

.action-card {
  background: white;
  border-radius: var(--radius);
  padding: 2rem;
  text-align: center;
  text-decoration: none;
  color: var(--gray-900);
  border: 2px solid var(--gray-200);
  transition: all 0.3s;
  cursor: pointer;
}

.action-card:hover {
  border-color: var(--primary);
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
}

.action-card svg {
  color: var(--primary);
  margin-bottom: 1rem;
}

/* Forms */
.form-fields {
  background: white;
  border-radius: var(--radius);
  padding: 2rem;
  max-width: 600px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--gray-900);
}

.required {
  color: var(--danger);
  margin-left: 0.25rem;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--gray-300);
  border-radius: var(--radius);
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

/* Buttons */
.btn-primary {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: var(--radius);
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-dark);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-large {
  width: 100%;
  padding: 1rem;
  font-size: 1.1rem;
}

/* Upload Area */
.drop-zone {
  border: 2px dashed var(--gray-300);
  border-radius: var(--radius);
  padding: 3rem 2rem;
  text-align: center;
  transition: all 0.2s;
  cursor: pointer;
  background: var(--gray-100);
}

.drop-zone.active {
  border-color: var(--primary);
  background: rgba(37, 99, 235, 0.05);
}

.upload-icon {
  color: var(--gray-400);
  margin-bottom: 1rem;
}

.drop-text {
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.drop-subtext {
  font-size: 0.875rem;
  color: var(--gray-600);
}

.file-input {
  display: none;
}

/* File List */
.files-list {
  margin-top: 1.5rem;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--gray-100);
  border-radius: var(--radius);
  margin-bottom: 0.5rem;
  justify-content: space-between;
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.file-name {
  font-weight: 500;
}

.file-size {
  font-size: 0.875rem;
  color: var(--gray-600);
}

/* Loading */
.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.spinner {
  animation: spin 1s linear infinite;
  width: 48px;
  height: 48px;
  color: var(--primary);
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Tables */
table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: var(--radius);
  overflow: hidden;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid var(--gray-200);
}

th {
  background: var(--gray-100);
  font-weight: 600;
  color: var(--gray-900);
}

/* Responsive */
@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 1rem;
  }

  .hero h1 {
    font-size: 2rem;
  }

  .quick-actions {
    grid-template-columns: 1fr;
  }
}
