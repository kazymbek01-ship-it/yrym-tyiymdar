import React from "react";

export function KazakhOrnamentDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 my-2 ${className}`}
      aria-hidden="true"
    >
      <div className="h-px flex-1 bg-stone-300/80" />
      <svg
        width="120"
        height="24"
        viewBox="0 0 120 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#9A5B13] shrink-0"
      >
        {/* Central Qoshqar-muiz diamond ornament */}
        <path
          d="M60 2L68 12L60 22L52 12L60 2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="60" cy="12" r="2.2" fill="currentColor" />
        {/* Left horn spiral */}
        <path
          d="M52 12H36C31 12 28 8 30 5C32 2 37 4 36 8M44 12C41 12 39 16 41 19C43 21 47 19 46 16"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Right horn spiral */}
        <path
          d="M68 12H84C89 12 92 8 90 5C88 2 83 4 84 8M76 12C79 12 81 16 79 19C77 21 73 19 74 16"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M4 12H24M96 12H116" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      </svg>
      <div className="h-px flex-1 bg-stone-300/80" />
    </div>
  );
}

export function KazakhEldersOrnamentCard() {
  return (
    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#1D4E6E] text-[#FBF9F5] border border-[#143850] flex flex-col items-center justify-center p-6 text-center">
      {/* Symmetrical Kazakh Oyu-Ornek & Shanyrak Medallion */}
      <svg
        viewBox="0 0 400 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto max-w-[340px]"
        aria-hidden="true"
      >
        <rect
          x="12"
          y="12"
          width="376"
          height="236"
          rx="12"
          stroke="#D6B37C"
          strokeWidth="1.5"
          strokeOpacity="0.5"
        />
        <rect
          x="22"
          y="22"
          width="356"
          height="216"
          rx="8"
          stroke="#D6B37C"
          strokeWidth="1"
          strokeDasharray="6 6"
          strokeOpacity="0.35"
        />
        {/* Outer diamond frame */}
        <path
          d="M200 32L298 130L200 228L102 130L200 32Z"
          stroke="#D6B37C"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        {/* Shanyrak motif in center */}
        <circle cx="200" cy="130" r="56" stroke="#E7C896" strokeWidth="2.5" />
        <circle cx="200" cy="130" r="40" stroke="#E7C896" strokeWidth="1.2" strokeOpacity="0.7" />
        <path
          d="M154 102C184 118 216 142 246 158M154 158C184 142 216 118 246 102M174 82C192 114 208 146 226 178M226 82C208 114 192 146 174 178"
          stroke="#E7C896"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Symmetrical Qoshqar-muiz wings on left & right */}
        <path
          d="M126 130H78C64 130 56 116 64 104C70 94 86 98 84 112M106 130C96 130 88 144 96 156C102 166 118 160 116 148"
          stroke="#E7C896"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M274 130H322C336 130 344 116 336 104C330 94 314 98 316 112M294 130C304 130 312 144 304 156C298 166 282 160 284 148"
          stroke="#E7C896"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Corner accents */}
        <path d="M36 52C36 40 48 34 56 42C62 48 54 58 46 52" stroke="#D6B37C" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M364 52C364 40 352 34 344 42C338 48 346 58 354 52" stroke="#D6B37C" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M36 208C36 220 48 226 56 218C62 212 54 202 46 208" stroke="#D6B37C" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M364 208C364 220 352 226 344 218C338 212 346 202 354 208" stroke="#D6B37C" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <p className="font-serif text-lg text-[#F5E6CC] mt-2">
        «Үлкенге — құрмет, кішіге — ізет»
      </p>
      <p className="text-xs text-[#D8E2E8] mt-1">
        Шаңырақ пен ұрпақ сабақтастығының белгісі
      </p>
    </div>
  );
}

export function ShanyrakLogo({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="15" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
      <path
        d="M8.5 11.5C14.5 15 21.5 21 27.5 24.5M8.5 24.5C14.5 21 21.5 15 27.5 11.5M13 6.5C16 13.5 20 22.5 23 29.5M23 6.5C20 13.5 16 22.5 13 29.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
