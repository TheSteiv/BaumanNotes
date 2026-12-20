import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { createProxyMiddleware } from 'http-proxy-middleware';
import authRoutes from './routes/auth';
import groupRoutes from './routes/groups';
import taskRoutes from './routes/tasks';
import universityGroupsRouter from './routes/universityGroups';
import sheduleRoutes from './routes/shedule';

dotenv.config();

const app = express();
app.use(cors());

// Прокси для расписания МГТУ (нужен на сервере, локально его перехватывает Vite)
const bmstuHost = 'lks.bmstu.ru';
app.use(
  '/lks-api',
  createProxyMiddleware({
    target: `https://${bmstuHost}`,
    changeOrigin: true,
    secure: false,
    pathRewrite: { '^/lks-api': '' },
  })
);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/university-groups', universityGroupsRouter);
app.use('/api/shedule', sheduleRoutes);

// Раздаём собранный фронтенд на сервере, если существует папка public
const publicPath = path.resolve(process.cwd(), 'public');
if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Server started on http://${HOST}:${PORT}`);
});
