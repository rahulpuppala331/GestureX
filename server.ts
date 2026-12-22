import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { INITIAL_ISL_SIGNS } from './src/data/islSigns.ts';
import { ISL_ALPHABET, ISL_NUMBERS } from './src/data/islAlphabet.ts';
import { translateEnglishToISL } from './src/utils/islGrammar.ts';
import { SignItem, UserProfile, HistoryRecord } from './src/types/index.ts';
import { generateISLSignWithGemini } from './server/geminiSignService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory persistent state (simulating MongoDB collections)
let signsDatabase: SignItem[] = [...INITIAL_ISL_SIGNS];

const usersDatabase: UserProfile[] = [
  {
    id: 'user-demo-1',
    name: 'Rahul Sharma',
    email: 'learner@gesturex.org',
    role: 'user',
    token: 'jwt-token-learner-12345',
    joinedDate: '2026-01-15',
    translationCount: 18,
    quizzesCompleted: 6,
    highestStreak: 12,
  },
  {
    id: 'user-admin-1',
    name: 'ISL Educator Admin',
    email: 'admin@gesturex.org',
    role: 'admin',
    token: 'jwt-token-admin-99999',
    joinedDate: '2025-10-01',
    translationCount: 84,
    quizzesCompleted: 20,
    highestStreak: 25,
  },
];

