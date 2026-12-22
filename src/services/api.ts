import { SignItem, TranslationResult, UserProfile, HistoryRecord, AlphabetSign } from '../types';

const API_BASE = '/api';

export const apiService = {
  // Translate English to ISL
  async translate(
    text: string,
    grammarMode: 'isl-sov' | 'word-by-word',
    userId?: string,
    autoGenerateWithGemini?: boolean
  ): Promise<TranslationResult> {
    const res = await fetch(`${API_BASE}/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, grammarMode, userId, autoGenerateWithGemini }),
    });
    if (!res.ok) throw new Error('Failed to translate');
    return res.json();
  },

  // Gemini AI Sign Generator Service
  async generateSignWithAI(word: string, contextSentence?: string): Promise<SignItem> {
    const res = await fetch(`${API_BASE}/ai/generate-sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word, contextSentence }),
    });
    if (!res.ok) throw new Error('Failed to generate sign with Gemini');
    return res.json();
  },

  // Fetch Signs Dictionary
  async getSigns(params?: { search?: string; category?: string; difficulty?: string }): Promise<{ total: number; signs: SignItem[] }> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.difficulty && params.difficulty !== 'all') query.set('difficulty', params.difficulty);

    const res = await fetch(`${API_BASE}/signs?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch signs');
    return res.json();
  },

  // Fetch Single Sign
  async getSignById(id: string): Promise<SignItem> {
    const res = await fetch(`${API_BASE}/signs/${id}`);
    if (!res.ok) throw new Error('Sign not found');
    return res.json();
  },

  // Fetch Alphabet & Numbers
  async getAlphabet(): Promise<{ alphabet: AlphabetSign[]; numbers: any[] }> {
    const res = await fetch(`${API_BASE}/alphabet`);
    if (!res.ok) throw new Error('Failed to fetch alphabet');
    return res.json();
  },

  // Auth: Login
  async login(email: string): Promise<{ user: UserProfile; token: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  // Auth: Register
  async register(name: string, email: string): Promise<{ user: UserProfile; token: string }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: 'securePassword123' }),
    });
    if (!res.ok) throw new Error('Registration failed');
    return res.json();
  },

  // Auth: Me
  async getMe(token: string): Promise<UserProfile> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Unauthorized');
    return res.json();
  },

  // History
  async getHistory(userId?: string): Promise<HistoryRecord[]> {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    const res = await fetch(`${API_BASE}/history${query}`);
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },

  async deleteHistoryItem(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete history item');
  },

  async clearHistory(userId?: string): Promise<void> {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    const res = await fetch(`${API_BASE}/history${query}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to clear history');
  },

  // Admin
  async createSign(signData: Partial<SignItem>): Promise<SignItem> {
    const res = await fetch(`${API_BASE}/admin/signs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signData),
    });
    if (!res.ok) throw new Error('Failed to create sign');
    return res.json();
  },

  async updateSign(id: string, signData: Partial<SignItem>): Promise<SignItem> {
    const res = await fetch(`${API_BASE}/admin/signs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signData),
    });
    if (!res.ok) throw new Error('Failed to update sign');
    return res.json();
  },

  async deleteSign(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/signs/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete sign');
  },

  async seedDatabase(): Promise<{ message: string; total: number }> {
    const res = await fetch(`${API_BASE}/admin/seed`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to seed database');
    return res.json();
  },
};
