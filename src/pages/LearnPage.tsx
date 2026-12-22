import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Award,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Volume2,
  Hand,
  Users
} from 'lucide-react';
import { AlphabetSign } from '../types';
import { apiService } from '../services/api';
import { HandSvg } from '../components/HandSvg';

export const LearnPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'alphabet' | 'numbers' | 'quiz'>('alphabet');
  const [alphabet, setAlphabet] = useState<AlphabetSign[]>([]);
  const [numbers, setNumbers] = useState<any[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<AlphabetSign | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Quiz State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await apiService.getAlphabet();
        setAlphabet(res.alphabet);
        setNumbers(res.numbers);
        if (res.alphabet.length > 0) {
          setSelectedLetter(res.alphabet[0]);
        }
      } catch (err) {
        console.error('Failed to load alphabet data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Curated educational quiz questions on authentic ISL fingerspelling
  const quizQuestions = [
    {
      question: 'In Indian Sign Language (ISL), which vowel is formed by touching the tip of the left THUMB with the right index finger?',
      options: ['Letter A', 'Letter E', 'Letter I', 'Letter O'],
      correctAnswer: 'Letter A',
      explanation: 'In the ISL two-handed vowel system, the five vowels map in order across the five fingers of the non-dominant hand: Thumb = A, Index = E, Middle = I, Ring = O, Pinky = U.',
      targetLetter: 'A',
    },
    {
      question: 'How is the letter "B" signed in Indian Sign Language?',
      options: [
        'Both hands make circles with thumbs and index fingers, touching side by side',
        'One curved hand held in front of the mouth',
        'Two index fingers crossed in an X shape',
        'Both fists stacked vertically'
      ],
      correctAnswer: 'Both hands make circles with thumbs and index fingers, touching side by side',
      explanation: 'Letter B resembles binoculars or the two round loops of capital B, made by bringing twin finger loops together.',
      targetLetter: 'B',
    },
    {
      question: 'Which vowel is represented by pointing to the left MIDDLE fingertip in ISL?',
      options: ['Letter E', 'Letter I', 'Letter O', 'Letter U'],
      correctAnswer: 'Letter I',
      explanation: 'The middle finger is the 3rd vowel finger (A - E - I - O - U), representing the letter I.',
      targetLetter: 'I',
    },
    {
      question: 'How is the letter "M" signed in the two-handed ISL alphabet?',
      options: [
        'Right three fingers (index, middle, ring) placed onto left palm',
        'Right two fingers placed onto left palm',
        'Index finger bent at knuckle against upright finger',
        'Interlocking all ten fingers together'
      ],
      correctAnswer: 'Right three fingers (index, middle, ring) placed onto left palm',
      explanation: 'The three fingers on the palm represent the three vertical downstrokes of the letter M.',
      targetLetter: 'M',
    },
    {
      question: 'How do you sign the letter "X" in Indian Sign Language?',
      options: [
        'Both index fingers crossed horizontally and diagonally in an X',
        'Right hand hooks around the left pinky',
        'Curving hand into an open crescent',
        'Waving one hand side to side'
      ],
      correctAnswer: 'Both index fingers crossed horizontally and diagonally in an X',
      explanation: 'Crossing both upright index fingers directly forms the shape of the letter X.',
      targetLetter: 'X',
    },
    {
      question: 'Which letter in ISL is formed by touching the outer lower edge of the left hand with the right index finger?',
      options: ['Letter T', 'Letter L', 'Letter P', 'Letter R'],
      correctAnswer: 'Letter T',
      explanation: 'Touching the bottom edge/corner of the upright left hand forms the letter T.',
      targetLetter: 'T',
    },
    {
      question: 'What is the key difference between Indian Sign Language (ISL) fingerspelling and American Sign Language (ASL)?',
      options: [
        'ISL uses a two-handed manual alphabet, whereas ASL uses a one-handed alphabet',
        'ISL does not have fingerspelling',
        'ISL only uses numbers instead of letters',
        'ISL only uses foot gestures'
      ],
      correctAnswer: 'ISL uses a two-handed manual alphabet, whereas ASL uses a one-handed alphabet',
      explanation: 'ISL manual alphabet is predominantly two-handed, sharing historical links with British Sign Language (BSL) but adapted with Indian linguistic characteristics.',
      targetLetter: 'A',
    },
  ];

  const handleAnswer = (option: string) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(option);
    setIsAnswerSubmitted(true);

    const isCorrect = option === quizQuestions[currentQuestionIndex].correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const nextQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    if (currentQuestionIndex + 1 < quizQuestions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setQuizFinished(false);
  };

  return (
    <div className="space-y-8">
      {/* Header Deck */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">
            ISL Foundation Hub
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
            Indian Sign Language Alphabet & Numbers
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Learn the authentic two-handed ISL manual alphabet, master fingerspelling techniques, and test your knowledge with interactive quizzes.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start md:self-auto">
          <button
            onClick={() => setActiveTab('alphabet')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'alphabet'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            A–Z Alphabet
          </button>
          <button
            onClick={() => setActiveTab('numbers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'numbers'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            0–10 Numbers
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'quiz'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Practice Quiz
          </button>
        </div>
      </div>

      {/* TAB 1: ALPHABET EXPLORER */}
      {activeTab === 'alphabet' && (
        <div className="space-y-8">
          {/* Key Principle Banner: 2-Handed Vowel System */}
          <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-amber-950 dark:text-amber-200 mb-1">
                The Golden Rule of ISL Two-Handed Vowels
              </h4>
              <p className="text-xs text-amber-900/80 dark:text-amber-300/80 leading-relaxed max-w-2xl">
                Open your non-dominant flat left palm. The five fingertips from thumb to pinky correspond directly to the vowels:
                <strong className="font-semibold text-amber-950 dark:text-amber-100"> Thumb = A · Index = E · Middle = I · Ring = O · Pinky = U</strong>.
                Touch the target finger with your dominant right index finger!
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800 shrink-0">
              A · E · I · O · U
            </div>
          </div>

          {/* Master 2-Zone Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Zone: Letter Details Viewer */}
            {selectedLetter && (
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 sticky top-24">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Selected Letter
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {selectedLetter.twoHanded ? 'Two-Handed' : 'One-Handed'}
                  </span>
                </div>

                {/* SVG Visual Stage */}
                <div className="aspect-square w-full rounded-2xl bg-gradient-to-b from-amber-50/40 to-amber-100/20 dark:from-slate-800 dark:to-slate-900 border border-amber-200/40 dark:border-slate-800 p-6 flex flex-col items-center justify-center">
                  <HandSvg
                    preset={selectedLetter.svgPreset}
                    twoHanded={selectedLetter.twoHanded}
                    className="w-44 h-44"
                  />
                  <div className="mt-2 text-center">
                    <span className="text-4xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                      {selectedLetter.letter}
                    </span>
                  </div>
                </div>

                {/* Linguistic Execution Notes */}
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                      Execution Guide:
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedLetter.handshapeDescription}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                      Dominant Hand (Right):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedLetter.dominantHand}
                    </p>
                  </div>

                  {selectedLetter.twoHanded && (
                    <div>
                      <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                        Base Hand (Left):
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {selectedLetter.nonDominantHand}
                      </p>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                    <span className="font-bold text-amber-700 dark:text-amber-400 block mb-0.5">
                      Visual Mnemonic:
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 italic">
                      "{selectedLetter.mnemonic}"
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Right Zone: A-Z Interactive Selector Grid */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {alphabet.map(item => {
                  const isSelected = selectedLetter?.letter === item.letter;
                  return (
                    <button
                      key={item.letter}
                      onClick={() => setSelectedLetter(item)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-amber-300'
                      }`}
                    >
                      <div className="w-12 h-12 mb-1 pointer-events-none">
                        <HandSvg preset={item.svgPreset} twoHanded={item.twoHanded} className="w-full h-full" />
                      </div>
                      <span className="text-lg font-bold font-mono tracking-tight">{item.letter}</span>
                      <span className="text-[10px] text-slate-400 truncate max-w-full">
                        {item.letter === 'A' || item.letter === 'E' || item.letter === 'I' || item.letter === 'O' || item.letter === 'U' ? 'Vowel' : 'Consonant'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Chart Visual Poster Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Official ISL Manual Alphabet Chart
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Standard fingerspelling reference used in schools and deaf community associations across India.
                    </p>
                  </div>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 bg-slate-50">
                  <img
                    src="/src/assets/images/isl_alphabet_chart_1793960846183.jpg"
                    alt="Indian Sign Language two-handed manual alphabet chart poster"
                    className="w-full h-auto max-h-[420px] object-contain mx-auto"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NUMBERS EXPLORER */}
      {activeTab === 'numbers' && (
        <div className="space-y-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ISL number signs 0–10 are typically signed using the dominant hand with finger count expansions and taps for numbers 6–9.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {numbers.map(num => (
              <div
                key={num.number}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
                      {num.number}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">{num.handshape}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                    {num.description}
                  </p>
                </div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800">
                  Tip: {num.mnemonic}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PRACTICE QUIZ / FLASHCARDS */}
      {activeTab === 'quiz' && (
        <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-xs">
          {!quizFinished ? (
            <div className="space-y-6">
              {/* Quiz Header with Score & Streak */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Question {currentQuestionIndex + 1} of {quizQuestions.length}
                  </span>
                  {streak > 1 && (
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      {streak} streak!
                    </span>
                  )}
                </div>

                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                  Score: {score}/{quizQuestions.length}
                </div>
              </div>

              {/* Question Text */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {quizQuestions[currentQuestionIndex].question}
                </h3>
              </div>

              {/* Options List */}
              <div className="space-y-2.5">
                {quizQuestions[currentQuestionIndex].options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const isCorrect = option === quizQuestions[currentQuestionIndex].correctAnswer;
                  
                  let optionClass = 'border-slate-200 dark:border-slate-700 hover:border-amber-400';
                  if (isAnswerSubmitted) {
                    if (isCorrect) {
                      optionClass = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else if (isSelected) {
                      optionClass = 'border-red-500 bg-red-50/70 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                    }
                  } else if (isSelected) {
                    optionClass = 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 font-semibold';
                  }

                  return (
                    <button
                      key={idx}
                      disabled={isAnswerSubmitted}
                      onClick={() => handleAnswer(option)}
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-all flex items-center justify-between ${optionClass}`}
                    >
                      <span>{option}</span>
                      {isAnswerSubmitted && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {isAnswerSubmitted && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next Step */}
              {isAnswerSubmitted && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong className="font-semibold text-slate-900 dark:text-slate-100">Explanation: </strong>
                    {quizQuestions[currentQuestionIndex].explanation}
                  </p>

                  <button
                    onClick={nextQuestion}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors shadow-xs"
                  >
                    {currentQuestionIndex + 1 < quizQuestions.length ? 'Next Question →' : 'Finish Quiz'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Quiz Completed View */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                Quiz Completed!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                You scored <strong className="font-bold text-amber-600">{score}</strong> out of {quizQuestions.length}.
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                {score >= 5
                  ? 'Great job! You have a solid grasp of authentic Indian Sign Language fingerspelling.'
                  : 'Keep practicing the two-handed manual alphabet to build speed and accuracy!'}
              </div>

              <div className="pt-4">
                <button
                  onClick={restartQuiz}
                  className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
