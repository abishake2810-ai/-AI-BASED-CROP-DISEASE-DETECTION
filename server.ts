import 'dotenv/config';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { GoogleGenAI, Type } from '@google/genai';
import type { Request, Response } from 'express';
import type {
  AppDatabaseState,
  ContactSubmission,
  DetectionRecord,
  DiseaseAnalysisResult,
  EarlyWarningAlert,
  FarmerUser,
  ManagedCrop,
  RiskLevel,
  SupportedCropName,
  WeatherSnapshot,
} from './src/types.ts';

interface StoredUser extends FarmerUser {
  passwordHash: string;
}

interface ServerDatabaseState extends AppDatabaseState {
  users?: StoredUser[];
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'agroguard_db.json');
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);
const SUPPORTED_CROP_SET = new Set<SupportedCropName>([
  'Tomato',
  'Potato',
  'Rice',
  'Maize',
  'Cotton',
  'Apple',
  'Grape',
]);

function createSeedDatabase(): AppDatabaseState {
  const now = Date.now();
  const iso = (hoursAgo: number) => new Date(now - hoursAgo * 3600_000).toISOString();

  const scans: DetectionRecord[] = [
    {
      id: 'scan-baseline-1',
      cropName: 'Tomato',
      status: 'Diseased',
      diseaseName: 'Tomato Early Blight (Alternaria solani)',
      confidence: 94.6,
      severity: 'Moderate',
      riskLevel: 'High',
      description:
        'Early blight is a fungal foliar disease caused by Alternaria solani that produces concentric target-like dark lesions and premature lower-leaf yellowing.',
      symptoms: [
        'Dark brown circular spots with concentric rings on older leaves',
        'Yellow chlorotic halo surrounding expanding lesions',
        'Gradual upward progression during humid weather',
      ],
      causes: [
        'Alternaria solani fungal spores overwintering on crop debris',
        'Warm temperatures (24–29°C) paired with morning dew or rain splash',
      ],
      affectedCrops: ['Tomato', 'Potato', 'Eggplant'],
      preventionMethods: [
        'Apply straw or plastic mulch to prevent soil splash onto lower foliage',
        'Use morning drip irrigation instead of overhead sprinklers',
        'Rotate solanaceous crops on a 3-year field cycle',
      ],
      suggestedTreatment: [
        'Prune and safely dispose of severely spotted lower leaves',
        'Apply copper-based or Bacillus subtilis biological fungicide at 7–10 day intervals',
      ],
      earlyWarningMessage:
        'High Risk: Humid night conditions favor Alternaria sporulation across adjacent tomato rows.',
      imageUrl: '/src/assets/images/sample_tomato_blight_1796100031757.jpg',
      fileName: 'sample_tomato_blight.jpg',
      location: 'Nashik Valley, Block A',
      detectedAt: iso(4),
      source: 'Sample Baseline',
    },
    {
      id: 'scan-baseline-2',
      cropName: 'Maize',
      status: 'Healthy',
      diseaseName: 'Healthy Foliage (No Disease Detected)',
      confidence: 97.2,
      severity: 'None',
      riskLevel: 'Low',
      description:
        'Foliage exhibits uniform chlorophyll density, intact leaf margins, and zero signs of fungal, bacterial, or viral pathology.',
      symptoms: [
        'Uniform green coloration without necrotic spots or chlorosis',
        'Clean leaf veins and healthy turgor pressure',
      ],
      causes: ['Optimal soil moisture, balanced fertilization, and clean field sanitation'],
      affectedCrops: ['Maize', 'Tomato', 'Rice'],
      preventionMethods: [
        'Continue weekly field scouting after rainfall events',
        'Maintain proper plant spacing for canopy airflow',
      ],
      suggestedTreatment: [
        'No chemical intervention required; maintain routine preventive monitoring',
      ],
      earlyWarningMessage: 'Low Risk: Crop block is healthy under current field conditions.',
      imageUrl: '/src/assets/images/sample_healthy_leaf_1796100031429.jpg',
      fileName: 'sample_healthy_leaf.jpg',
      location: 'Coimbatore North Plot',
      detectedAt: iso(19),
      source: 'Sample Baseline',
    },
    {
      id: 'scan-baseline-3',
      cropName: 'Rice',
      status: 'Diseased',
      diseaseName: 'Rice Leaf Blast (Magnaporthe oryzae)',
      confidence: 95.8,
      severity: 'High',
      riskLevel: 'High',
      description:
        'Rice blast is an aggressive fungal infection caused by Magnaporthe oryzae forming spindle-shaped gray lesions with brown borders that reduce grain fill.',
      symptoms: [
        'Diamond-shaped lesions with whitish-gray centers and reddish-brown margins',
        'Leaf tip drying when multiple lesions coalesce',
      ],
      causes: [
        'Airborne Magnaporthe oryzae spores thriving in >85% relative humidity',
        'Excessive nitrogen top-dressing and prolonged leaf wetness',
      ],
      affectedCrops: ['Rice'],
      preventionMethods: [
        'Split nitrogen fertilizer doses rather than single heavy applications',
        'Select blast-tolerant rice cultivars and maintain uniform paddy water levels',
      ],
      suggestedTreatment: [
        'Apply targeted tricyclazole or azoxystrobin fungicide if threshold exceeds 5% leaf area',
        'Inspect panicle necks prior to heading stage',
      ],
      earlyWarningMessage:
        'High Risk: Rice Blast spores disperse rapidly in wind and dew. Immediate paddy inspection advised.',
      imageUrl: '/src/assets/images/sample_rice_blast_1796100032042.jpg',
      fileName: 'sample_rice_blast.jpg',
      location: 'Thanjavur Delta, Paddy 3',
      detectedAt: iso(36),
      source: 'Sample Baseline',
    },
  ];

  const alerts: EarlyWarningAlert[] = [
    {
      id: 'alert-baseline-1',
      title: 'Early Blight Outbreak Risk — Tomato Block A',
      cropName: 'Tomato',
      riskLevel: 'High',
      triggerType: 'Disease Detection',
      location: 'Nashik Valley, Block A',
      message:
        'Concentric Alternaria solani lesions identified at 94.6% confidence. Warm nights and morning dew increase spore spread within 48 hours.',
      recommendation:
        'Remove affected lower leaves, halt overhead irrigation, and apply preventive copper or bio-fungicide.',
      createdAt: iso(4),
      acknowledged: false,
    },
    {
      id: 'alert-baseline-2',
      title: 'Rice Leaf Blast Alert — Paddy 3',
      cropName: 'Rice',
      riskLevel: 'High',
      triggerType: 'Disease Detection',
      location: 'Thanjavur Delta, Paddy 3',
      message:
        'Magnaporthe oryzae leaf blast lesions detected. High canopy humidity accelerates neck blast vulnerability before booting.',
      recommendation:
        'Hold excess nitrogen application and schedule targeted protectant treatment.',
      createdAt: iso(36),
      acknowledged: false,
    },
    {
      id: 'alert-baseline-3',
      title: 'Elevated Evening Humidity — Late Blight Watch',
      cropName: 'Potato',
      riskLevel: 'Medium',
      triggerType: 'Weather Advisory',
      location: 'Pune Highlands',
      message:
        'Forecast nighttime humidity above 80% paired with 17–21°C temperatures creates favorable windows for Phytophthora infestans.',
      recommendation:
        'Scout lower canopy undersides tomorrow morning and ensure ridge drainage is clear.',
      createdAt: iso(10),
      acknowledged: false,
    },
    {
      id: 'alert-baseline-4',
      title: 'Low Fungal Pressure — Dry Canopy Window',
      cropName: 'Cotton',
      riskLevel: 'Low',
      triggerType: 'Regional Outbreak',
      location: 'Nagpur South',
      message:
        'Afternoon humidity remains below 55% with steady breeze, suppressing angular leaf spot spore germination.',
      recommendation: 'Maintain standard weekly scouting and sap-sucking pest checks.',
      createdAt: iso(28),
      acknowledged: true,
    },
  ];

  const crops: ManagedCrop[] = [
    {
      id: 'crop-1',
      cropType: 'Tomato',
      fieldName: 'Block A — Greenhouse & Ridge',
      location: 'Nashik, India',
      areaAcres: 4.5,
      growthStage: 'Fruiting',
      healthStatus: 'At Risk',
      lastInspected: iso(4),
      notes: 'Lower leaves pruned; monitoring Early Blight recovery.',
    },
    {
      id: 'crop-2',
      cropType: 'Potato',
      fieldName: 'Highland Terrace 2',
      location: 'Pune, India',
      areaAcres: 6.0,
      growthStage: 'Vegetative',
      healthStatus: 'Watch',
      lastInspected: iso(12),
      notes: 'Hilled ridges completed; watching evening dew duration.',
    },
    {
      id: 'crop-3',
      cropType: 'Rice',
      fieldName: 'Delta Paddy 3',
      location: 'Thanjavur, India',
      areaAcres: 9.2,
      growthStage: 'Vegetative',
      healthStatus: 'At Risk',
      lastInspected: iso(36),
      notes: 'Split nitrogen schedule adjusted due to blast warning.',
    },
    {
      id: 'crop-4',
      cropType: 'Maize',
      fieldName: 'North Loam Field',
      location: 'Coimbatore, India',
      areaAcres: 7.8,
      growthStage: 'Flowering',
      healthStatus: 'Optimal',
      lastInspected: iso(19),
      notes: 'Uniform ear-leaf canopy health verified.',
    },
    {
      id: 'crop-5',
      cropType: 'Cotton',
      fieldName: 'South Black-Soil Plot',
      location: 'Nagpur, India',
      areaAcres: 11.0,
      growthStage: 'Vegetative',
      healthStatus: 'Optimal',
      lastInspected: iso(28),
      notes: 'Good airflow spacing; zero angular leaf spot.',
    },
    {
      id: 'crop-6',
      cropType: 'Apple',
      fieldName: 'Orchard Slope East',
      location: 'Shimla, India',
      areaAcres: 3.4,
      growthStage: 'Fruiting',
      healthStatus: 'Optimal',
      lastInspected: iso(48),
      notes: 'Post-petal-fall scab protection complete.',
    },
    {
      id: 'crop-7',
      cropType: 'Grape',
      fieldName: 'Trellis Vineyard 1',
      location: 'Sangli, India',
      areaAcres: 5.1,
      growthStage: 'Fruiting',
      healthStatus: 'Watch',
      lastInspected: iso(22),
      notes: 'Basal leaf pulling underway to reduce downy mildew risk.',
    },
  ];

  return {
    scans,
    alerts,
    crops,
    messages: [],
    users: [],
  } as ServerDatabaseState;
}

