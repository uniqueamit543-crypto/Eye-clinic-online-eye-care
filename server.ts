import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIdx = process.argv.findIndex(arg => arg === '--port' || arg === '-p');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const portEqArg = process.argv.find(arg => arg.startsWith('--port='));
  if (portEqArg) {
    const parsed = Number(portEqArg.split('=')[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const envPort = Number(process.env.PORT);
  if (process.env.NODE_ENV === 'production' && Number.isFinite(envPort) && envPort > 0) {
    return envPort;
  }
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  if (Number.isFinite(defaultAppPort) && defaultAppPort > 0) {
    return defaultAppPort;
  }
  return Number.isFinite(envPort) && envPort > 0 ? envPort : 3000;
}

const PORT = resolvePort();

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

const BASE_SYSTEM_INSTRUCTION = `You are the EyeClinic Patient & Optical Assistant for EyeClinic (Noida Sector 29, Helpline: 9540295833).
Provide clear, concise, practical answers in plain language (keep answers focused and under 140 words unless the user asks for details).

Medical & Service Guidance Rules:
- Answer questions directly using the Live Clinic Snapshot provided below when answering about doctors, shifts, open slots, frame prices, or stock.
- Explain prescription values (SPH, CYL, AXIS, ADD, PD), lens types, and frame sizing clearly.
- Never diagnose conditions or prescribe spectacle power. Advise booking an in-person exam for clinical power checks, and urge immediate medical care for sudden vision loss, eye trauma, severe pain, or flashes/floaters.`;

function parseUpstreamError(err: unknown): { status: number; message: string; retryable: boolean } {
  const raw = err instanceof Error ? err.message : String(err || 'Unable to reach Gemini API.');
  let parsedMessage = raw;
  let parsedGrpcStatus = '';
  let status = 500;

  const extractFromObj = (parsed: unknown) => {
    const obj = parsed as { error?: { message?: unknown; code?: unknown; status?: unknown } };
    if (obj?.error?.message) parsedMessage = String(obj.error.message);
    if (typeof obj?.error?.code === 'number') status = obj.error.code;
    if (typeof obj?.error?.status === 'string') parsedGrpcStatus = obj.error.status;
  };

  try {
    extractFromObj(JSON.parse(raw));
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        extractFromObj(JSON.parse(raw.slice(start, end + 1)));
      } catch {
        // Keep raw message
      }
    }
  }

  if (parsedGrpcStatus === 'INVALID_ARGUMENT' || raw.includes('API_KEY_INVALID')) status = 400;
  else if (parsedGrpcStatus === 'PERMISSION_DENIED' || raw.includes('PERMISSION_DENIED')) status = 403;
  else if (parsedGrpcStatus === 'NOT_FOUND' || raw.includes('NOT_FOUND')) status = 404;
  else if (parsedGrpcStatus === 'RESOURCE_EXHAUSTED' || raw.includes('RESOURCE_EXHAUSTED')) status = 429;
  else if (
    parsedGrpcStatus === 'UNAVAILABLE' ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('timed out') ||
    raw.includes('aborted')
  ) {
    status = 503;
  }

  if (status === 503 || status === 429) {
    parsedMessage = 'The AI model is temporarily busy due to high demand. Please retry in a moment.';
  } else if (status === 403) {
    parsedMessage = 'Gemini API access was denied. Check GEMINI_API_KEY in Settings > Secrets.';
  }

  const retryable = status === 503 || status === 429 || status === 500;
  return { status, message: parsedMessage, retryable };
}

function buildNormalizedMessages(body: unknown): ChatMessageInput[] {
  const payload = (body && typeof body === 'object' ? body : {}) as {
    messages?: unknown;
    prompt?: unknown;
  };

  const rawMessages = Array.isArray(payload.messages) ? payload.messages : [];
  const singlePrompt = typeof payload.prompt === 'string' ? payload.prompt.trim() : '';

  if (rawMessages.length > 0) {
    return rawMessages
      .filter(
        (m): m is ChatMessageInput =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as ChatMessageInput).role === 'user' || (m as ChatMessageInput).role === 'assistant') &&
          typeof (m as ChatMessageInput).content === 'string' &&
          (m as ChatMessageInput).content.trim().length > 0
      )
      .slice(-16);
  }

  return singlePrompt ? [{ role: 'user', content: singlePrompt }] : [];
}

function buildSystemInstruction(clinicContext: unknown): string {
  if (typeof clinicContext !== 'string' || !clinicContext.trim()) {
    return BASE_SYSTEM_INSTRUCTION;
  }
  return `${BASE_SYSTEM_INSTRUCTION}\n\nLive Clinic Snapshot:\n${clinicContext.trim().slice(0, 3500)}`;
}

