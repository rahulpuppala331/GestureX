import { SignItem, TranslationResult, TranslationToken, AlphabetSign } from '../types';
import { ISL_ALPHABET } from '../data/islAlphabet';

// Words to omit in natural ISL grammar (copulas, articles, prepositions)
const ISL_OMITTED_WORDS = new Set([
  'is', 'are', 'am', 'was', 'were', 'be', 'being', 'been',
  'a', 'an', 'the',
  'of', 'to', 'do', 'does', 'did',
  'in', 'at', 'on', 'for', 'by', 'from'
]);

// Temporal words that shift to sentence start in ISL
const TIME_WORDS = new Set([
  'today', 'tomorrow', 'yesterday', 'now', 'morning', 'afternoon', 'evening', 'night',
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
  'always', 'never', 'sometimes', 'daily', 'everyday'
]);

// Interrogative WH-words that shift to sentence end in ISL
const QUESTION_WORDS = new Set([
  'what', 'where', 'when', 'why', 'who', 'how', 'which', 'whom', 'whose'
]);

// Common verbs in English to assist syntactic role tagging
const VERB_STEMS = new Set([
  'eat', 'drink', 'go', 'come', 'help', 'learn', 'teach', 'speak', 'understand',
  'live', 'work', 'see', 'look', 'hear', 'want', 'need', 'like', 'love', 'play',
  'sleep', 'read', 'write', 'sign', 'call', 'take', 'give', 'meet', 'cook', 'study',
  'buy', 'sell', 'clean', 'think', 'know', 'tell', 'ask', 'stand', 'sit'
]);

// Pronouns
const PRONOUNS = new Set([
  'i', 'me', 'my', 'mine', 'you', 'your', 'yours', 'he', 'him', 'his',
  'she', 'her', 'hers', 'we', 'us', 'our', 'ours', 'they', 'them', 'their'
]);

function cleanWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function findSignForWord(word: string, signs: SignItem[]): SignItem | undefined {
  const normalized = cleanWord(word);
  if (!normalized) return undefined;

  // Direct word match
  let match = signs.find(s => cleanWord(s.word) === normalized);
  if (match) return match;

  // Check tags / synonyms
  match = signs.find(s => s.tags.some(t => cleanWord(t) === normalized));
  if (match) return match;

  // Common morphological adjustments (e.g. "eating" -> "eat", "works" -> "work")
  if (normalized.endsWith('ing')) {
    const stem = normalized.slice(0, -3);
    match = signs.find(s => cleanWord(s.word) === stem || s.tags.includes(stem));
    if (match) return match;
  }
  if (normalized.endsWith('ed')) {
    const stem = normalized.slice(0, -2);
    match = signs.find(s => cleanWord(s.word) === stem || s.tags.includes(stem));
    if (match) return match;
  }
  if (normalized.endsWith('s') && !normalized.endsWith('ss')) {
    const stem = normalized.slice(0, -1);
    match = signs.find(s => cleanWord(s.word) === stem || s.tags.includes(stem));
    if (match) return match;
  }

  return undefined;
}

function getFingerspellLetters(word: string): AlphabetSign[] {
  const letters = cleanWord(word).toUpperCase().split('');
  return letters
    .map(char => ISL_ALPHABET.find(a => a.letter === char))
    .filter((a): a is AlphabetSign => a !== undefined);
}

/**
 * Translates English text into Indian Sign Language (ISL) representation.
 * Supports natural ISL grammar (SOV, WH-final, Time-initial, Copula-drop)
 * or Direct Word-by-Word (Signed English).
 */
