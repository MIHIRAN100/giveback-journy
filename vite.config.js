import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { validateAndSaveDocument } from './api/upload-document.js';
import { handleViewDocument } from './api/view-document.js';

function documentUploadVitePlugin() {
  return {
    name: 'document-upload-vite-plugin',
    configureServer(server) {
      server.middlewares.use('/api/view-document', async (req, res) => {
        await handleViewDocument(req, res);
      });

      server.middlewares.use('/api/upload-document', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: 'Method not allowed. Use POST.' }));
          return;
        }

        const chunks = [];
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf-8');
            const data = JSON.parse(rawBody);
            const result = await validateAndSaveDocument(data || {});

            res.statusCode = result.status;
            res.setHeader('Content-Type', 'application/json');
            if (!result.valid) {
              res.end(JSON.stringify({ success: false, error: result.error }));
            } else {
              res.end(JSON.stringify({ success: true, ...result.data }));
            }
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: 'Server error processing request: ' + err.message }));
          }
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), documentUploadVitePlugin()],
  assetsInclude: ['**/*.MOV', '**/*.mov'],
});
