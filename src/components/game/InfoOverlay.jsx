import { useEffect, useState } from 'react'

const ACCENTS = {
  fish: { color: '#0ea5e9', soft: '#e0f5ff' },
  memory: { color: '#7c3aed', soft: '#f3e8ff' },
  unicorn: { color: '#a855f7', soft: '#f3e8ff' },
  painting: { color: '#ec4899', soft: '#ffe4f1' },
  qr: { color: '#2563eb', soft: '#e0ecff' },
}

export default function InfoOverlay({ content, onClose }) {
  const [showArtistBio, setShowArtistBio] = useState(false)

  useEffect(() => {
    setShowArtistBio(false)
  }, [content])

  if (!content) return null

  const { title, text, imageUrl, link, emoji, overlayType, artistName, artistBio } = content
  const accent = ACCENTS[overlayType] || ACCENTS.fish
  const isPainting = overlayType === 'painting'
  const isFish = overlayType === 'fish'
  const isMemory = overlayType === 'memory'

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`clay-card animate-pop-in relative mx-2 w-full px-7 py-8 text-center ${
          isPainting ? 'max-w-3xl' : isFish || isMemory ? 'max-w-2xl' : 'max-w-md'
        }`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <button
          onClick={onClose}
          className="btn-icon absolute top-4 left-4 h-11 w-11"
          aria-label="סְגִירָה"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        {overlayType === 'unicorn' ? (
          <div
            className="animate-float mx-auto mb-5 flex h-28 w-28 items-center justify-center rounded-[32px] text-7xl"
            style={{ background: accent.soft }}
            aria-hidden="true"
          >
            {emoji || '🐠'}
          </div>
        ) : null}

        {(isPainting || isFish || isMemory) && imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="mx-auto mb-5 w-full rounded-3xl border-4 border-white object-contain shadow-lg"
            style={{
              maxHeight: isPainting ? '60vh' : '44vh',
              background: isPainting ? '#fff8f8' : accent.soft,
            }}
          />
        ) : null}

        {isPainting && artistName ? (
          <div className="mb-4 flex justify-center">
            <button
              onClick={() => setShowArtistBio((prev) => !prev)}
              className="rounded-full border-2 px-4 py-2 text-base font-bold transition hover:scale-[1.02]"
              style={{
                borderColor: accent.color,
                background: accent.soft,
                color: accent.color,
              }}
              aria-expanded={showArtistBio}
              aria-label={`מֵידָע עַל ${artistName}`}
            >
              {artistName} {showArtistBio ? '▲' : '▼'}
            </button>
          </div>
        ) : null}

        {isPainting && showArtistBio && artistBio ? (
          <div className="mx-auto mb-4 max-w-2xl rounded-3xl border border-white/70 bg-white/80 px-4 py-4 text-right text-base leading-relaxed text-ink-soft sm:px-6 sm:text-lg">
            {artistBio}
          </div>
        ) : null}

        {overlayType === 'qr' && imageUrl ? (
          <div className="mb-5 flex justify-center">
            <img
              src={imageUrl}
              alt="קּוֹד QR לִסְרִיקָה"
              className="rounded-3xl border-4 border-white bg-white p-2 shadow-lg"
              style={{ width: '190px', height: '190px' }}
            />
          </div>
        ) : null}

        <h3
          className="font-display text-3xl font-bold"
          style={{ color: accent.color }}
        >
          {title}
        </h3>
        <p className="mx-auto mt-3 max-w-sm whitespace-pre-line text-lg font-medium leading-relaxed text-ink-soft sm:text-xl">
          {text}
        </p>

        {overlayType === 'qr' && link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pop btn-primary mt-6 px-8 py-4 text-xl"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 14 21 3M15 3h6v6M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
            </svg>
            פִּתְחוּ קִשּׁוּר
          </a>
        ) : null}

        <button
          onClick={onClose}
          className="mt-5 block w-full rounded-full py-3 text-lg font-bold text-ink-soft transition hover:bg-muted"
        >
          הֵבַנְתִּי, סִגְרוּ
        </button>
      </div>
    </div>
  )
}
