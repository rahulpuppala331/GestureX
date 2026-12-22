import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  ArrowRight,
  Sparkles,
  Volume2,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  HelpCircle,
  Lightbulb,
  Hand,
  AlertCircle,
  X
} from 'lucide-react';
import { TranslationResult, TranslationToken, SignItem } from '../types';
import { apiService } from '../services/api';
import { SignPlayer } from '../components/SignPlayer';
import { SignCard } from '../components/SignCard';
import { HandSvg } from '../components/HandSvg';
import { useAuth } from '../context/AuthContext';

interface TranslatePageProps {
  onSelectSignDetail: (sign: SignItem) => void;
  initialQuery?: string;
}

export const TranslatePage: React.FC<TranslatePageProps> = ({ onSelectSignDetail, initialQuery = '' }) => {
  const { user } = useAuth();
  const [inputText, setInputText] = useState(initialQuery || 'Hello, how are you?');
  const [grammarMode, setGrammarMode] = useState<'isl-sov' | 'word-by-word'>('isl-sov');
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [speechStatusMessage, setSpeechStatusMessage] = useState<string | null>(null);
  const [speechErrorMessage, setSpeechErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const [autoGenerateWithGemini, setAutoGenerateWithGemini] = useState<boolean>(false);
  const [generatingTokenWord, setGeneratingTokenWord] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Quick preset sentences
  const samplePrompts = [
    'Telangana is my state in India',
    'Namaste, welcome to Hyderabad',
    'Hello, how are you?',
    'What is your name?',
    'I want to learn Indian Sign Language',
    'Please give me water and food',
    'Thank you my friend',
  ];

  // Check speech recognition support
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
    }
  }, []);

  // Initial translation on mount
  useEffect(() => {
    handleTranslate(inputText, grammarMode, autoGenerateWithGemini);
  }, []);

  const handleTranslate = async (
    textToTranslate: string,
    mode: 'isl-sov' | 'word-by-word',
    withGemini: boolean = autoGenerateWithGemini
  ) => {
    if (!textToTranslate.trim()) return;
    setIsTranslating(true);
    try {
      const res = await apiService.translate(textToTranslate, mode, user?.id, withGemini);
      setTranslation(res);
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSynthesizeTokenSign = async (word: string) => {
    setGeneratingTokenWord(word);
    try {
      await apiService.generateSignWithAI(word, inputText);
      // Refresh current translation with newly synthesized sign
      await handleTranslate(inputText, grammarMode, false);
    } catch (err: any) {
      alert(`Could not synthesize sign with Gemini: ${err.message}`);
    } finally {
      setGeneratingTokenWord(null);
    }
  };

  const handleVoiceInput = async () => {
    setSpeechErrorMessage(null);

    // If currently listening, stop it cleanly
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // Ignore stop error
      }
      setIsListening(false);
      setSpeechStatusMessage(null);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechErrorMessage(
        'Speech recognition uses the browser Web Speech API (supported natively in Chrome, Edge, and Chromium browsers). You can type your sentence directly or click a preset sentence.'
      );
      return;
    }

    try {
      // Prompt for microphone permission via getUserMedia if available
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          // Stop track right away once permission is confirmed
          stream.getTracks().forEach(track => track.stop());
        } catch (mediaErr: any) {
          if (mediaErr.name === 'NotAllowedError' || mediaErr.name === 'PermissionDeniedError') {
            setSpeechErrorMessage(
              'Microphone permission was blocked. Please click the camera/lock icon in your browser address bar and set Microphone to "Allow".'
            );
            return;
          }
        }
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Indian English pronunciation model

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechStatusMessage('Listening... Speak clearly in English (e.g. "Telangana", "Hello", "Thank you")');
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        let isFinal = false;
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            isFinal = true;
          }
        }

        if (transcript.trim()) {
          setInputText(transcript);
        }

        if (isFinal) {
          setIsListening(false);
          setSpeechStatusMessage(null);
          handleTranslate(transcript, grammarMode);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        setSpeechStatusMessage(null);
        console.warn('Speech recognition event error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechErrorMessage(
            'Microphone access was denied. Please allow microphone permissions in your browser address bar to use voice input.'
          );
        } else if (event.error === 'no-speech') {
          setSpeechErrorMessage('No speech detected. Please speak closer to your microphone and try again.');
        } else if (event.error === 'audio-capture') {
          setSpeechErrorMessage('No microphone device was detected or your microphone is muted.');
        } else if (event.error === 'network') {
          setSpeechErrorMessage('Speech network service unavailable. You can type your sentence directly.');
        } else {
          setSpeechErrorMessage(`Voice recognition note: ${event.error}. Please try speaking again.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setSpeechStatusMessage(null);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e: any) {
      console.error('Speech recognition failed to start:', e);
      setIsListening(false);
      setSpeechStatusMessage(null);
      setSpeechErrorMessage(`Could not start microphone: ${e.message || 'Unknown error'}`);
    }
  };

  const copyGloss = () => {
    if (!translation) return;
    navigator.clipboard.writeText(translation.islGloss);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-12 border border-slate-800">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-3 tracking-wide">
            <span>INDIAN SIGN LANGUAGE (ISL) TRANSLATION ENGINE</span>
            <span aria-hidden="true">·</span>
            <span>ACCESSIBILITY FIRST</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Convert English Speech & Text into Natural ISL Gestures
          </h1>
          <p className="mt-4 text-sm md:text-base text-slate-300 leading-relaxed max-w-xl">
            Type or speak in English to generate authentic Indian Sign Language visual gestures with natural SOV grammar,
            two-handed manual fingerspelling, and non-manual facial markers.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6 pt-2">
            <button
              onClick={() => {
                setInputText('Hello, how are you?');
                handleTranslate('Hello, how are you?', grammarMode);
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-xs"
            >
              Try "Hello, how are you?"
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Includes 2-Handed Fingerspelling Fallback</span>
            </div>
          </div>
        </div>

        {/* Decorative Hero Backdrop */}
        <div className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 md:opacity-35 pointer-events-none overflow-hidden">
          <img
            src="/src/assets/images/isl_hero_hands_1793960846554.jpg"
            alt="Indian Sign Language hands demonstrating gestures"
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/60 to-transparent" />
        </div>
      </section>

      {/* Main Translation Workbench */}
      <section className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          {/* Top Options Strip: Grammar Mode Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Grammar Syntax:
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  onClick={() => {
                    setGrammarMode('isl-sov');
                    handleTranslate(inputText, 'isl-sov');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    grammarMode === 'isl-sov'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  ISL Natural (SOV)
                </button>
                <button
                  onClick={() => {
                    setGrammarMode('word-by-word');
                    handleTranslate(inputText, 'word-by-word');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    grammarMode === 'word-by-word'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Direct Word-by-Word
                </button>
              </div>

              {/* Gemini AI Auto-Generation Toggle */}
              <button
                type="button"
                onClick={() => {
                  const newVal = !autoGenerateWithGemini;
                  setAutoGenerateWithGemini(newVal);
                  handleTranslate(inputText, grammarMode, newVal);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  autoGenerateWithGemini
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                }`}
                title="When enabled, missing signs are automatically generated by Gemini API"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Gemini AI Auto-Generate: {autoGenerateWithGemini ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>ISL uses Subject-Object-Verb & omits copulas (is/are/am)</span>
            </div>
          </div>

          {/* Text & Voice Input Area */}
          <div className="relative">
            <textarea
              rows={3}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleTranslate(inputText, grammarMode);
                }
              }}
              placeholder="Enter an English sentence, phrase, or name (e.g. 'Hello, where is the hospital?')..."
              className="w-full p-4 pr-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            {/* In-Text Action Buttons */}
            <div className="absolute right-3 bottom-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleVoiceInput}
                title={isListening ? 'Stop recording voice' : 'Speak via microphone (Speech to Sign)'}
                className={`p-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse shadow-md ring-2 ring-red-400'
                    : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-600 border border-slate-200 dark:border-slate-600 hover:border-amber-400'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4 text-white" />
                    <span className="text-[11px] font-bold tracking-wider hidden sm:inline">LISTENING</span>
                  </>
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTranslate(inputText, grammarMode)}
                disabled={isTranslating || !inputText.trim()}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
              >
                {isTranslating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <span>Translate</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live Voice Status Indicator */}
          {isListening && (
            <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center justify-between text-xs text-red-700 dark:text-red-300">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
                </span>
                <span className="font-semibold">{speechStatusMessage || 'Listening... Speak now in English'}</span>
              </div>
              <button
                type="button"
                onClick={handleVoiceInput}
                className="px-3 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-xs"
              >
                Done Speaking
              </button>
            </div>
          )}

          {/* Speech Error Banner */}
          {speechErrorMessage && (
            <div className="mt-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-900/80 flex items-start justify-between text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{speechErrorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setSpeechErrorMessage(null)}
                className="p-1 rounded text-amber-700 dark:text-amber-400 hover:bg-amber-200/50 ml-2"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Quick Preset Prompt Chips */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            <span className="text-xs text-slate-400 shrink-0 mr-1">Try examples:</span>
            {samplePrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputText(prompt);
                  handleTranslate(prompt, grammarMode);
                }}
                className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Translation Output Stage */}
        {translation && (
          <div className="space-y-6 animate-in fade-in">
            {/* ISL Gloss Banner with Grammar Insights */}
            <div className="rounded-2xl border border-amber-200 dark:border-amber-950/60 bg-amber-50/60 dark:bg-amber-950/20 p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    ISL Linguistic Gloss Representation
                  </span>
                  <div className="text-2xl font-extrabold text-amber-950 dark:text-amber-200 tracking-wide font-mono mt-0.5">
                    {translation.islGloss}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={copyGloss}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800/80 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-amber-100/50 transition-colors shadow-xs"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Gloss'}</span>
                  </button>
                </div>
              </div>

              {/* Grammar Notes / Rules Applied */}
              {translation.grammarNotes.length > 0 && (
                <div className="pt-3 border-t border-amber-200/60 dark:border-amber-900/40 space-y-1">
                  {translation.grammarNotes.map((note, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-amber-900 dark:text-amber-300/90">
                      <span className="font-bold text-amber-600 dark:text-amber-400">·</span>
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Sequential Sign Player */}
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
                  <span>Sign Gesture Playback</span>
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    ({translation.totalSigns} visual components)
                  </span>
                </h3>
              </div>
              <SignPlayer translation={translation} />
            </div>

            {/* Tokenized Word & Fingerspelling Breakdown Grid */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider px-1">
                Sentence Lexical Breakdown
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {translation.tokens.map((token, idx) => (
                  <div
                    key={`${token.cleanedWord}-${idx}`}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                        <span>#{idx + 1}</span>
                        <span className="capitalize text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          {token.isFingerspelling ? 'Fingerspell' : token.grammarRole || 'sign'}
                        </span>
                      </div>

                      {/* Visual Hand Media Thumbnail */}
                      {token.sign ? (
                        <div className="w-full aspect-square rounded-lg overflow-hidden my-2 bg-amber-50/40 dark:bg-slate-800">
                          <HandSvg
                            word={token.sign.word}
                            twoHanded={token.sign.twoHanded}
                            imageUrl={token.sign.imageUrl}
                            className="w-full h-full"
                          />
                        </div>
                      ) : token.fingerspellLetters && token.fingerspellLetters.length > 0 ? (
                        <div className="flex items-center gap-1 my-2 overflow-x-auto py-1 scrollbar-thin">
                          {token.fingerspellLetters.slice(0, 4).map((alpha, lIdx) => (
                            <div key={lIdx} className="w-9 h-9 rounded-md bg-amber-50 dark:bg-slate-800 p-0.5 shrink-0 border border-amber-200/50 dark:border-slate-700 flex flex-col items-center justify-center">
                              <span className="text-[10px] font-bold font-mono text-amber-800 dark:text-amber-300">
                                {alpha.letter}
                              </span>
                            </div>
                          ))}
                          {token.fingerspellLetters.length > 4 && (
                            <span className="text-[10px] text-slate-400 font-bold shrink-0">
                              +{token.fingerspellLetters.length - 4}
                            </span>
                          )}
                        </div>
                      ) : null}

                      <div className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                        {token.sign ? token.sign.gloss : token.cleanedWord.toUpperCase()}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        "{token.originalWord}"
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                      {token.sign ? (
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => onSelectSignDetail(token.sign!)}
                            className="text-amber-600 dark:text-amber-400 hover:underline font-semibold"
                          >
                            View Details →
                          </button>
                          {token.sign.isAiGenerated && (
                            <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-800">
                              AI SIGN
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <span className="block text-[11px] text-slate-400">Fingerspelled</span>
                          <button
                            type="button"
                            disabled={generatingTokenWord === token.cleanedWord}
                            onClick={() => handleSynthesizeTokenSign(token.cleanedWord)}
                            className="w-full py-1.5 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                          >
                            {generatingTokenWord === token.cleanedWord ? (
                              <>
                                <RefreshCw className="w-3 h-3 animate-spin" />
                                <span>Generating...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3 h-3" />
                                <span>Generate Sign with Gemini</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
