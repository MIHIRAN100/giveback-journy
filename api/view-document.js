import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://cijxlyphpcrvdkbmoequ.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_MJbBVu4_eKkfnvRmnq0-IQ_ZKWRSoV3';
const BUCKET_NAME = 'volunteer-documents';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const MIME_MAP = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png'
};

export async function handleViewDocument(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const rawPath = url.searchParams.get('path') || '';
    const isDownload = url.searchParams.get('download') === '1' || url.searchParams.get('download') === 'true';
    const customFilename = url.searchParams.get('filename') || '';

    if (!rawPath) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Missing path parameter' }));
      return;
    }

    let cleanPath = rawPath.replace(/^volunteer-documents\//, '').replace(/^\/+/, '');
    if (cleanPath.includes('..')) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Invalid path' }));
      return;
    }

    const ext = path.extname(cleanPath).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    const filename = customFilename || path.basename(cleanPath);
    const disposition = isDownload ? `attachment; filename="${filename}"` : `inline; filename="${filename}"`;

    // 1. Check local upload storage first
    const localPath = path.resolve('public/uploads/volunteer-docs', cleanPath);
    if (fs.existsSync(localPath)) {
      res.statusCode = 200;
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', disposition);
      fs.createReadStream(localPath).pipe(res);
      return;
    }

    // Also check direct public/uploads/
    const altLocalPath = path.resolve('public/uploads', cleanPath);
    if (fs.existsSync(altLocalPath)) {
      res.statusCode = 200;
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', disposition);
      fs.createReadStream(altLocalPath).pipe(res);
      return;
    }

    // 2. Fall back to downloading from Supabase Storage
    try {
      const { data, error } = await supabase.storage.from(BUCKET_NAME).download(cleanPath);
      if (!error && data) {
        const arrayBuffer = await data.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        res.statusCode = 200;
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', disposition);
        res.end(buffer);
        return;
      }
    } catch (sbErr) {
      console.warn('Supabase download error in view-document:', sbErr.message);
    }

    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end('<h3>Document not found</h3><p>The requested file could not be located in storage or local archives.</p>');
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message }));
  }
}

export default async function handler(req, res) {
  return handleViewDocument(req, res);
}
