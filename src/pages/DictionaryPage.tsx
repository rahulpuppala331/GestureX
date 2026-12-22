import React, { useState, useEffect } from 'react';
import { Search, Filter, Volume2, X, Users, Hand, ArrowRight, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';
import { SignItem, SignCategory } from '../types';
import { apiService } from '../services/api';
import { SignCard } from '../components/SignCard';
import { HandSvg } from '../components/HandSvg';

interface DictionaryPageProps {
  onTranslateWord: (word: string) => void;
  selectedSignModal?: SignItem | null;
  setSelectedSignModal: (sign: SignItem | null) => void;
}

export const DictionaryPage: React.FC<DictionaryPageProps> = ({
  onTranslateWord,
  selectedSignModal,
  setSelectedSignModal,
}) => {
  const [signs, setSigns] = useState<SignItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Gemini AI Synthesis State
  const [aiWordInput, setAiWordInput] = useState('');
  const [isSynthesizingAI, setIsSynthesizingAI] = useState(false);
  const [aiSuccessMsg, setAiSuccessMsg] = useState('');

  const categories = [
    { id: 'all', label: 'All Signs' },
    { id: 'greetings', label: 'Greetings' },
    { id: 'questions', label: 'Questions' },
    { id: 'pronouns', label: 'Pronouns' },
    { id: 'family', label: 'Family & People' },
    { id: 'verbs', label: 'Common Verbs' },
    { id: 'emotions', label: 'Emotions' },
    { id: 'emergency', label: 'Emergency & Health' },
    { id: 'food', label: 'Food & Drink' },
    { id: 'time', label: 'Time & Calendar' },
    { id: 'places', label: 'Places & Concepts' },
  ];

  const fetchSigns = async () => {
    setIsLoading(true);
    try {
      const res = await apiService.getSigns({
        search: searchQuery,
        category: selectedCategory,
        difficulty: selectedDifficulty,
      });
      setSigns(res.signs);
    } catch (err) {
      console.error('Failed to fetch signs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSigns();
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedDifficulty]);

  const handleSynthesizeAIWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiWordInput.trim()) return;

    setIsSynthesizingAI(true);
    setAiSuccessMsg('');
    try {
      const newSign = await apiService.generateSignWithAI(aiWordInput.trim());
      setAiWordInput('');
      setAiSuccessMsg(`Synthesized photorealistic sign for "${newSign.gloss}" via Gemini!`);
      // Refresh signs and open details modal
      await fetchSigns();
      setSelectedSignModal(newSign);
      setTimeout(() => setAiSuccessMsg(''), 5000);
    } catch (err: any) {
      alert(`Gemini sign synthesis error: ${err.message}`);
    } finally {
      setIsSynthesizingAI(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Deck */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">
            Lexicon & Sign Dictionary
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
            Curated ISL Vocabulary Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Browse verified Indian Sign Language gestures across essential everyday topics, complete with movement guides and linguistic examples.
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing <span className="font-bold text-slate-900 dark:text-slate-100">{signs.length}</span> curated signs
        </div>
      </div>

      {/* Gemini AI On-Demand Sign Generator Panel */}
      <div className="rounded-2xl border border-amber-300 dark:border-amber-900/60 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Gemini AI Sign Synthesizer</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl">
              Can't find a sign? Enter any English word, and Gemini will generate an authentic ISL hand gesture photo, movement guide, and linguistic definition.
            </p>
          </div>

          <form onSubmit={handleSynthesizeAIWord} className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="text"
              value={aiWordInput}
              onChange={e => setAiWordInput(e.target.value)}
              placeholder="e.g. computer, cricket, butterfly..."
              className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full md:w-56"
            />
            <button
              type="submit"
              disabled={isSynthesizingAI || !aiWordInput.trim()}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              {isSynthesizingAI ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Synthesize</span>
                </>
              )}
            </button>
          </form>
        </div>

        {aiSuccessMsg && (
          <div className="mt-3 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{aiSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* Search and Filters Deck */}
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search signs by English word, ISL gloss, or keyword (e.g. 'hello', 'mother', 'help')..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Signs Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-4/3 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : signs.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
            No signs found matching "{searchQuery}"
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Try adjusting your search terms, clearing category filters, or spell the word using fingerspelling.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {signs.map(sign => (
            <SignCard
              key={sign.id}
              sign={sign}
              onSelect={selected => setSelectedSignModal(selected)}
            />
          ))}
        </div>
      )}

      {/* Detailed Sign Modal Drawer */}
      {selectedSignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-2xl">
            <button
              onClick={() => setSelectedSignModal(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Media Canvas */}
            <div className="aspect-4/3 w-full rounded-2xl overflow-hidden mb-6 bg-gradient-to-b from-amber-50/40 to-amber-100/20 dark:from-slate-800 dark:to-slate-900 border border-amber-200/40 dark:border-slate-800 flex items-center justify-center relative">
              <HandSvg
                word={selectedSignModal.word}
                twoHanded={selectedSignModal.twoHanded}
                imageUrl={selectedSignModal.imageUrl}
                className="w-full h-full max-h-72"
              />
              <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/90 dark:bg-slate-900/90 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {selectedSignModal.twoHanded ? (
                  <>
                    <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Two-Handed Sign</span>
                  </>
                ) : (
                  <>
                    <Hand className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>One-Handed Sign</span>
                  </>
                )}
              </div>
            </div>

            {/* Modal Title & Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  {selectedSignModal.category}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2 mt-0.5">
                  <span>{selectedSignModal.gloss}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">
                  English translation: "{selectedSignModal.word}" · Level: {selectedSignModal.difficulty}
                </p>
              </div>

              <button
                onClick={() => speak(selectedSignModal.word)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-slate-600 dark:text-slate-300 hover:text-amber-600 transition-colors"
                title="Pronounce word"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {/* Detailed Instructions */}
            <div className="space-y-4 text-xs">
              <div>
                <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                  How to execute this sign:
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedSignModal.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                    Handshape:
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {selectedSignModal.handshape}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                    Movement Trajectory:
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {selectedSignModal.movement}
                  </span>
                </div>
              </div>

              {selectedSignModal.facialExpression && (
                <div>
                  <span className="font-semibold text-amber-700 dark:text-amber-400 block mb-0.5">
                    Facial Expression (Non-Manual Marker):
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedSignModal.facialExpression}
                  </p>
                </div>
              )}

              {/* Example Sentences */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                    Example Sentence:
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 italic">
                    "{selectedSignModal.exampleEnglish}"
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-amber-700 dark:text-amber-400 block">
                    ISL Equivalent:
                  </span>
                  <p className="font-mono text-slate-800 dark:text-slate-200 font-semibold">
                    {selectedSignModal.exampleISL}
                  </p>
                </div>
              </div>

              {/* Action Button: Translate in Translator */}
              <div className="pt-4">
                <button
                  onClick={() => {
                    onTranslateWord(selectedSignModal.exampleEnglish || selectedSignModal.word);
                    setSelectedSignModal(null);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>Translate in Playback Workbench</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
