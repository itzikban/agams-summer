const WORLD_NAMES = ['אַקְוַרְיוּם', 'קיץ החלומות', 'גַּלֶּרְיָה']

const WORLD_DESCRIPTIONS = [
  'עוֹלָם תַּת־יָמִי מָלֵא בְּדָגִים וְאַלְמוֹגִים',
  'קיץ החלומות עִם מִשְׂחַק זִכָּרוֹן צִבְעוֹנִי',
  'גַּלֶּרְיָה אָמָּנוּתִית עִם צִיּוּרִים וּתְאוּרָה מְיֻחֶדֶת',
]

const WORLD_COLORS = ['#0ea5e9', '#a855f7', '#ec4899']

function IconReset() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 2.6-6.4" />
      <path d="M3 4v4h4" />
    </svg>
  )
}

function IconFullscreen() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4" />
    </svg>
  )
}

function IconArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* points left (forward in RTL) */}
      <path d="M14 6l-6 6 6 6" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  )
}

export default function HUD({
  worldIndex,
  isDreamRoom = false,
  onResetCamera,
  onFullscreen,
  onNextWorld,
  isLastWorld,
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
      {/* Top bar */}
      <div className="pointer-events-auto flex items-start justify-between gap-3">
        {/* Controls */}
        <div className="flex gap-2">
          <button
            onClick={onResetCamera}
            className="hud-pill flex items-center gap-2 px-4 py-3 text-base font-bold text-ink transition hover:bg-white"
            aria-label="אִיפּוּס מַצְלֵמָה"
          >
            <IconReset />
            <span className="hidden sm:inline">אִיפּוּס</span>
          </button>
          <button
            onClick={onFullscreen}
            className="hud-pill flex items-center gap-2 px-4 py-3 text-base font-bold text-ink transition hover:bg-white"
            aria-label="מָסָךְ מָלֵא"
          >
            <IconFullscreen />
            <span className="hidden sm:inline">מָסָךְ מָלֵא</span>
          </button>
        </div>

        {/* Center progress */}
        <div className="hud-pill flex items-center gap-1.5 px-4 py-3" aria-label={`עוֹלָם ${worldIndex + 1} מִתּוֹךְ 3`}>
          {WORLD_NAMES.map((name, i) => (
            <div key={name} className="flex items-center gap-1.5">
              <div
                className={`flex items-center justify-center rounded-full transition-all duration-300 ${
                  i === worldIndex
                    ? 'h-5 w-5 scale-110 bg-primary ring-4 ring-primary/25'
                    : i < worldIndex
                      ? 'h-5 w-5 bg-grass'
                      : 'h-4 w-4 bg-line'
                }`}
              >
                {i < worldIndex && <IconCheck />}
              </div>
              {i < WORLD_NAMES.length - 1 && (
                <div
                  className={`h-1.5 w-5 rounded-full ${i < worldIndex ? 'bg-grass' : 'bg-line'}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* World info */}
        <div className={`hud-pill px-4 py-2.5 text-right ${isDreamRoom ? 'max-w-[9rem]' : 'max-w-[10rem] sm:max-w-xs'}`}>
          <div
            className="text-base font-bold sm:text-lg"
            style={{ color: WORLD_COLORS[worldIndex] }}
          >
            {WORLD_NAMES[worldIndex]}
          </div>
          {!isDreamRoom ? (
            <div className="hidden text-sm font-medium leading-snug text-ink-soft sm:block">
              {WORLD_DESCRIPTIONS[worldIndex]}
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="pointer-events-auto flex flex-col items-center gap-3">
        {isDreamRoom ? (
          <p className="hud-pill flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-ink-soft sm:text-base">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 8h8v8H8z" />
              <path d="M12 5v3M12 16v3M5 12h3M16 12h3" />
            </svg>
            לִחְצוּ עַל כַּרְטִיסִים וּמִצְאוּ הֵיכָן אָגָם תְּבַקֵּר בַּחוֹפֶשׁ הַגָּדוֹל
          </p>
        ) : (
          <p className="hud-pill flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-ink-soft sm:text-base">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 11a3 3 0 1 1 6 0c0 2-3 2.5-3 4" />
              <circle cx="12" cy="18.5" r="0.6" fill="currentColor" />
            </svg>
            עַכְבָּר: שְׂמֹאל סִבּוּב, אֶמְצָעִי/יָמִין הֲזָזָה, גַּלְגַּל זּוּם · בַּנַּיָּד: אֶצְבַּע אַחַת סִבּוּב, שְׁתַּיִם הֲזָזָה + זּוּם
          </p>
        )}
        <button
          onClick={onNextWorld}
          className={`btn-pop px-9 py-4 text-xl sm:text-2xl ${isLastWorld ? 'btn-grass' : 'btn-accent'}`}
          aria-label={isLastWorld ? 'סַיְּמוּ אֶת הַמִּשְׂחָק' : 'הֶמְשֵׁךְ לָעוֹלָם הַבָּא'}
        >
          {isLastWorld ? 'סִיַּמְתִּי!' : 'לָעוֹלָם הַבָּא'}
          <IconArrow />
        </button>
      </div>
    </div>
  )
}
