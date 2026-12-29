import React from 'react';
import { Volume2, Hand, Users, Sparkles } from 'lucide-react';
import { SignItem } from '../types';
import { HandSvg } from './HandSvg';

interface SignCardProps {
  sign: SignItem;
  onSelect?: (sign: SignItem) => void;
  compact?: boolean;
}

export const SignCard: React.FC<SignCardProps> = ({ sign, onSelect, compact = false }) => {
  const speakWord = (e: React.MouseEvent) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(sign.word);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (compact) {
    return (
      <div
        onClick={() => onSelect?.(sign)}
        className="group relative flex flex-col p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-400 dark:hover:border-amber-500 transition-colors cursor-pointer"
      >
        <div className="aspect-square w-full rounded-lg overflow-hidden mb-2 bg-amber-50/50 dark:bg-slate-800">
          <HandSvg word={sign.word} twoHanded={sign.twoHanded} imageUrl={sign.imageUrl} className="w-full h-full" />
        </div>
        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-slate-900 dark:text-slate-100 uppercase tracking-tight">
            {sign.gloss}
          </span>
          <button
            onClick={speakWord}
            aria-label={`Pronounce ${sign.word}`}
            className="p-1 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">
          {sign.word}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelect?.(sign)}
      className="group relative flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-amber-400 dark:hover:border-amber-500/80 transition-colors cursor-pointer"
    >
      {/* Top Media / SVG Canvas */}
      <div className="aspect-4/3 w-full rounded-xl overflow-hidden mb-4 bg-amber-50/40 dark:bg-slate-800/60 relative">
        <HandSvg word={sign.word} twoHanded={sign.twoHanded} imageUrl={sign.imageUrl} className="w-full h-full" />
        
        {/* Two-handed manual indicator */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 text-xs font-medium border border-slate-200/60 dark:border-slate-700/60 shadow-xs">
          {sign.twoHanded ? (
            <>
              <Users className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>Two-handed</span>
            </>
          ) : (
            <>
              <Hand className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              <span>One-handed</span>
            </>
          )}
        </div>
      </div>

      {/* Header Info */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
            <span>{sign.gloss}</span>
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            <span className="capitalize">{sign.word}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{sign.category}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{sign.difficulty}</span>
          </div>
        </div>

        <button
          onClick={speakWord}
          title="Pronounce English word"
          className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800 dark:hover:text-amber-400 transition-colors shrink-0"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* Description & Movement Instructions */}
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3 line-clamp-2">
        {sign.description}
      </p>

      {/* Handshape & Movement notes */}
      <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-baseline gap-1.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">Handshape:</span>
          <span className="truncate">{sign.handshape}</span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">Movement:</span>
          <span className="truncate">{sign.movement}</span>
        </div>
      </div>
    </div>
  );
};
