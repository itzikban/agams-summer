function WaveBadge() {
  return (
    <div
      className="animate-float mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-[28px] shadow-lg"
      style={{
        background: 'linear-gradient(160deg, #38bdf8 0%, #2563eb 100%)',
        boxShadow: '0 12px 26px -8px rgba(37, 99, 235, 0.6)',
      }}
      aria-hidden="true"
    >
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 6c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0 3.4 1.6 5 0 3.4-1.6 5 0" />
        <path d="M2 12c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0 3.4 1.6 5 0 3.4-1.6 5 0" />
        <path d="M2 18c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0 3.4 1.6 5 0 3.4-1.6 5 0" />
      </svg>
    </div>
  )
}

const BUBBLES = Array.from({ length: 10 }, () => ({
  size: 14 + Math.random() * 26,
  left: Math.random() * 100,
  duration: 7 + Math.random() * 7,
  delay: Math.random() * 6,
}))

const WORLDS = [
  {
    label: 'הָאַקְוָרְיוּם בִּירוּשָׁלַיִם',
    color: '#0ea5e9',
    bg: '#e0f5ff',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
        <path d="M12 6c5 0 8.5 4 9.5 5.6.3.4.3 1 0 1.4C20.5 14.6 17 18 12 18S3.5 14.6 2.5 13a1.3 1.3 0 0 1 0-1.4C3.5 10 7 6 12 6Zm3.5 6a1.4 1.4 0 1 0-2.8 0 1.4 1.4 0 0 0 2.8 0Z" />
      </svg>
    ),
  },
  {
    label: 'קיץ החלומות',
    color: '#a855f7',
    bg: '#f3e8ff',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
        <path d="M21 12.8A8.3 8.3 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8Z" />
        <path d="M18 3.5 18.6 5 20 5.6 18.6 6.2 18 7.6 17.4 6.2 16 5.6 17.4 5 18 3.5Z" />
      </svg>
    ),
  },
  {
    label: 'גַּלֶּרְיָה',
    color: '#ec4899',
    bg: '#ffe4f1',
    icon: (
      <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <circle cx="8.5" cy="9" r="1.6" fill="currentColor" stroke="none" />
        <path d="m4 18 5-5 4 4 3-3 4 4" />
      </svg>
    ),
  },
]

export default function OpeningScreen({ onStart }) {
  return (
    <div className="kid-sky absolute inset-0 z-50 flex items-center justify-center overflow-hidden p-4">
      {/* decorative floating bubbles */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="animate-bubble absolute rounded-full bg-white/40"
            style={{
              width: `${b.size}px`,
              height: `${b.size}px`,
              left: `${b.left}%`,
              bottom: '-40px',
              animationDuration: `${b.duration}s`,
              animationDelay: `${b.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="clay-card animate-pop-in relative z-10 w-full max-w-xl px-7 py-9 text-center sm:px-10 sm:py-10">
        <WaveBadge />

        <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
          חֻפְשַׁת הַקַּיִץ שֶׁל אֲגַם
        </h1>

        <p className="mx-auto mt-4 max-w-md text-xl font-medium leading-relaxed text-ink-soft sm:text-2xl">
          יוֹצְאִים לְהַרְפַּתְקָה בִּשְׁלוֹשָׁה עוֹלָמוֹת מַרְהִיבִים! לִחְצוּ עַל
         הָאוֹבְּיֶיקְטִים כְּדֵי לְגַלּוֹת עֲלֵיהֶם דְּבָרִים מַגְנִיבִים.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {WORLDS.map((w) => (
            <div
              key={w.label}
              className="flex items-center gap-2 rounded-2xl px-4 py-2.5"
              style={{ background: w.bg, color: w.color }}
            >
              {w.icon}
              <span className="text-lg font-bold text-ink">{w.label}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className="btn-pop btn-primary mt-9 px-14 py-5 text-2xl sm:text-3xl"
          aria-label="הַתְחִילוּ אֶת הַמִּשְׂחָק"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" />
          </svg>
          הַתְחִילוּ
        </button>
      </div>
    </div>
  )
}
