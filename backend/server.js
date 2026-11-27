import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { connectDb } from './src/config/db.js';
import { seed } from './src/seed.js';
import authRoutes from './src/routes/auth.js';
import requestRoutes from './src/routes/requests.js';
import paymentRoutes from './src/routes/payments.js';
import userRoutes from './src/routes/users.js';
import priceRoutes from './src/routes/prices.js';
import reportRoutes from './src/routes/reports.js';
import metaRoutes from './src/routes/meta.js';
import { errorHandler } from './src/middleware/error.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const origins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Safisha API' });
});

app.use('/api/meta', metaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/prices', priceRoutes);
app.use('/api/reports', reportRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'This API route does not exist.' });
});

const client = path.join(__dirname, '../frontend/dist');
app.use(express.static(client));
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
    return res.sendFile(path.join(client, 'index.html'), (err) => {
      if (err) res.status(404).json({ message: 'Not found.' });
    });
  }
  next();
});

app.use(errorHandler);

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Set it in backend/.env');
  process.exit(1);
}

const port = process.env.PORT || 5000;

connectDb()
  .then(seed)
  .then(() => {
    app.listen(port, () => {
      console.log(`Safisha API listening on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error(err.message);
    console.error('Check MONGODB_URI in backend/.env. Use your MongoDB Atlas connection string.');
    process.exit(1);
  });