let historyDatabase: HistoryRecord[] = [
  {
    id: 'hist-1',
    userId: 'user-demo-1',
    text: 'Hello, how are you?',
    islGloss: 'HELLO YOU HOW?',
    grammarMode: 'isl-sov',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    tokensCount: 3,
  },
  {
    id: 'hist-2',
    userId: 'user-demo-1',
    text: 'What is your name?',
    islGloss: 'YOU NAME WHAT?',
    grammarMode: 'isl-sov',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    tokensCount: 3,
  },
  {
    id: 'hist-3',
    userId: 'user-demo-1',
    text: 'I want to learn Indian Sign Language',
    islGloss: 'ISL I LEARN WANT',
    grammarMode: 'isl-sov',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    tokensCount: 4,
  },
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'GestureX Engine',
      totalSigns: signsDatabase.length,
      timestamp: new Date().toISOString(),
    });
  });

  // Gemini AI: Generate Sign for Unlisted Word
  app.post('/api/ai/generate-sign', async (req: Request, res: Response) => {
    try {
      const { word, contextSentence } = req.body;
      if (!word || typeof word !== 'string') {
        res.status(400).json({ error: 'Word parameter is required' });
        return;
      }

      const generatedSign = await generateISLSignWithGemini(word, contextSentence);

      // Check if sign already in database; if not, add it
      const existingIdx = signsDatabase.findIndex(s => s.word.toLowerCase() === generatedSign.word.toLowerCase());
      if (existingIdx !== -1) {
        signsDatabase[existingIdx] = generatedSign;
      } else {
        signsDatabase.unshift(generatedSign);
      }

      res.status(201).json(generatedSign);
    } catch (err: any) {
      console.error('Gemini sign generation error:', err);
      res.status(500).json({ error: 'Failed to generate sign with Gemini' });
    }
  });

  // Translation Endpoint with optional Gemini auto-generation
  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const { text, grammarMode = 'isl-sov', userId, autoGenerateWithGemini = false } = req.body;
      if (!text || typeof text !== 'string') {
        res.status(400).json({ error: 'Text input is required' });
        return;
      }

      // Initial translation using current database
      let result = translateEnglishToISL(text, grammarMode, signsDatabase);

      // If autoGenerateWithGemini is enabled and there are fingerspelled (unlisted) tokens,
      // generate photorealistic signs for up to 3 unlisted words on the fly!
      if (autoGenerateWithGemini) {
        const unlistedTokens = result.tokens.filter(t => t.isFingerspelling && t.cleanedWord.length > 1);
        if (unlistedTokens.length > 0) {
          for (const tok of unlistedTokens.slice(0, 3)) {
            try {
              const aiSign = await generateISLSignWithGemini(tok.cleanedWord, text);
              signsDatabase.unshift(aiSign);
            } catch (aiErr) {
              console.warn(`Could not generate sign for ${tok.cleanedWord}:`, aiErr);
            }
          }
          // Re-run translation with updated signsDatabase
          result = translateEnglishToISL(text, grammarMode, signsDatabase);
        }
      }

      // Record to history if user provided
      if (userId) {
        const historyRecord: HistoryRecord = {
          id: `hist-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          userId,
          text,
          islGloss: result.islGloss,
          grammarMode,
          timestamp: result.timestamp,
          tokensCount: result.totalSigns,
        };
        historyDatabase.unshift(historyRecord);

        // Increment user translation count
        const user = usersDatabase.find(u => u.id === userId);
        if (user) {
          user.translationCount = (user.translationCount || 0) + 1;
        }
      }

      res.json(result);
    } catch (err: any) {
      console.error('Translation error:', err);
      res.status(500).json({ error: 'Failed to process translation' });
    }
  });

  // Get Signs (Search & Filter)
  app.get('/api/signs', (req: Request, res: Response) => {
    const { search, category, difficulty } = req.query;
    let filtered = [...signsDatabase];

    if (search && typeof search === 'string') {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        s =>
          s.word.toLowerCase().includes(q) ||
          s.gloss.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (category && typeof category === 'string' && category !== 'all') {
      filtered = filtered.filter(s => s.category === category);
    }

    if (difficulty && typeof difficulty === 'string' && difficulty !== 'all') {
      filtered = filtered.filter(s => s.difficulty === difficulty);
    }

    res.json({
      total: filtered.length,
      signs: filtered,
    });
  });

  // Get Single Sign
  app.get('/api/signs/:id', (req: Request, res: Response) => {
    const sign = signsDatabase.find(s => s.id === req.params.id);
    if (!sign) {
      res.status(404).json({ error: 'Sign not found' });
      return;
    }
    res.json(sign);
  });

  // Alphabet & Numbers dataset
  app.get('/api/alphabet', (_req: Request, res: Response) => {
    res.json({
      alphabet: ISL_ALPHABET,
      numbers: ISL_NUMBERS,
    });
  });

  // Auth: Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }

    const existing = usersDatabase.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      res.status(409).json({ error: 'User already exists with this email' });
      return;
    }

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: email.includes('admin') ? 'admin' : 'user',
      token: `jwt-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      translationCount: 0,
      quizzesCompleted: 0,
      highestStreak: 0,
    };

    usersDatabase.push(newUser);
    res.status(201).json({ user: newUser, token: newUser.token });
  });

  // Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    let user = usersDatabase.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      // Create guest/instant account for easy access
      user = {
        id: `user-${Date.now()}`,
        name: email.split('@')[0],
        email,
        role: email.includes('admin') ? 'admin' : 'user',
        token: `jwt-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        joinedDate: new Date().toISOString().split('T')[0],
        translationCount: 1,
        quizzesCompleted: 0,
        highestStreak: 0,
      };
      usersDatabase.push(user);
    }

    res.json({ user, token: user.token });
  });

  // Auth: Me
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({ error: 'No authorization header provided' });
      return;
    }

    const token = authHeader.replace('Bearer ', '');
    const user = usersDatabase.find(u => u.token === token);
    if (!user) {
      res.status(401).json({ error: 'Invalid session token' });
      return;
    }

    res.json(user);
  });

  // Translation History
  app.get('/api/history', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId && typeof userId === 'string') {
      const userHist = historyDatabase.filter(h => h.userId === userId);
      res.json(userHist);
      return;
    }
    res.json(historyDatabase);
  });

  app.delete('/api/history/:id', (req: Request, res: Response) => {
    historyDatabase = historyDatabase.filter(h => h.id !== req.params.id);
    res.json({ success: true });
  });

  app.delete('/api/history', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId && typeof userId === 'string') {
      historyDatabase = historyDatabase.filter(h => h.userId !== userId);
    } else {
      historyDatabase = [];
    }
    res.json({ success: true });
  });

  // Admin: Add New Sign
  app.post('/api/admin/signs', (req: Request, res: Response) => {
    const { word, category, gloss, description, handshape, movement, twoHanded, dominantHandAction, baseHandAction, difficulty, exampleEnglish, exampleISL, tags, imageUrl } = req.body;

    if (!word || !gloss || !description) {
      res.status(400).json({ error: 'Word, gloss, and description are required' });
      return;
    }

    const newSign: SignItem = {
      id: `sign-${word.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`,
      word: word.toLowerCase().trim(),
      category: category || 'verbs',
      gloss: gloss.toUpperCase().trim(),
      description,
      handshape: handshape || 'Open palm',
      movement: movement || 'Standard gesture movement',
      twoHanded: Boolean(twoHanded),
      dominantHandAction: dominantHandAction || description,
      baseHandAction: baseHandAction || '',
      difficulty: difficulty || 'beginner',
      exampleEnglish: exampleEnglish || `I use sign for ${word}.`,
      exampleISL: exampleISL || `${gloss} I USE.`,
      tags: Array.isArray(tags) ? tags : [word.toLowerCase()],
      imageUrl: imageUrl || undefined,
    };

    signsDatabase.unshift(newSign);
    res.status(201).json(newSign);
  });

  // Admin: Edit Sign
  app.put('/api/admin/signs/:id', (req: Request, res: Response) => {
    const index = signsDatabase.findIndex(s => s.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Sign not found' });
      return;
    }

    signsDatabase[index] = {
      ...signsDatabase[index],
      ...req.body,
      id: req.params.id, // Preserve id
    };

    res.json(signsDatabase[index]);
  });

  // Admin: Delete Sign
  app.delete('/api/admin/signs/:id', (req: Request, res: Response) => {
    const beforeCount = signsDatabase.length;
    signsDatabase = signsDatabase.filter(s => s.id !== req.params.id);
    if (signsDatabase.length === beforeCount) {
      res.status(404).json({ error: 'Sign not found' });
      return;
    }
    res.json({ success: true, remaining: signsDatabase.length });
  });

  // Admin: Reset / Seed Database
  app.post('/api/admin/seed', (_req: Request, res: Response) => {
    signsDatabase = [...INITIAL_ISL_SIGNS];
    res.json({
      success: true,
      message: 'Reset sign language dictionary to default curated dataset',
      total: signsDatabase.length,
    });
  });

  // --- VITE DEV / STATIC PRODUCTION SERVING ---
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GestureX Full-Stack Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
