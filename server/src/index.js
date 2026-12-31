import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { supabase, verifySupabaseConnection } from './config/supabase.js';
import { seedInitialData } from './config/seed.js';
import authRoutes from './routes/auth.js';
import collegeRoutes from './routes/colleges.js';
import adminRoutes from './routes/admin.js';
import profileRoutes from './routes/profiles.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || 'http://localhost:5173',
      'http://localhost:5173',
      'http://localhost:5174',
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/api/health', async (_req, res) => {
  const { error } = await supabase.from('colleges').select('id').limit(1);
  const schemaReady = !error;
  res.json({
    ok: !error,
    service: 'campusconnect-api',
    database: 'supabase',
    schemaReady,
    error: error ? error.message : null,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profiles', profileRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Uploaded file is too large.' });
    }
    return res.status(400).json({ message: err.message });
  }
  if (err?.message?.includes('Only JPG') || err?.message?.includes('Only PDF')) {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

async function start() {
  const status = await verifySupabaseConnection();
  if (status.schemaReady) {
    await seedInitialData();
  }
  if (!process.env.VERCEL) {
    app.listen(PORT, () => {
      console.log(`CampusConnect API running on http://localhost:${PORT}`);
    });
  }
}

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