let writeQueue = Promise.resolve();

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    const initial = createSeedDatabase();
    await fs.writeFile(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

async function readDb(): Promise<ServerDatabaseState> {
  await ensureDbFile();
  const raw = await fs.readFile(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as ServerDatabaseState;
  if (!Array.isArray(parsed.users)) parsed.users = [];
  return parsed;
}

async function mutateDb<T>(fn: (db: ServerDatabaseState) => T | Promise<T>): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const db = await readDb();
    result = await fn(db);
    const tmpFile = path.resolve(DATA_DIR, `agroguard_db.${crypto.randomUUID()}.tmp`);
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpFile, DB_FILE);
  });
  await writeQueue;
  return result;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function toPublicUser(u: StoredUser): FarmerUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    farmLocation: u.farmLocation,
    createdAt: u.createdAt,
  };
}

function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, exp: Date.now() + TOKEN_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!parsed.sub || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.sub;
  } catch {
    return null;
  }
}

async function getAuthenticatedUser(req: Request): Promise<FarmerUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const userId = verifySessionToken(token);
  if (!userId) return null;
  const db = await readDb();
  const found = db.users?.find((u) => u.id === userId);
  return found ? toPublicUser(found) : null;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code >= 1 && code <= 3) return 'Partly Cloudy';
  if (code === 45 || code === 48) return 'Morning Fog & Mist';
  if (code >= 51 && code <= 57) return 'Light Drizzle';
  if (code >= 61 && code <= 67) return 'Rain Showers';
  if (code >= 71 && code <= 77) return 'Snow / Sleet';
  if (code >= 80 && code <= 82) return 'Heavy Rain Showers';
  if (code >= 95) return 'Thunderstorm Activity';
  return 'Variable Conditions';
}