export function translateEnglishToISL(
  text: string,
  grammarMode: 'isl-sov' | 'word-by-word',
  dictionary: SignItem[]
): TranslationResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      id: `trans-${Date.now()}`,
      originalText: '',
      grammarMode,
      islGloss: '',
      grammarNotes: [],
      tokens: [],
      totalSigns: 0,
      timestamp: new Date().toISOString(),
    };
  }

  // Check multi-word phrase patterns first (e.g. "thank you", "good morning", "good night", "how are you")
  let processedText = trimmed;
  const multiWordReplacements: { [phrase: string]: string } = {
    'thank you': 'thank-you',
    'thanks a lot': 'thank-you',
    'good morning': 'good-morning',
    'good night': 'good-night',
    'how are you': 'you how',
    'sign language': 'sign-language',
    'ice cream': 'ice-cream',
  };

  const lowerText = processedText.toLowerCase();
  for (const [phrase, replacement] of Object.entries(multiWordReplacements)) {
    if (lowerText.includes(phrase)) {
      const regex = new RegExp(`\\b${phrase}\\b`, 'gi');
      processedText = processedText.replace(regex, replacement);
    }
  }

  // Split into raw word tokens preserving order
  const rawWords = processedText.split(/\s+/).filter(Boolean);
  const grammarNotes: string[] = [];

  // Parse words into raw token candidates
  interface IntermediateToken {
    originalWord: string;
    cleanedWord: string;
    role: 'time' | 'subject' | 'object' | 'verb' | 'question' | 'modifier' | 'omitted';
    sign?: SignItem;
    fingerspellLetters?: AlphabetSign[];
  }

  const intermediate: IntermediateToken[] = [];

  for (const raw of rawWords) {
    const cleaned = cleanWord(raw);
    if (!cleaned) continue;

    // Check if omitted in ISL grammar
    if (grammarMode === 'isl-sov' && ISL_OMITTED_WORDS.has(cleaned)) {
      intermediate.push({
        originalWord: raw,
        cleanedWord: cleaned,
        role: 'omitted',
      });
      continue;
    }

    const sign = findSignForWord(raw.replace('-', ' '), dictionary) || findSignForWord(cleaned, dictionary);
    const fingerspellLetters = !sign ? getFingerspellLetters(cleaned) : undefined;

    let role: IntermediateToken['role'] = 'modifier';
    if (TIME_WORDS.has(cleaned)) {
      role = 'time';
    } else if (QUESTION_WORDS.has(cleaned)) {
      role = 'question';
    } else if (PRONOUNS.has(cleaned)) {
      role = 'subject';
    } else if (VERB_STEMS.has(cleaned) || (sign && sign.category === 'verbs')) {
      role = 'verb';
    } else {
      role = 'object';
    }

    intermediate.push({
      originalWord: raw,
      cleanedWord: cleaned,
      role,
      sign,
      fingerspellLetters,
    });
  }

  // Syntactic re-ordering if ISL-SOV mode is chosen
  let orderedTokens: IntermediateToken[] = [];

  if (grammarMode === 'isl-sov') {
    const timeTokens: IntermediateToken[] = [];
    const subjectTokens: IntermediateToken[] = [];
    const objectTokens: IntermediateToken[] = [];
    const verbTokens: IntermediateToken[] = [];
    const questionTokens: IntermediateToken[] = [];
    const otherTokens: IntermediateToken[] = [];

    let hasOmittedCopula = false;

    for (const token of intermediate) {
      if (token.role === 'omitted') {
        hasOmittedCopula = true;
        continue;
      }
      if (token.role === 'time') {
        timeTokens.push(token);
      } else if (token.role === 'question') {
        questionTokens.push(token);
      } else if (token.role === 'subject') {
        // If subject list already has one, or after verb, might be object
        if (subjectTokens.length > 0 && verbTokens.length > 0) {
          objectTokens.push(token);
        } else {
          subjectTokens.push(token);
        }
      } else if (token.role === 'verb') {
        verbTokens.push(token);
      } else if (token.role === 'object') {
        objectTokens.push(token);
      } else {
        otherTokens.push(token);
      }
    }

    // Assemble ISL Canonical Order: [Time] + [Subject] + [Object / Topic] + [Other Modifiers] + [Verb] + [Question]
    orderedTokens = [
      ...timeTokens,
      ...subjectTokens,
      ...objectTokens,
      ...otherTokens,
      ...verbTokens,
      ...questionTokens,
    ];

    // Document the grammar transformations
    if (hasOmittedCopula) {
      grammarNotes.push('Auxiliary verbs (is, are, am, was, were) and articles (a, an, the) are omitted in ISL.');
    }
    if (timeTokens.length > 0) {
      grammarNotes.push(`Time marker "${timeTokens.map(t => t.originalWord).join(' ')}" shifted to the front to establish temporal context.`);
    }
    if (verbTokens.length > 0 && objectTokens.length > 0) {
      grammarNotes.push('Sentence reordered from English SVO to Indian Sign Language SOV (Subject - Object - Verb).');
    }
    if (questionTokens.length > 0) {
      grammarNotes.push(`WH-question word "${questionTokens.map(t => t.originalWord).join(' ')}" moved to sentence-final position with inquisitive facial marker.`);
    }
    if (grammarNotes.length === 0) {
      grammarNotes.push('Words mapped directly to ISL signs with fingerspelling fallback for unlisted vocabulary.');
    }
  } else {
    // Direct word-by-word mode
    orderedTokens = intermediate.filter(t => t.role !== 'omitted');
    grammarNotes.push('Direct sequential translation preserving original English word order (Signed English mode).');
  }

  // Convert intermediate tokens to finalized TranslationToken
  const finalTokens: TranslationToken[] = orderedTokens.map(tok => ({
    originalWord: tok.originalWord,
    cleanedWord: tok.cleanedWord,
    isFingerspelling: !tok.sign,
    sign: tok.sign,
    fingerspellLetters: tok.fingerspellLetters,
    grammarRole: tok.role,
  }));

  // Construct ISL Gloss string (e.g. "HELLO YOU HOW?")
  const glossParts = finalTokens.map(t => {
    if (t.sign) {
      return t.sign.gloss;
    }
    // If fingerspelling, represent as "R-A-H-U-L"
    return t.cleanedWord.toUpperCase().split('').join('-');
  });

  const islGloss = glossParts.join(' ') + (trimmed.endsWith('?') ? '?' : '');

  // Total signs count = signs + fingerspelling letters count
  const totalSigns = finalTokens.reduce((acc, tok) => {
    if (tok.sign) return acc + 1;
    if (tok.fingerspellLetters) return acc + tok.fingerspellLetters.length;
    return acc;
  }, 0);

  return {
    id: `trans-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    originalText: text,
    grammarMode,
    islGloss,
    grammarNotes,
    tokens: finalTokens,
    totalSigns,
    timestamp: new Date().toISOString(),
  };
}
