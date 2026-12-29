import React from 'react';
import { Hand, Heart, ExternalLink } from 'lucide-react';

export const Footer: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-center w-7 h-7 rounded-md bg-amber-500 text-slate-950 font-bold">
                <Hand className="w-4 h-4" />
              </div>
              <span>GestureX</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
              GestureX bridges communication between Indian Sign Language (ISL) users and English speakers.
              Designed with authentic two-handed manual fingerspelling, SOV grammatical restructuring,
              and interactive gesture simulations.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 pt-1">
              <span>Verified against ISL Educational Standards</span>
              <span aria-hidden="true">·</span>
              <span>ISLRTC Aligned</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button onClick={() => onNavigate('translate')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  English to ISL Translator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('learn')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Two-Handed Alphabet (A–Z)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dictionary')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Curated Sign Library
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('history')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Translation History
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wider mb-3">
              ISL Grammar Highlights
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>SOV Sentence Structure (Subject-Object-Verb)</li>
              <li>Temporal Topicalization (Time-First)</li>
              <li>WH-Interrogative Final Positioning</li>
              <li>Omission of Copulas & Redundant Articles</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} GestureX. Built for accessible, barrier-free communication.</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Advancing Deaf & Hard of Hearing inclusion</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
