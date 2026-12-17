import express from 'express';
import { authRouter } from './auth/auth.routes.js';
import { decasRouter } from './decas/decas.routes.js';
import { documentsRouter } from './documents/documents.routes.js';
import { errorHandler, notFoundHandler } from './common/errors.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

// Health check para el ALB (parte 1)
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use(authRouter); // Parte 2
app.use(decasRouter); // Parte 3
app.use(documentsRouter); // Parte 4

app.use(notFoundHandler);
app.use(errorHandler);
