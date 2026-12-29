import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Repeat,
  Volume2,
  VolumeX,
  Maximize2,
  Info,
  CheckCircle2,
  Users,
  Hand
} from 'lucide-react';
import { TranslationResult, TranslationToken, AlphabetSign } from '../types';
import { HandSvg } from './HandSvg';

interface SignPlayerProps {
  translation: TranslationResult;
  onSelectWord?: (token: TranslationToken) => void;
}

// Flat step representation for player (either a full sign or a fingerspell letter)
interface PlaybackStep {
  tokenIndex: number;
  word: string;
  isFingerspelling: boolean;
  letter?: string;
  alphabetSign?: AlphabetSign;
  sign?: TranslationToken['sign'];
  stepLabel: string;
  subLabel: string;
}

export const SignPlayer: React.FC<SignPlayerProps> = ({ translation, onSelectWord }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Flatten tokens into discrete animated visual steps
  const steps: PlaybackStep[] = [];
  translation.tokens.forEach((tok, tokIdx) => {
    if (tok.sign) {
      steps.push({
        tokenIndex: tokIdx,
        word: tok.cleanedWord,
        isFingerspelling: false,
        sign: tok.sign,
        stepLabel: tok.sign.gloss,
        subLabel: `Word sign (${tok.grammarRole || 'sign'})`,
      });
    } else if (tok.fingerspellLetters && tok.fingerspellLetters.length > 0) {
      tok.fingerspellLetters.forEach(alpha => {
        steps.push({
          tokenIndex: tokIdx,
          word: tok.cleanedWord,
          isFingerspelling: true,
          letter: alpha.letter,
          alphabetSign: alpha,
          stepLabel: `Fingerspell: ${alpha.letter}`,
          subLabel: `Spelling "${tok.originalWord}" (${alpha.letter})`,
        });
      });
    }
  });

  const totalSteps = steps.length;
  const currentStep = steps[currentStepIndex] || steps[0];

  // Speech pronunciation for the current word
  const speakCurrent = (text: string) => {
    if (!isAudioEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = Math.min(1.2, playbackSpeed);
    window.speechSynthesis.speak(utterance);
  };

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying || totalSteps === 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const duration = Math.round((currentStep?.isFingerspelling ? 1100 : 1600) / playbackSpeed);

    timerRef.current = setTimeout(() => {
      setCurrentStepIndex(prev => {
        if (prev + 1 < totalSteps) {
          const nextIdx = prev + 1;
          const nextStep = steps[nextIdx];
          if (nextStep && !nextStep.isFingerspelling) {
            speakCurrent(nextStep.word);
          }
          return nextIdx;
        } else {
          // Reached end of sequence
          if (isLooping) {
            if (steps[0] && !steps[0].isFingerspelling) {
              speakCurrent(steps[0].word);
            }
            return 0;
          } else {
            setIsPlaying(false);
            return prev;
          }
        }
      });
    }, duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStepIndex, playbackSpeed, isLooping, totalSteps]);

  // Reset step when translation changes
  useEffect(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [translation.id]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      // If at end, start from 0
      if (currentStepIndex >= totalSteps - 1) {
        setCurrentStepIndex(0);
      }
      setIsPlaying(true);
      if (currentStep && !currentStep.isFingerspelling) {
        speakCurrent(currentStep.word);
      }
    }
  };

  const handleNext = () => {
    if (currentStepIndex < totalSteps - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      if (steps[nextIdx] && !steps[nextIdx].isFingerspelling) {
        speakCurrent(steps[nextIdx].word);
      }
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      if (steps[prevIdx] && !steps[prevIdx].isFingerspelling) {
        speakCurrent(steps[prevIdx].word);
      }
    }
  };

  const handleRestart = () => {
    setCurrentStepIndex(0);
    if (steps[0] && !steps[0].isFingerspelling) {
      speakCurrent(steps[0].word);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  if (totalSteps === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          No sign gestures found. Enter an English sentence above to begin translation.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs ${
        isFullscreen ? 'p-6 bg-slate-950 text-white min-h-screen justify-center' : ''
      }`}
    >
      {/* Top Status Bar: Step Counter & Mode */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="tabular-nums font-semibold text-slate-900 dark:text-slate-200">
            Step {currentStepIndex + 1} of {totalSteps}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentStep?.isFingerspelling ? 'Fingerspelling' : 'ISL Sign'}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{translation.grammarMode.replace('-', ' ').toUpperCase()}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio voice toggle */}
          <button
            onClick={() => setIsAudioEnabled(!isAudioEnabled)}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              isAudioEnabled
                ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
            title={isAudioEnabled ? 'Audio pronunciation ON' : 'Audio pronunciation OFF'}
          >
            {isAudioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Fullscreen button */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Toggle fullscreen player"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 items-center">
        {/* Visual Gesture Display (Center Stage) */}
        <div className="md:col-span-7 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-sm aspect-square rounded-2xl bg-gradient-to-b from-amber-50/30 to-amber-100/20 dark:from-slate-800/80 dark:to-slate-900 border border-amber-200/50 dark:border-slate-800 p-6 flex flex-col items-center justify-center shadow-inner">
            {currentStep?.isFingerspelling && currentStep.alphabetSign ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <HandSvg
                  preset={currentStep.alphabetSign.svgPreset}
                  twoHanded={currentStep.alphabetSign.twoHanded}
                  className="w-44 h-44"
                />
                <div className="mt-2 text-center">
                  <span className="text-3xl font-extrabold text-amber-700 dark:text-amber-400 font-mono tracking-wider">
                    {currentStep.letter}
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                    {currentStep.alphabetSign.mnemonic}
                  </p>
                </div>
              </div>
            ) : currentStep?.sign ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <HandSvg
                  word={currentStep.sign.word}
                  twoHanded={currentStep.sign.twoHanded}
                  imageUrl={currentStep.sign.imageUrl}
                  className="w-56 h-56"
                />
              </div>
            ) : null}

            {/* Gesture Type Marker */}
            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/90 dark:bg-slate-900/90 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
              {currentStep?.sign?.twoHanded || currentStep?.alphabetSign?.twoHanded ? (
                <>
                  <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>2-Handed ISL</span>
                </>
              ) : (
                <>
                  <Hand className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>1-Handed ISL</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Linguistic Notes & Gesture Details (Right Deck) */}
        <div className="md:col-span-5 flex flex-col justify-center space-y-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">
              {currentStep?.subLabel}
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight mt-0.5">
              {currentStep?.stepLabel}
            </h2>
            <div className="text-sm text-slate-500 dark:text-slate-400 capitalize mt-1">
              English concept: "{currentStep?.word}"
            </div>
          </div>

          {/* Linguistic Movement Details */}
          {currentStep?.sign ? (
            <div className="space-y-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200/70 dark:border-slate-800 text-xs">
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                  Execution Description:
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentStep.sign.description}
                </p>
              </div>

              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                  Movement & Trajectory:
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentStep.sign.movement}
                </p>
              </div>

              {currentStep.sign.facialExpression && (
                <div>
                  <span className="font-semibold text-amber-700 dark:text-amber-400 block mb-0.5">
                    Facial Expression (Non-Manual Marker):
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentStep.sign.facialExpression}
                  </p>
                </div>
              )}
            </div>
          ) : currentStep?.alphabetSign ? (
            <div className="space-y-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200/70 dark:border-slate-800 text-xs">
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                  Fingerspelling Guide:
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentStep.alphabetSign.handshapeDescription}
                </p>
              </div>
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                  Dominant Right Hand:
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentStep.alphabetSign.dominantHand}
                </p>
              </div>
              {currentStep.alphabetSign.twoHanded && (
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                    Base Left Hand:
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentStep.alphabetSign.nonDominantHand}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Progress Timeline Scrubber */}
      <div className="px-6 py-2">
        <div className="relative w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-amber-500 rounded-full transition-all duration-200"
            style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
          />
        </div>

        {/* Step chips below scrubber */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 scrollbar-thin">
          {steps.map((st, idx) => (
            <button
              key={`${st.word}-${idx}`}
              onClick={() => {
                setCurrentStepIndex(idx);
                if (!st.isFingerspelling) speakCurrent(st.word);
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                idx === currentStepIndex
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {st.isFingerspelling ? st.letter : st.stepLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Control Deck (Bottom Zone) */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRestart}
            title="Restart from beginning"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            title="Previous step"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Primary Play/Pause CTA */}
          <button
            onClick={togglePlay}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-600 hover:bg-amber-500 text-white shadow-xs transition-colors"
            title={isPlaying ? 'Pause' : 'Play sequence'}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          <button
            onClick={handleNext}
            disabled={currentStepIndex === totalSteps - 1}
            title="Next step"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsLooping(!isLooping)}
            title={isLooping ? 'Auto-loop enabled' : 'Auto-loop disabled'}
            className={`p-2 rounded-lg transition-colors ${
              isLooping
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Selector (Segmented control) */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
          {[0.5, 0.75, 1.0, 1.25, 1.5].map(speed => (
            <button
              key={speed}
              onClick={() => setPlaybackSpeed(speed)}
              className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                playbackSpeed === speed
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