function computeAgronomicDiseaseRisk(
  tempC: number,
  humidityPct: number,
  rainfallMm: number
): { diseaseRisk: RiskLevel; riskSummary: string; preventiveGuidance: string[] } {
  if (humidityPct >= 80 || (humidityPct >= 72 && rainfallMm >= 2 && tempC >= 16 && tempC <= 30)) {
    return {
      diseaseRisk: 'High',
      riskSummary:
        'High fungal and bacterial outbreak risk. Sustained moisture and warm temperatures favor Late Blight, Early Blight, Rice Blast, and Downy Mildew sporulation.',
      preventiveGuidance: [
        'Inspect lower and mid-canopy foliage within 24 hours for water-soaked or concentric lesions.',
        'Suspend overhead irrigation until relative humidity drops below 70%.',
        'Ensure field drainage channels are clear and apply approved biological or copper protectants if threshold symptoms appear.',
      ],
    };
  }
  if (humidityPct >= 62 || rainfallMm > 0.5 || tempC >= 32) {
    return {
      diseaseRisk: 'Medium',
      riskSummary:
        'Moderate foliar disease pressure. Dew formation or intermittent showers may trigger localized leaf spot or powdery mildew development.',
      preventiveGuidance: [
        'Irrigate early in the morning so leaf surfaces dry before midday.',
        'Prune overcrowded lower shoots to improve cross-row airflow.',
        'Upload suspicious spotted leaves to the AI Detector before symptoms spread.',
      ],
    };
  }
  return {
    diseaseRisk: 'Low',
    riskSummary:
      'Low fungal and bacterial transmission risk. Dry canopy conditions limit spore germination across major field crops.',
    preventiveGuidance: [
      'Maintain routine weekly visual scouting along field perimeters.',
      'Monitor soil moisture tension to avoid drought stress during midday heat.',
      'Check for sap-sucking insect vectors (aphids/whiteflies) during dry spells.',
    ],
  };
}

