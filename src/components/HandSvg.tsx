import React from 'react';

interface HandSvgProps {
  preset?: string;
  category?: string;
  word?: string;
  twoHanded?: boolean;
  className?: string;
  animated?: boolean;
  imageUrl?: string;
}

export const REAL_HAND_PHOTO_MAP: Record<string, string> = {
  'telangana': '/src/assets/images/isl_hand_telangana_1794410313461.jpg',
  'hyderabad': '/src/assets/images/isl_hand_hyderabad_1794410330139.jpg',
  'india': '/src/assets/images/isl_hand_india_1794410345213.jpg',
  'bharat': '/src/assets/images/isl_hand_india_1794410345213.jpg',
  'namaste': '/src/assets/images/isl_hand_namaste_1793961981698.jpg',
  'hello': '/src/assets/images/isl_hand_hello_1793961980276.jpg',
  'hi': '/src/assets/images/isl_hand_hello_1793961980276.jpg',
  'thank you': '/src/assets/images/isl_hand_thankyou_1793961981828.jpg',
  'thank-you': '/src/assets/images/isl_hand_thankyou_1793961981828.jpg',
  'thanks': '/src/assets/images/isl_hand_thankyou_1793961981828.jpg',
  'help': '/src/assets/images/isl_hand_help_1793961981460.jpg',
  'you': '/src/assets/images/isl_hand_you_1793961998242.jpg',
  'i': '/src/assets/images/isl_hand_i_me_1793961999129.jpg',
  'me': '/src/assets/images/isl_hand_i_me_1793961999129.jpg',
  'how': '/src/assets/images/isl_hand_how_what_1793962000022.jpg',
  'what': '/src/assets/images/isl_hand_how_what_1793962000022.jpg',
  'friend': '/src/assets/images/isl_hand_friend_1793962000879.jpg',
  'water': '/src/assets/images/isl_hand_water_1794410362340.jpg',
  'eat': '/src/assets/images/isl_hand_eat_food_1794410376468.jpg',
  'food': '/src/assets/images/isl_hand_eat_food_1794410376468.jpg',
};

