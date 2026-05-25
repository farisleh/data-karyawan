import express from 'express';
import cors from 'cors';
import employeeRouter from './routes/employees.js';
import ocrRouter from './routes/ocr.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/employees', employeeRouter);
app.use('/api/ocr', ocrRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

export default app;