function buildSampleWeatherFallback(locationQuery: string): WeatherSnapshot {
  const normalized = locationQuery.trim() || 'Nashik Agricultural Region';
  const tempC = 25.4;
  const humidityPct = 82;
  const rainfallMm = 4.2;
  const risk = computeAgronomicDiseaseRisk(tempC, humidityPct, rainfallMm);
  return {
    location: normalized,
    resolvedName: `${normalized} (Sample Meteorological Baseline)`,
    latitude: 19.9975,
    longitude: 73.7898,
    temperatureC: tempC,
    humidityPct,
    rainfallMm,
    windSpeedKmh: 11.4,
    condition: 'Humid Overcast with Light Showers',
    diseaseRisk: risk.diseaseRisk,
    riskSummary: risk.riskSummary,
    preventiveGuidance: risk.preventiveGuidance,
    observedAt: new Date().toISOString(),
    isSampleData: true,
  };
}

async function startServer() {
  await ensureDbFile();
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'agroguard-ai' });
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const { name, email, farmLocation, password } = req.body as {
      name?: unknown;
      email?: unknown;
      farmLocation?: unknown;
      password?: unknown;
    };

    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const safeLocation =
      typeof farmLocation === 'string' && farmLocation.trim()
        ? farmLocation.trim().slice(0, 100)
        : 'Nashik, India';

    try {
      const created = await mutateDb((db) => {
        const users = db.users ?? [];
        if (users.some((u) => u.email === normalizedEmail)) {
          return null;
        }
        const newUser: StoredUser = {
          id: `farmer-${crypto.randomUUID().slice(0, 8)}`,
          name: name.trim().slice(0, 80),
          email: normalizedEmail.slice(0, 120),
          farmLocation: safeLocation,
          createdAt: new Date().toISOString(),
          passwordHash: hashPassword(password),
        };
        users.push(newUser);
        db.users = users;
        return toPublicUser(newUser);
      });

      if (!created) {
        res.status(409).json({
          error: 'An account with this email already exists. Please sign in instead.',
        });
        return;
      }

      const token = signSessionToken(created.id);
      res.status(201).json({ token, user: created });
    } catch (err) {
      console.error('Registration failed:', err);
      res.status(500).json({ error: 'Unable to create farmer account right now.' });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { email, password } = req.body as {
      email?: unknown;
      password?: unknown;
    };

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!normalizedEmail || typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Please enter both email and password.' });
      return;
    }

    try {
      const db = await readDb();
      const user = db.users?.find((u) => u.email === normalizedEmail);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signSessionToken(user.id);
      res.json({ token, user: toPublicUser(user) });
    } catch (err) {
      console.error('Login failed:', err);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  app.get('/api/auth/me', async (req: Request, res: Response) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/state', async (_req: Request, res: Response) => {
    try {
      const db = await readDb();
      res.json({
        scans: db.scans,
        alerts: db.alerts,
        crops: db.crops,
        messages: [],
      });
    } catch (err) {
      console.error('Failed to read database:', err);
      res.status(500).json({ error: 'Unable to load farm records.' });
    }
  });

  app.post('/api/analyze-leaf', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, cropHint, location, fileName } = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        cropHint?: unknown;
        location?: unknown;
        fileName?: unknown;
      };

      if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
        res.status(400).json({
          error: 'Unsupported file format. Please upload a JPG, JPEG, or PNG crop leaf image.',
        });
        return;
      }

      if (typeof imageBase64 !== 'string' || imageBase64.length < 100) {
        res.status(400).json({
          error: 'Invalid or empty image payload. Please select a valid leaf photograph.',
        });
        return;
      }

      // Clean raw base64 if data URL prefix was sent
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      if (cleanBase64.length > 10_500_000) {
        res.status(413).json({
          error: 'Image file is too large. Please upload an image smaller than 7 MB.',
        });
        return;
      }

      const safeCropHint =
        typeof cropHint === 'string' && cropHint.trim() ? cropHint.trim().slice(0, 60) : 'Auto-detect';
      const safeLocation =
        typeof location === 'string' && location.trim()
          ? location.trim().slice(0, 100)
          : 'Field Block 1';
      const safeFileName =
        typeof fileName === 'string' && fileName.trim()
          ? fileName.trim().slice(0, 120)
          : 'uploaded-leaf.jpg';

      let ai: GoogleGenAI;
      try {
        ai = getGeminiClient();
      } catch (err) {
        if (err instanceof Error && err.message === 'GEMINI_API_KEY_MISSING') {
          res.status(503).json({
            code: 'GEMINI_API_KEY_MISSING',
            error:
              'The AI analysis key (GEMINI_API_KEY) is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live AI leaf diagnostics.',
          });
          return;
        }
        throw err;
      }

      const prompt = `You are an expert agricultural plant pathologist analyzing a crop leaf photograph using PlantVillage-grade diagnostic criteria.
Farmer crop context hint: ${safeCropHint}.
Field location: ${safeLocation}.

Inspect the uploaded image carefully:
1. First verify whether the image actually shows a plant or crop leaf (set isPlantLeaf = false if it is an unrelated object, person, blank page, screenshot, or unreadable blur).
2. Identify the crop species (e.g., Tomato, Potato, Rice, Maize, Cotton, Apple, Grape, or the observed plant).
3. Classify whether the leaf is Healthy or Diseased.
4. Provide the most accurate predicted disease name (including pathogen Latin name when applicable) or "Healthy Leaf (No Disease Detected)".
5. Estimate realistic confidence percentage (0 to 100) based on visual symptom clarity.
6. Provide concise, practical, farmer-friendly pathology details: description, visible symptoms, root causes, affected crops, disease severity (None, Low, Moderate, High, Critical), early warning risk level (Low, Medium, High), prevention methods, suggested treatment steps, and a short early warning message.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeType.toLowerCase(),
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isPlantLeaf: { type: Type.BOOLEAN },
              cropName: { type: Type.STRING },
              status: { type: Type.STRING, enum: ['Healthy', 'Diseased'] },
              diseaseName: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              severity: {
                type: Type.STRING,
                enum: ['None', 'Low', 'Moderate', 'High', 'Critical'],
              },
              riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
              description: { type: Type.STRING },
              symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
              causes: { type: Type.ARRAY, items: { type: Type.STRING } },
              affectedCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
              preventionMethods: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedTreatment: { type: Type.ARRAY, items: { type: Type.STRING } },
              earlyWarningMessage: { type: Type.STRING },
            },
            required: [
              'isPlantLeaf',
              'cropName',
              'status',
              'diseaseName',
              'confidence',
              'severity',
              'riskLevel',
              'description',
              'symptoms',
              'causes',
              'affectedCrops',
              'preventionMethods',
              'suggestedTreatment',
              'earlyWarningMessage',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI model returned an empty diagnostic response. Please retry with a clearer leaf photo.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as DiseaseAnalysisResult & { isPlantLeaf: boolean };
      if (!parsed.isPlantLeaf) {
        res.status(422).json({
          error:
            'The uploaded image does not appear to show a crop or plant leaf. Please upload a close-up JPG or PNG photograph of a crop leaf.',
        });
        return;
      }

      const normalizedConfidence = Math.min(100, Math.max(1, Number(parsed.confidence) || 85));
      const normalizedStatus = parsed.status === 'Healthy' ? 'Healthy' : 'Diseased';

      // Create compact data URL for persistent detection history thumbnail
      const normalizedMime = mimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeType.toLowerCase();
      const imageUrl = `data:${normalizedMime};base64,${cleanBase64}`;

      const authUser = await getAuthenticatedUser(req);
      const record: DetectionRecord = {
        id: `scan-${crypto.randomUUID().slice(0, 8)}`,
        ...(authUser ? { ownerId: authUser.id } : {}),
        cropName: parsed.cropName || safeCropHint,
        status: normalizedStatus,
        diseaseName: parsed.diseaseName,
        confidence: Number(normalizedConfidence.toFixed(1)),
        severity: parsed.severity,
        riskLevel: parsed.riskLevel,
        description: parsed.description,
        symptoms: parsed.symptoms?.slice(0, 6) ?? [],
        causes: parsed.causes?.slice(0, 6) ?? [],
        affectedCrops: parsed.affectedCrops?.slice(0, 8) ?? [],
        preventionMethods: parsed.preventionMethods?.slice(0, 6) ?? [],
        suggestedTreatment: parsed.suggestedTreatment?.slice(0, 6) ?? [],
        earlyWarningMessage: parsed.earlyWarningMessage,
        imageUrl,
        fileName: safeFileName,
        location: safeLocation,
        detectedAt: new Date().toISOString(),
        source: 'AI Vision Model',
      };

      let createdAlert: EarlyWarningAlert | null = null;
      await mutateDb((db) => {
        db.scans.unshift(record);
        if (db.scans.length > 50) {
          db.scans = db.scans.slice(0, 50);
        }

        if (record.status === 'Diseased') {
          createdAlert = {
            id: `alert-${crypto.randomUUID().slice(0, 8)}`,
            title: `${record.diseaseName} Detected (${record.cropName})`,
            cropName: record.cropName,
            riskLevel: record.riskLevel,
            triggerType: 'Disease Detection',
            location: record.location,
            message: record.earlyWarningMessage,
            recommendation:
              record.suggestedTreatment[0] ||
              record.preventionMethods[0] ||
              'Inspect neighboring plants immediately.',
            createdAt: record.detectedAt,
            acknowledged: false,
          };
          db.alerts.unshift(createdAlert);
          if (db.alerts.length > 40) {
            db.alerts = db.alerts.slice(0, 40);
          }
        }
      });

      res.json({ record, alert: createdAlert });
    } catch (err: unknown) {
      console.error('Leaf analysis error:', err);
      const msg = err instanceof Error ? err.message : 'Unexpected analysis failure';
      if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'The server AI API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'AI analysis rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Unable to complete AI leaf analysis right now. Please try again shortly.',
      });
    }
  });

  app.delete('/api/scans/:id', async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const authUser = await getAuthenticatedUser(req);
    const outcome = await mutateDb((db) => {
      const target = db.scans.find((s) => s.id === id);
      if (!target) return 'not_found' as const;
      if (target.ownerId && target.ownerId !== authUser?.id) {
        return 'forbidden' as const;
      }
      db.scans = db.scans.filter((s) => s.id !== id);
      return 'ok' as const;
    });
    if (outcome === 'not_found') {
      res.status(404).json({ error: 'Detection record not found.' });
      return;
    }
    if (outcome === 'forbidden') {
      res.status(403).json({ error: 'Sign in as the owner of this scan to delete it.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/crops', async (req: Request, res: Response) => {
    const authUser = await getAuthenticatedUser(req);
    const { cropType, fieldName, location, areaAcres, growthStage, healthStatus, notes } = req.body as {
      cropType?: unknown;
      fieldName?: unknown;
      location?: unknown;
      areaAcres?: unknown;
      growthStage?: unknown;
      healthStatus?: unknown;
      notes?: unknown;
    };

    if (typeof cropType !== 'string' || !SUPPORTED_CROP_SET.has(cropType as SupportedCropName)) {
      res.status(400).json({ error: 'Please select a valid supported crop type.' });
      return;
    }
    if (typeof location !== 'string' || !location.trim()) {
      res.status(400).json({ error: 'Please enter a farm location.' });
      return;
    }

    const validStages = new Set(['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Harvest Ready']);
    const validHealth = new Set(['Optimal', 'Watch', 'At Risk']);

    const newCrop: ManagedCrop = {
      id: `crop-${crypto.randomUUID().slice(0, 8)}`,
      ...(authUser ? { ownerId: authUser.id } : {}),
      cropType: cropType as SupportedCropName,
      fieldName:
        typeof fieldName === 'string' && fieldName.trim()
          ? fieldName.trim().slice(0, 80)
          : `${cropType} Field Plot`,
      location: location.trim().slice(0, 100),
      areaAcres: Math.max(0.1, Math.min(10000, Number(areaAcres) || 2.5)),
      growthStage:
        typeof growthStage === 'string' && validStages.has(growthStage)
          ? (growthStage as ManagedCrop['growthStage'])
          : 'Vegetative',
      healthStatus:
        typeof healthStatus === 'string' && validHealth.has(healthStatus)
          ? (healthStatus as ManagedCrop['healthStatus'])
          : 'Optimal',
      lastInspected: new Date().toISOString(),
      notes: typeof notes === 'string' ? notes.trim().slice(0, 240) : '',
    };

    await mutateDb((db) => {
      db.crops.unshift(newCrop);
    });
    res.status(201).json({ crop: newCrop });
  });

  app.delete('/api/crops/:id', async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const authUser = await getAuthenticatedUser(req);
    const outcome = await mutateDb((db) => {
      const target = db.crops.find((c) => c.id === id);
      if (!target) return 'not_found' as const;
      if (target.ownerId && target.ownerId !== authUser?.id) {
        return 'forbidden' as const;
      }
      db.crops = db.crops.filter((c) => c.id !== id);
      return 'ok' as const;
    });
    if (outcome === 'not_found') {
      res.status(404).json({ error: 'Crop plot not found.' });
      return;
    }
    if (outcome === 'forbidden') {
      res.status(403).json({ error: 'Sign in as the owner of this field plot to remove it.' });
      return;
    }
    res.json({ ok: true });
  });

  app.patch('/api/alerts/:id', async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const { acknowledged } = req.body as { acknowledged?: unknown };
    const updated = await mutateDb((db) => {
      const target = db.alerts.find((a) => a.id === id);
      if (!target) return null;
      target.acknowledged = Boolean(acknowledged);
      return target;
    });
    if (!updated) {
      res.status(404).json({ error: 'Alert not found.' });
      return;
    }
    res.json({ alert: updated });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const { name, email, message } = req.body as {
      name?: unknown;
      email?: unknown;
      message?: unknown;
    };

    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    const emailStr = typeof email === 'string' ? email.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 10) {
      res.status(400).json({ error: 'Please enter a message (at least 10 characters).' });
      return;
    }

    const submission: ContactSubmission = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim().slice(0, 100),
      email: emailStr.slice(0, 120),
      message: message.trim().slice(0, 2000),
      submittedAt: new Date().toISOString(),
    };

    await mutateDb((db) => {
      db.messages.unshift(submission);
    });
    res.status(201).json({ ok: true, submission });
  });

  app.get('/api/weather', async (req: Request, res: Response) => {
    const rawLocation = typeof req.query.location === 'string' ? req.query.location.trim() : '';
    const queryLocation = rawLocation.slice(0, 80) || 'Nashik';

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        queryLocation
      )}&count=1&language=en&format=json`;
      const geoResp = await fetch(geoUrl, { signal: AbortSignal.timeout(6000) });
      if (!geoResp.ok) {
        throw new Error(`Geocoding HTTP ${geoResp.status}`);
      }
      const geoJson = (await geoResp.json()) as {
        results?: Array<{ name: string; admin1?: string; country?: string; latitude: number; longitude: number }>;
      };

      const place = geoJson.results?.[0];
      if (!place) {
        res.status(404).json({
          error: `Could not locate "${queryLocation}". Try a city or agricultural region name like "Nashik", "Fresno", or "Thanjavur".`,
        });
        return;
      }

      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,rain,precipitation,weather_code,wind_speed_10m&timezone=auto`;
      const weatherResp = await fetch(forecastUrl, { signal: AbortSignal.timeout(6000) });
      if (!weatherResp.ok) {
        throw new Error(`Forecast HTTP ${weatherResp.status}`);
      }
      const weatherJson = (await weatherResp.json()) as {
        current?: {
          time: string;
          temperature_2m: number;
          relative_humidity_2m: number;
          rain: number;
          precipitation: number;
          weather_code: number;
          wind_speed_10m: number;
        };
      };

      const current = weatherJson.current;
      if (!current) {
        throw new Error('Forecast response missing current conditions');
      }

      const tempC = Number(current.temperature_2m ?? 24);
      const humidityPct = Number(current.relative_humidity_2m ?? 65);
      const rainfallMm = Number(current.precipitation ?? current.rain ?? 0);
      const windSpeedKmh = Number(current.wind_speed_10m ?? 8);
      const risk = computeAgronomicDiseaseRisk(tempC, humidityPct, rainfallMm);

      const resolvedParts = [place.name, place.admin1, place.country].filter(Boolean);
      const snapshot: WeatherSnapshot = {
        location: queryLocation,
        resolvedName: resolvedParts.join(', '),
        latitude: place.latitude,
        longitude: place.longitude,
        temperatureC: tempC,
        humidityPct,
        rainfallMm,
        windSpeedKmh,
        condition: weatherCodeToLabel(Number(current.weather_code ?? 0)),
        diseaseRisk: risk.diseaseRisk,
        riskSummary: risk.riskSummary,
        preventiveGuidance: risk.preventiveGuidance,
        observedAt: current.time || new Date().toISOString(),
        isSampleData: false,
      };

      res.json(snapshot);
    } catch (err) {
      console.warn('Live weather lookup failed, serving labeled sample weather data:', err);
      res.json(buildSampleWeatherFallback(queryLocation));
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgroGuard AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup failure:', err);
  process.exit(1);
});