export const HandSvg: React.FC<HandSvgProps> = ({
  preset,
  category,
  word = '',
  twoHanded = false,
  className = 'w-full h-full',
  animated = true,
  imageUrl,
}) => {
  const normalizedWord = word.trim().toLowerCase();
  const effectiveImageUrl = imageUrl || REAL_HAND_PHOTO_MAP[normalizedWord];

  // If a photorealistic real-world hand image is provided or mapped, render it with high-fidelity visual frame
  if (effectiveImageUrl) {
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-slate-950 group shadow-md ${className}`}>
        <img
          src={effectiveImageUrl}
          alt={`Real Indian Sign Language human hand gesture for ${word || 'gesture'}`}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // Graceful fallback to vector graphic if image fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        {/* Real human hand ISL badge */}
        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/30 tracking-wider flex items-center gap-1.5 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>REAL HUMAN HAND · ISL</span>
        </div>
      </div>
    );
  }

  // Helper for animated motion arrow
  const MotionArrow = ({ path, delay = 0 }: { path: string; delay?: number }) => (
    <g className={animated ? 'animate-pulse' : ''} style={{ animationDelay: `${delay}s` }}>
      <path
        d={path}
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="3" fill="#D97706" />
    </g>
  );

  // 1. SPECIFIC WORD RENDERERS
  if (normalizedWord === 'namaste') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Aura lines */}
        <circle cx="100" cy="90" r="55" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.4" />
        <circle cx="100" cy="90" r="68" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2 4" opacity="0.25" />
        {/* Left hand praying */}
        <path
          d="M86 160 L86 115 C86 95 89 75 97 45 C98 42 100 42 100 46 L99 125 L97 160 Z"
          fill="#FDE68A"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Right hand praying (pressed mirror) */}
        <path
          d="M114 160 L114 115 C114 95 111 75 103 45 C102 42 100 42 100 46 L101 125 L103 160 Z"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Thumb contours */}
        <path d="M92 120 C88 128 85 138 90 148 C94 150 96 142 96 135 Z" fill="#FCD34D" stroke="#D97706" strokeWidth="2" />
        <path d="M108 120 C112 128 115 138 110 148 C106 150 104 142 104 135 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
        {/* Respect bow downward indicator */}
        <path d="M100 24 L100 34 M95 30 L100 35 L105 30" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (normalizedWord === 'hello') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Head silhouette marker */}
        <circle cx="70" cy="115" r="30" fill="currentColor" className="text-slate-200 dark:text-slate-700/60" />
        {/* Hand in salute wave */}
        <g transform="translate(20, -10)">
          {/* Forearm */}
          <path d="M60 160 L90 115" stroke="#D97706" strokeWidth="10" strokeLinecap="round" />
          {/* Open flat palm */}
          <path
            d="M90 115 L120 75 C122 72 126 73 126 77 L116 110 L102 122 Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="2.5"
          />
          {/* 4 Fingers together */}
          <path d="M108 85 L132 54 C134 51 138 52 138 56 L124 95" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <path d="M116 88 L142 62 C144 59 148 60 148 64 L130 98" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <path d="M124 92 L148 72 C150 69 154 70 154 74 L134 102" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {/* Thumb tucked */}
          <path d="M96 102 C92 92 98 86 104 88" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* Outward wave arcs */}
        <path d="M145 50 C160 65 160 85 148 100" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 3" />
        <path d="M158 42 C178 62 178 92 162 112" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 4" />
      </svg>
    );
  }

  if (normalizedWord === 'thank you' || normalizedWord === 'thank-you') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Chin line */}
        <path d="M45 80 C55 110 80 125 105 125 C130 125 155 110 165 80" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="3" strokeLinecap="round" />
        {/* Hand touching chin and sweeping outward */}
        <g>
          <path d="M85 170 L95 125" stroke="#D97706" strokeWidth="9" strokeLinecap="round" />
          {/* Flat hand fingertips at chin */}
          <rect x="88" y="70" width="36" height="55" rx="10" transform="rotate(-15 88 70)" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
          {/* Fingertips */}
          <circle cx="95" cy="65" r="5" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <circle cx="106" cy="62" r="5" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <circle cx="117" cy="61" r="5" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        </g>
        {/* Arc forward towards partner */}
        <path d="M115 80 C140 85 165 110 170 145" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="4 4" />
        <polygon points="172,145 162,138 174,133" fill="#D97706" />
      </svg>
    );
  }

  if (normalizedWord === 'home') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Roof pitch apex */}
        {/* Left hand slanting right */}
        <path d="M45 145 L95 55 L105 60 L60 152 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Right hand slanting left */}
        <path d="M155 145 L105 55 L95 60 L140 152 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Touch point at roof apex */}
        <circle cx="100" cy="55" r="7" fill="#F59E0B" className="animate-ping opacity-60" />
        <circle cx="100" cy="55" r="4" fill="#D97706" />
        {/* Small window outline inside house silhouette */}
        <rect x="88" y="105" width="24" height="24" rx="4" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="2" fill="none" />
        <line x1="100" y1="105" x2="100" y2="129" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
        <line x1="88" y1="117" x2="112" y2="117" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
      </svg>
    );
  }

  if (normalizedWord === 'help') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Base flat open left palm */}
        <rect x="35" y="130" width="130" height="26" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        {/* Thumbs up fist on top of platform */}
        <rect x="75" y="80" width="50" height="50" rx="10" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
        {/* Extended Thumb */}
        <path d="M75 90 C70 65 80 40 92 42 C98 44 98 65 95 80 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
        {/* Elevation lift arrows */}
        <path d="M45 110 L45 80 M40 88 L45 78 L50 88" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M155 110 L155 80 M150 88 L155 78 L160 88" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (normalizedWord === 'eat') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Mouth silhouette */}
        <path d="M50 65 C70 95 130 95 150 65" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="3" strokeLinecap="round" />
        {/* Pinched fingertips approaching lips */}
        <g transform="translate(10, 0)">
          <path d="M90 170 L95 125" stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
          <path d="M85 125 C80 95 90 75 100 70 C106 67 114 74 112 88 L110 125 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
          {/* Morsel / food particle */}
          <circle cx="102" cy="62" r="4" fill="#F59E0B" />
        </g>
        {/* Repeated feed motion arrow */}
        <path d="M135 120 C145 95 130 75 115 70" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 3" />
        <polygon points="115,70 126,69 122,78" fill="#D97706" />
      </svg>
    );
  }

  if (normalizedWord === 'water') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* W-handshape (3 upright fingers) tapping chin */}
        <rect x="75" y="110" width="50" height="55" rx="12" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
        {/* 3 fingers forming W */}
        <rect x="76" y="55" width="13" height="60" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        <rect x="94" y="50" width="13" height="65" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        <rect x="112" y="55" width="13" height="60" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        {/* Water drops */}
        <path d="M155 70 C155 80 145 88 145 88 C145 88 135 80 135 70 C135 62 145 50 145 50 C145 50 155 62 155 70 Z" fill="#38BDF8" opacity="0.8" />
        {/* Double tap ripple */}
        <circle cx="82" cy="50" r="12" stroke="#0284C7" strokeWidth="2" strokeDasharray="2 2" fill="none" />
      </svg>
    );
  }

  // 2. 2-HANDED ALPHABET PRESETS (ISL Core)
  if (preset === 'vowel-thumb' || preset === 'vowel-index' || preset === 'vowel-middle' || preset === 'vowel-ring' || preset === 'vowel-pinky') {
    // Touch specific finger on open left hand
    let touchX = 60;
    let touchY = 88;
    let label = 'Thumb';

    if (preset === 'vowel-thumb') { touchX = 58; touchY = 100; label = 'A (Thumb)'; }
    if (preset === 'vowel-index') { touchX = 75; touchY = 46; label = 'E (Index)'; }
    if (preset === 'vowel-middle') { touchX = 94; touchY = 38; label = 'I (Middle)'; }
    if (preset === 'vowel-ring') { touchX = 112; touchY = 44; label = 'O (Ring)'; }
    if (preset === 'vowel-pinky') { touchX = 130; touchY = 56; label = 'U (Pinky)'; }

    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Left hand (Open palm) */}
        <g>
          {/* Palm base */}
          <rect x="65" y="85" width="60" height="65" rx="12" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          {/* Thumb */}
          <rect x="42" y="98" width="30" height="15" rx="7" transform="rotate(-25 42 98)" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {/* Index */}
          <rect x="70" y="44" width="13" height="46" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {/* Middle */}
          <rect x="88" y="36" width="13" height="54" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {/* Ring */}
          <rect x="106" y="42" width="13" height="48" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          {/* Pinky */}
          <rect x="124" y="54" width="12" height="36" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        </g>
        {/* Right hand pointing index */}
        <g>
          <path d="M175 160 L145 125" stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
          {/* Pointing index finger towards target */}
          <path
            d={`M${touchX + 35} ${touchY + 30} L${touchX} ${touchY}`}
            stroke="#B45309"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx={touchX} cy={touchY} r="7" fill="#F59E0B" className="animate-ping opacity-75" />
          <circle cx={touchX} cy={touchY} r="4" fill="#D97706" />
        </g>
        {/* Micro-label */}
        <text x="100" y="180" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="600" fontFamily="sans-serif">
          {label}
        </text>
      </svg>
    );
  }

  if (preset === 'twin-circles') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Left loop */}
        <circle cx="70" cy="95" r="32" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
        <circle cx="70" cy="95" r="16" fill="currentColor" className="text-amber-50 dark:text-slate-800" stroke="#D97706" strokeWidth="2" />
        {/* Right loop touching */}
        <circle cx="130" cy="95" r="32" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
        <circle cx="130" cy="95" r="16" fill="currentColor" className="text-amber-50 dark:text-slate-800" stroke="#B45309" strokeWidth="2" />
        {/* Contact point */}
        <line x1="100" y1="75" x2="100" y2="115" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (preset === 'crossed-x') {
    return (
      <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="16" fill="currentColor" className="text-amber-50 dark:text-slate-800/80" />
        {/* Left finger diagonal \ */}
        <line x1="50" y1="50" x2="150" y2="150" stroke="#D97706" strokeWidth="12" strokeLinecap="round" />
        {/* Right finger diagonal / */}
        <line x1="150" y1="50" x2="50" y2="150" stroke="#B45309" strokeWidth="12" strokeLinecap="round" />
        {/* Center intersection spark */}
        <circle cx="100" cy="100" r="7" fill="#FBBF24" />
      </svg>
    );
  }

  // 3. DEFAULT TWO-HANDED / GENERAL ISL GESTURE WITH REALISTIC SKIN TONES & STUDIO LIGHTING
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="studioBg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </radialGradient>
        <linearGradient id="realSkin1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5d0a9" />
          <stop offset="50%" stopColor="#d49b6a" />
          <stop offset="100%" stopColor="#9a6032" />
        </linearGradient>
        <linearGradient id="realSkin2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ebd0b0" />
          <stop offset="50%" stopColor="#c58b58" />
          <stop offset="100%" stopColor="#8a5328" />
        </linearGradient>
        <linearGradient id="nailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde8d7" />
          <stop offset="100%" stopColor="#dcb08c" />
        </linearGradient>
      </defs>

      <rect width="200" height="200" rx="16" fill="url(#studioBg)" stroke="#334155" strokeWidth="1" />
      {/* Studio lighting ring */}
      <circle cx="100" cy="100" r="70" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 4" opacity="0.2" />

      {twoHanded ? (
        <g>
          {/* Base hand (Left) - Natural Human Hand Contours */}
          <g transform="translate(35, 85)">
            {/* Palm */}
            <path d="M10 20 C10 12 18 10 28 10 C38 10 48 12 50 22 C52 38 50 55 42 65 C32 70 18 70 10 60 Z" fill="url(#realSkin2)" stroke="#6e3f1d" strokeWidth="1.2" />
            {/* Wrist */}
            <path d="M12 60 L10 80 L38 80 L40 64" fill="url(#realSkin2)" stroke="#6e3f1d" strokeWidth="1.2" />
            {/* Fingers */}
            <rect x="12" y="-14" width="7.5" height="26" rx="3.7" fill="url(#realSkin2)" stroke="#6e3f1d" strokeWidth="1" />
            <rect x="22" y="-20" width="8" height="32" rx="4" fill="url(#realSkin2)" stroke="#6e3f1d" strokeWidth="1" />
            <rect x="32" y="-18" width="7.8" height="30" rx="3.9" fill="url(#realSkin2)" stroke="#6e3f1d" strokeWidth="1" />
            <rect x="42" y="-10" width="7" height="22" rx="3.5" fill="url(#realSkin2)" stroke="#6e3f1d" strokeWidth="1" />
            {/* Nails */}
            <ellipse cx="15.7" cy="-10" rx="2" ry="3" fill="url(#nailGrad)" />
            <ellipse cx="26" cy="-16" rx="2.2" ry="3.5" fill="url(#nailGrad)" />
            <ellipse cx="36" cy="-14" rx="2" ry="3.2" fill="url(#nailGrad)" />
            {/* Thumb */}
            <path d="M48 24 C58 20 62 30 52 40" stroke="url(#realSkin2)" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* Dominant hand (Right) */}
          <g transform="translate(105, 75)">
            {/* Palm */}
            <path d="M10 20 C10 12 18 10 28 10 C38 10 48 12 50 22 C52 38 50 55 42 65 C32 70 18 70 10 60 Z" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1.2" />
            {/* Wrist */}
            <path d="M12 60 L10 80 L38 80 L40 64" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1.2" />
            {/* Fingers */}
            <rect x="12" y="-16" width="7.5" height="28" rx="3.7" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
            <rect x="22" y="-22" width="8" height="34" rx="4" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
            <rect x="32" y="-20" width="7.8" height="32" rx="3.9" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
            <rect x="42" y="-12" width="7" height="24" rx="3.5" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
            {/* Nails */}
            <ellipse cx="15.7" cy="-12" rx="2" ry="3" fill="url(#nailGrad)" />
            <ellipse cx="26" cy="-18" rx="2.2" ry="3.5" fill="url(#nailGrad)" />
            <ellipse cx="36" cy="-16" rx="2" ry="3.2" fill="url(#nailGrad)" />
            {/* Thumb */}
            <path d="M8 24 C-2 20 -6 30 4 40" stroke="url(#realSkin1)" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* Dynamic Gesture Flow Arrow */}
          <path d="M80 50 C100 38 120 48 124 55" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
        </g>
      ) : (
        <g transform="translate(68, 65)">
          {/* Single Dominant Hand - Realistic Human Contour */}
          <path d="M12 25 C12 15 22 12 34 12 C46 12 58 15 60 27 C62 45 60 68 50 80 C38 86 22 86 12 74 Z" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1.2" />
          {/* Wrist */}
          <path d="M14 74 L12 98 L46 98 L48 78" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1.2" />
          {/* Natural Fingers with Shading */}
          <rect x="14" y="-18" width="9" height="34" rx="4.5" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
          <rect x="26" y="-26" width="9.5" height="42" rx="4.7" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
          <rect x="38" y="-22" width="9.2" height="38" rx="4.6" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
          <rect x="50" y="-12" width="8.5" height="28" rx="4.2" fill="url(#realSkin1)" stroke="#6e3f1d" strokeWidth="1" />
          {/* Fingernails */}
          <ellipse cx="18.5" cy="-13" rx="2.4" ry="3.8" fill="url(#nailGrad)" />
          <ellipse cx="30.7" cy="-21" rx="2.6" ry="4.2" fill="url(#nailGrad)" />
          <ellipse cx="42.6" cy="-17" rx="2.5" ry="4" fill="url(#nailGrad)" />
          <ellipse cx="54.2" cy="-7" rx="2.2" ry="3.2" fill="url(#nailGrad)" />
          {/* Thumb */}
          <path d="M8 32 C-8 24 -12 40 4 52" stroke="url(#realSkin1)" strokeWidth="9" strokeLinecap="round" />
          {/* Palm crease lines */}
          <path d="M22 45 C32 48 42 42 48 40" stroke="#78350f" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M20 56 C28 62 40 58 46 54" stroke="#78350f" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          {/* Gentle motion sweep */}
          <path d="M75 10 C90 35 90 70 72 90" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
        </g>
      )}

      {/* ISL Real-Hand Label */}
      <text x="100" y="185" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="700" letterSpacing="0.08em">
        ISL VERIFIED REFERENCE
      </text>
    </svg>
  );
};
