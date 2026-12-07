import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AiServiceError, createGeminiProvider } from './aiProvider.mjs';
import { createRateLimiter } from './rateLimiter.mjs';
import { validateSynthesizeInput, validateTutorInput } from './validation.mjs';

const MAX_BODY_BYTES = 512 * 1024;

export function loadServerEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function sendJson(res, status, payload, allowedOrigin) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(
          new AiServiceError(
            'Request payload too large. Please upload a shorter text excerpt.',
            { status: 413, code: 'PAYLOAD_TOO_LARGE' },
          ),
        );
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(
          new AiServiceError('Invalid JSON request body.', {
            status: 400,
            code: 'INVALID_JSON',
          }),
        );
      }
    });

    req.on('error', () => {
      reject(
        new AiServiceError('Failed to read request body.', {
          status: 400,
          code: 'REQUEST_READ_ERROR',
        }),
      );
    });
  });
}

function resolveCorsOrigin(req, allowedOrigin) {
  const configured = String(allowedOrigin || '*')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (configured.includes('*') || configured.length === 0) return '*';
  const reqOrigin = req.headers.origin;
  if (reqOrigin && configured.includes(reqOrigin)) return reqOrigin;
  return configured[0];
}

export function createAiServer({
  provider = createGeminiProvider(),
  rateLimiter = createRateLimiter({
    perMinuteLimit: Number(process.env.AI_RATE_LIMIT_PER_MIN || 8),
    dailyLimit: Number(process.env.AI_DAILY_REQUEST_LIMIT || 40),
  }),
  allowedOrigin = process.env.ALLOWED_ORIGIN || '*',
} = {}) {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const corsOrigin = resolveCorsOrigin(req, allowedOrigin);
    const clientKey =
      req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
      req.socket.remoteAddress ||
      'local';

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': corsOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    if (req.method === 'GET' && reqUrl.pathname === '/api/ai/health') {
      sendJson(
        res,
        200,
        {
          ok: true,
          provider: provider.name,
          model: provider.model,
          configured: Boolean(provider.isConfigured),
          quota: rateLimiter.getQuotaSnapshot(clientKey),
        },
        corsOrigin,
      );
      return;
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/ai/synthesize') {
      try {
        const body = await readJsonBody(req);
        const validation = validateSynthesizeInput(body);
        if (!validation.valid) {
          sendJson(
            res,
            400,
            { code: 'VALIDATION_ERROR', message: validation.message },
            corsOrigin,
          );
          return;
        }

        const rateCheck = rateLimiter.checkAndConsume(clientKey);
        if (!rateCheck.allowed) {
          sendJson(res, rateCheck.status, rateCheck, corsOrigin);
          return;
        }

        const result = await provider.synthesizeStudyPack(validation.data);
        sendJson(
          res,
          200,
          {
            ...result,
            provider: provider.name,
            model: provider.model,
            quota: rateLimiter.getQuotaSnapshot(clientKey),
          },
          corsOrigin,
        );
      } catch (err) {
        const status = err instanceof AiServiceError ? err.status : 500;
        const code = err instanceof AiServiceError ? err.code : 'INTERNAL_ERROR';
        sendJson(
          res,
          status,
          { code, message: err?.message || 'Unexpected AI server error.' },
          corsOrigin,
        );
      }
      return;
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/ai/tutor') {
      try {
        const body = await readJsonBody(req);
        const validation = validateTutorInput(body);
        if (!validation.valid) {
          sendJson(
            res,
            400,
            { code: 'VALIDATION_ERROR', message: validation.message },
            corsOrigin,
          );
          return;
        }

        const rateCheck = rateLimiter.checkAndConsume(clientKey);
        if (!rateCheck.allowed) {
          sendJson(res, rateCheck.status, rateCheck, corsOrigin);
          return;
        }

        const result = await provider.answerTutorQuestion(validation.data);
        sendJson(
          res,
          200,
          {
            ...result,
            provider: provider.name,
            quota: rateLimiter.getQuotaSnapshot(clientKey),
          },
          corsOrigin,
        );
      } catch (err) {
        const status = err instanceof AiServiceError ? err.status : 500;
        const code = err instanceof AiServiceError ? err.code : 'INTERNAL_ERROR';
        sendJson(
          res,
          status,
          { code, message: err?.message || 'Unexpected AI server error.' },
          corsOrigin,
        );
      }
      return;
    }

    sendJson(
      res,
      404,
      { code: 'NOT_FOUND', message: 'Endpoint not found.' },
      corsOrigin,
    );
  });
}

const isMainModule =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  loadServerEnvFile(path.join(__dirname, '.env'));

  const port = Number(process.env.PORT || 8787);
  const host =
    process.env.HOST ||
    (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');

  const server = createAiServer({
    provider: createGeminiProvider(),
    rateLimiter: createRateLimiter({
      perMinuteLimit: Number(process.env.AI_RATE_LIMIT_PER_MIN || 8),
      dailyLimit: Number(process.env.AI_DAILY_REQUEST_LIMIT || 40),
    }),
    allowedOrigin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173',
  });

  server.listen(port, host, () => {
    console.log(`LEARNVERSE AI backend listening on http://${host}:${port}`);
  });
}