const MODEL_CANDIDATES: {
  model: string;
  thinkingLevel: ThinkingLevel;
  timeoutMs: number;
}[] = [
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 12000 },
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 14000 },
  { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, timeoutMs: 10000 },
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 16000 }
];

function toProxySafeStatus(status: number): number {
  // Nginx intercepts 403 and 502/503/504 with HTML error pages; return JSON-safe statuses.
  if (status === 403) return 400;
  if (status === 502 || status === 503 || status === 504) return 429;
  return status;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer);
    }),
    new Promise<T>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    })
  ]);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const createAiClient = (apiKey: string) =>
    new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      configured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY')
    });
  });

  // Live SSE streaming chat endpoint
  app.post('/api/chat/stream', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(400).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable AI chat.'
      });
      return;
    }

    const normalized = buildNormalizedMessages(req.body);
    if (normalized.length === 0) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const systemInstruction = buildSystemInstruction(req.body?.clinicContext);
    const contents = normalized.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 2000) }]
    }));

    const ai = createAiClient(apiKey);

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(': stream-open\n\n');

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    let lastError: unknown = null;
    for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
      if (clientClosed) return;
      const candidate = MODEL_CANDIDATES[i];
      let emittedAny = false;

      try {
        const stream = await withTimeout(
          ai.models.generateContentStream({
            model: candidate.model,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
              abortSignal: AbortSignal.timeout(candidate.timeoutMs)
            }
          }),
          candidate.timeoutMs,
          candidate.model
        );

        for await (const chunk of stream) {
          if (clientClosed) return;
          const c = chunk as GenerateContentResponse;
          const text = c.text;
          if (text) {
            emittedAny = true;
            sendEvent({ delta: text });
          }
        }

        if (!emittedAny) {
          throw new Error('Empty response received from model.');
        }

        sendEvent({ done: true, model: candidate.model });
        res.end();
        return;
      } catch (err: unknown) {
        lastError = err;
        const parsed = parseUpstreamError(err);
        if (clientClosed) return;
        if (emittedAny || !parsed.retryable) {
          sendEvent({ error: parsed.message });
          res.end();
          return;
        }
        if (i < MODEL_CANDIDATES.length - 1) {
          const delayMs = parsed.status === 429 ? 150 : 600 + i * 450;
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
    }

    // Final non-streaming fallback if stream attempts hit transient busy state
    if (!clientClosed) {
      try {
        const fallbackCandidate = MODEL_CANDIDATES[0];
        const response = await withTimeout(
          ai.models.generateContent({
            model: fallbackCandidate.model,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: fallbackCandidate.thinkingLevel },
              abortSignal: AbortSignal.timeout(fallbackCandidate.timeoutMs)
            }
          }),
          fallbackCandidate.timeoutMs,
          fallbackCandidate.model
        );
        const reply = (response.text || '').trim();
        if (reply) {
          sendEvent({ delta: reply });
          sendEvent({ done: true, model: fallbackCandidate.model });
          res.end();
          return;
        }
      } catch (err: unknown) {
        lastError = err;
      }
    }

    const parsed = parseUpstreamError(lastError);
    sendEvent({ error: parsed.message });
    res.end();
  });

  // Standard JSON chat endpoint
  app.post('/api/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(400).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable AI chat.'
      });
      return;
    }

    const normalized = buildNormalizedMessages(req.body);
    if (normalized.length === 0) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const systemInstruction = buildSystemInstruction(req.body?.clinicContext);
    const contents = normalized.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, 2000) }]
    }));

    const ai = createAiClient(apiKey);
    let lastError: unknown = null;

    for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
      const candidate = MODEL_CANDIDATES[i];
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: candidate.model,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
              abortSignal: AbortSignal.timeout(candidate.timeoutMs)
            }
          }),
          candidate.timeoutMs,
          candidate.model
        );

        const reply = (response.text || '').trim();
        if (!reply) {
          throw new Error('Empty response received from Gemini.');
        }

        res.json({ reply, model: candidate.model });
        return;
      } catch (err: unknown) {
        lastError = err;
        const parsed = parseUpstreamError(err);
        if (!parsed.retryable) {
          res.status(toProxySafeStatus(parsed.status)).json({ error: parsed.message });
          return;
        }
        if (i < MODEL_CANDIDATES.length - 1) {
          const delayMs = parsed.status === 429 ? 150 : 600 + i * 450;
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
    }

    const parsed = parseUpstreamError(lastError);
    res.status(toProxySafeStatus(parsed.status)).json({ error: parsed.message });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`EyeClinic server running on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use.`);
    } else {
      console.error('Server error:', err);
    }
    process.exit(1);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(err => {
  console.error('Failed to start EyeClinic server:', err);
  process.exit(1);
});
