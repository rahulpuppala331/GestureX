export type SignCategory = 
  | 'greetings'
  | 'pronouns'
  | 'questions'
  | 'family'
  | 'verbs'
  | 'emotions'
  | 'emergency'
  | 'food'
  | 'time'
  | 'numbers'
  | 'places';

export interface SignItem {
  id: string;
  word: string;
  category: SignCategory;
  gloss: string;
  description: string;
  handshape: string;
  movement: string;
  facialExpression?: string;
  twoHanded: boolean;
  dominantHandAction: string;
  baseHandAction?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  exampleEnglish: string;
  exampleISL: string;
  tags: string[];
  imageUrl?: string;
  isAiGenerated?: boolean;
  aiModelUsed?: string;
}

export interface AlphabetSign {
  letter: string;
  handshapeDescription: string;
  dominantHand: string;
  nonDominantHand: string;
  twoHanded: boolean;
  mnemonic: string;
  svgPreset: string;
}

export interface TranslationToken {
  originalWord: string;
  cleanedWord: string;
  isPunctuation?: boolean;
  isFingerspelling: boolean;
  sign?: SignItem;
  fingerspellLetters?: AlphabetSign[];
  grammarRole?: 'subject' | 'object' | 'verb' | 'question' | 'time' | 'modifier' | 'omitted';
}

export interface TranslationResult {
  id: string;
  originalText: string;
  grammarMode: 'isl-sov' | 'word-by-word';
  islGloss: string;
  grammarNotes: string[];
  tokens: TranslationToken[];
  totalSigns: number;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  token?: string;
  joinedDate: string;
  translationCount: number;
  quizzesCompleted: number;
  highestStreak: number;
}

export interface HistoryRecord {
  id: string;
  userId: string;
  text: string;
  islGloss: string;
  grammarMode: 'isl-sov' | 'word-by-word';
  timestamp: string;
  tokensCount: number;
}
