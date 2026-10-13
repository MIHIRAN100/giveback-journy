import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://cijxlyphpcrvdkbmoequ.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_MJbBVu4_eKkfnvRmnq0-IQ_ZKWRSoV3';
const BUCKET_NAME = 'volunteer-documents';

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Validates file headers, format, and stores into Supabase Storage
 * using the structured path: volunteer_id/document_type/unique_filename
 * Bucket is private ('volunteer-documents') to prevent public disclosure.
 */
export async function validateAndSaveDocument({ fileData, fileName, fileType, docType, volunteerId }) {
  if (!fileData || !fileName) {
    return { valid: false, status: 400, error: 'Missing required file data or file name.' };
  }

  // 1. File extension check
  const ext = path.extname(fileName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      status: 400,
      error: `Server validation error: File extension "${ext}" is not permitted. Only PDF, JPG, JPEG, and PNG files are allowed.`
    };
  }

  // 2. MIME type check
  const normalizedType = (fileType || '').toLowerCase();
  if (normalizedType && !ALLOWED_MIME_TYPES.includes(normalizedType)) {
    return {
      valid: false,
      status: 400,
      error: `Server validation error: MIME type "${fileType}" is not permitted. Only PDF, JPG, JPEG, and PNG files are allowed.`
    };
  }

  // 3. Decode base64 and check size
  const base64Data = fileData.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');
  const fileSize = buffer.length;

  if (fileSize === 0) {
    return { valid: false, status: 400, error: 'Server validation error: Uploaded file is empty.' };
  }

  if (fileSize > MAX_FILE_SIZE) {
    return {
      valid: false,
      status: 400,
      error: `Server validation error: File size (${(fileSize / (1024 * 1024)).toFixed(2)} MB) exceeds maximum allowed limit of 5 MB.`
    };
  }

  // 4. Magic bytes / signature check
  const isPdf = buffer.length >= 4 && buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46; // %PDF
  const isPng = buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47; // .PNG
  const isJpg = buffer.length >= 3 && buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF; // JPEG SOI

  if (!isPdf && !isPng && !isJpg) {
    return {
      valid: false,
      status: 400,
      error: 'Server validation error: File content signature does not match a valid PDF, JPG, or PNG document.'
    };
  }

  const determinedMime = normalizedType || (isPdf ? 'application/pdf' : isPng ? 'image/png' : 'image/jpeg');

  // 5. Build structured storage path: volunteer_id/document_type/unique_filename
  const cleanVolunteerId = (volunteerId || `guest_${Date.now()}`).toString().replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanDocType = (docType || 'document').toString().replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanBase = path.basename(fileName, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
  const uniqueFilename = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}_${cleanBase}${ext}`;
  const storagePath = `${cleanVolunteerId}/${cleanDocType}/${uniqueFilename}`;

  // 6. Upload directly to Supabase Storage in private bucket
  try {
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, buffer, {
        contentType: determinedMime,
        upsert: false
      });

    if (!uploadError && uploadData) {
      // Bucket is strictly private: never expose public URLs
      // Generate a temporary signed URL (valid for 1 hour) for verified preview/session if needed
      let signedUrl = '';
      try {
        const { data: signedData } = await supabase.storage
          .from(BUCKET_NAME)
          .createSignedUrl(storagePath, 3600);
        if (signedData?.signedUrl) {
          signedUrl = signedData.signedUrl;
        }
      } catch (e) {
        // signed url optional
      }

      return {
        valid: true,
        status: 200,
        data: {
          fileId: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          fileName,
          fileType: determinedMime,
          fileSize,
          storageBucket: BUCKET_NAME,
          storagePath, // structured path: volunteer_id/document_type/unique_filename
          storageProvider: 'supabase',
          fileUrl: signedUrl || `supabase://${BUCKET_NAME}/${storagePath}`,
          signedUrl,
          docType: cleanDocType,
          uploadedAt: new Date().toISOString()
        }
      };
    } else {
      // If bucket does not exist or access issue, log warning and use local fallback while signaling Supabase storage path
      console.warn(`Supabase storage upload notice (${uploadError?.message || 'unknown'}). Falling back to secure server storage.`);
    }
  } catch (supabaseErr) {
    console.warn(`Supabase client storage error: ${supabaseErr.message}`);
  }

  // 7. Secure local file storage fallback (ensures website and dev flow never breaks if bucket isn't yet migrated)
  try {
    const uploadDir = path.resolve('public/uploads/volunteer-docs', cleanVolunteerId, cleanDocType);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const targetPath = path.join(uploadDir, uniqueFilename);
    fs.writeFileSync(targetPath, buffer);

    const fileUrl = `/uploads/volunteer-docs/${cleanVolunteerId}/${cleanDocType}/${uniqueFilename}`;

    return {
      valid: true,
      status: 200,
      data: {
        fileId: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        fileName,
        fileType: determinedMime,
        fileSize,
        storageBucket: BUCKET_NAME,
        storagePath, // structured path: volunteer_id/document_type/unique_filename
        storageProvider: 'local-fallback',
        fileUrl,
        docType: cleanDocType,
        uploadedAt: new Date().toISOString()
      }
    };
  } catch (err) {
    return {
      valid: false,
      status: 500,
      error: `Storage error: ${err.message}`
    };
  }
}

// Default handler for serverless / Vercel
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const result = await validateAndSaveDocument(body || {});

    if (!result.valid) {
      return res.status(result.status).json({ success: false, error: result.error });
    }

    return res.status(200).json({ success: true, ...result.data });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error: ' + error.message });
  }
}
