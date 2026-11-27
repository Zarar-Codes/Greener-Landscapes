import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');

const ALLOWED_PROJECT_TYPES = new Set([
  'Garden design',
  'Full landscaping',
  'Paving and patios',
  'Fencing and decking',
  'Green roofs and living walls',
  'Lawns and planting',
  'Water features',
  'Other landscaping project',
]);

const ALLOWED_CONSULTATION_METHODS = new Set([
  'Phone call',
  'Email',
  'On-site consultation',
]);

const ALLOWED_IMAGE_MIMES = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

function detectImageExtensionFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return '.png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 3,
    fileSize: 5 * 1024 * 1024, // 5 MB per photo
    fieldSize: 32 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP garden photographs are accepted.'));
    }
  },
});

// Sliding-window rate limit per IP for enquiry submissions
const rateLimitWindowMs = 15 * 60 * 1000;
const rateLimitMax = 12;
const requestTimestampsByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestTimestampsByIp.get(ip) || []).filter(
    (ts) => now - ts < rateLimitWindowMs,
  );
  if (timestamps.length >= rateLimitMax) {
    requestTimestampsByIp.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  requestTimestampsByIp.set(ip, timestamps);
  return false;
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\s()-]{7,25}$/;

interface StoredEnquiry {
  reference: string;
  receivedAt: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  projectType: string;
  requirements: string;
  consultationMethod: string;
  message: string;
  attachments: Array<{ storedName: string; mimeType: string; sizeBytes: number }>;
}

async function ensureDataDirs(): Promise<void> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function appendEnquiryRecord(record: StoredEnquiry): Promise<void> {
  await ensureDataDirs();
  let existing: StoredEnquiry[] = [];
  try {
    const raw = await fs.readFile(ENQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch {
    existing = [];
  }
  existing.push(record);
  const tempPath = path.resolve(DATA_DIR, `.enquiries.${crypto.randomUUID()}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  await fs.writeFile(tempPath, JSON.stringify(existing, null, 2), 'utf8');
  await fs.rename(tempPath, ENQUIRIES_FILE);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline response security headers (iframe-safe)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'greener-landscapes' });
  });

  app.post(
    '/api/enquiries',
    (req: Request, res: Response, next: NextFunction) => {
      const clientIp = req.ip || 'unknown';
      if (isRateLimited(clientIp)) {
        res.status(429).json({
          error: 'Too many consultation requests from this connection. Please try again shortly or call 07955 269617.',
        });
        return;
      }

      const contentType = req.headers['content-type'] || '';
      if (contentType.includes('multipart/form-data')) {
        upload.array('photos', 3)(req, res, (err: unknown) => {
          if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
              res.status(400).json({ error: 'Each uploaded photograph must be 5 MB or smaller.' });
              return;
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
              res.status(400).json({ error: 'Please attach up to 3 photographs at a time.' });
              return;
            }
            res.status(400).json({ error: 'Unable to process uploaded files. Please check file size and type.' });
            return;
          }
          if (err instanceof Error) {
            res.status(400).json({ error: err.message });
            return;
          }
          next();
        });
      } else {
        next();
      }
    },
    async (req: Request, res: Response) => {
      try {
        const body = (req.body || {}) as Record<string, unknown>;

        const name = cleanString(body.name, 120);
        const email = cleanString(body.email, 160).toLowerCase();
        const phone = cleanString(body.phone, 30);
        const location = cleanString(body.location, 120);
        const projectType = cleanString(body.projectType, 80);
        const requirements = cleanString(body.requirements, 300);
        const consultationMethod = cleanString(body.consultationMethod, 50) || 'Phone call';
        const message = cleanString(body.message, 3000);

        const fieldErrors: Record<string, string> = {};

        if (name.length < 2) {
          fieldErrors.name = 'Please enter your full name.';
        }
        if (!EMAIL_REGEX.test(email)) {
          fieldErrors.email = 'Please enter a valid email address.';
        }
        if (phone && !PHONE_REGEX.test(phone)) {
          fieldErrors.phone = 'Please enter a valid UK telephone number.';
        }
        if (consultationMethod === 'Phone call' && !phone) {
          fieldErrors.phone = 'Please include a telephone number for a phone consultation.';
        }
        if (location.length < 2) {
          fieldErrors.location = 'Please tell us your town, village, or postcode.';
        }
        if (!ALLOWED_PROJECT_TYPES.has(projectType)) {
          fieldErrors.projectType = 'Please select a project category.';
        }
        if (!ALLOWED_CONSULTATION_METHODS.has(consultationMethod)) {
          fieldErrors.consultationMethod = 'Please select a preferred consultation method.';
        }
        if (message.length < 10) {
          fieldErrors.message = 'Please share a brief outline of your garden or project (at least 10 characters).';
        }

        if (Object.keys(fieldErrors).length > 0) {
          res.status(400).json({
            error: 'Please review the highlighted fields and try again.',
            fieldErrors,
          });
          return;
        }

        const uploadedFiles = Array.isArray(req.files) ? req.files : [];
        const storedAttachments: StoredEnquiry['attachments'] = [];

        if (uploadedFiles.length > 0) {
          await ensureDataDirs();
          for (const file of uploadedFiles) {
            const magicExt = detectImageExtensionFromMagicBytes(file.buffer);
            const expectedExt = ALLOWED_IMAGE_MIMES.get(file.mimetype);
            if (!magicExt || !expectedExt || magicExt !== expectedExt) {
              res.status(400).json({
                error: 'One of the uploaded files is not a valid JPG, PNG, or WebP photograph.',
              });
              return;
            }
            const safeFilename = `${crypto.randomUUID()}${magicExt}`;
            const destinationPath = path.resolve(UPLOADS_DIR, safeFilename);
            if (!destinationPath.startsWith(UPLOADS_DIR + path.sep)) {
              res.status(400).json({ error: 'Invalid upload destination.' });
              return;
            }
            await fs.writeFile(destinationPath, file.buffer);
            storedAttachments.push({
              storedName: safeFilename,
              mimeType: file.mimetype,
              sizeBytes: file.size,
            });
          }
        }

        const reference = `GL-${new Date().getFullYear()}-${crypto
          .randomBytes(3)
          .toString('hex')
          .toUpperCase()}`;

        const record: StoredEnquiry = {
          reference,
          receivedAt: new Date().toISOString(),
          name,
          email,
          phone,
          location,
          projectType,
          requirements,
          consultationMethod,
          message,
          attachments: storedAttachments,
        };

        await appendEnquiryRecord(record);

        res.status(201).json({
          ok: true,
          reference,
          receivedAt: record.receivedAt,
          photoCount: storedAttachments.length,
          summary: {
            name,
            location,
            projectType,
            consultationMethod,
          },
        });
      } catch (err) {
        console.error('Enquiry submission failed:', err);
        res.status(500).json({
          error: 'We could not record your enquiry right now. Please call 07955 269617 or email info@greener-landscapes.co.uk directly.',
        });
      }
    },
  );

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Greener Landscapes server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Greener Landscapes server:', err);
  process.exit(1);
});
