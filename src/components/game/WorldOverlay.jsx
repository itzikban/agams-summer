const WORLD_BANNERS = [
  {
    title: 'בְּרוּכִים הַבָּאִים לָאַקְוַרְיוּם!',
    subtitle: 'שְׂחוּ עִם הַדָּגִים וְגַלּוּ אֶת סוֹדוֹת הַיָּם',
    effect: 'bubbles',
    color: '#0ea5e9',
  },
  {
    title: 'חֲדַר הַחֲלוֹמוֹת',
    subtitle: 'מִשְׂחַק זִכָּרוֹן מָלֵא בְּחֲווָיוֹת שֶׁל אֲגַם',
    effect: 'none',
    color: '#a855f7',
  },
  {
    title: 'הַגַּלֶּרְיָה הָאָמָּנוּתִית',
    subtitle: 'צִיּוּרִים מַרְהִיבִים מְחַכִּים לָכֶם',
    effect: 'none',
    color: '#ec4899',
  },
]

const OVERLAY_BUBBLES = Array.from({ length: 14 }, () => ({
  size: 10 + Math.random() * 20,
  left: Math.random() * 100,
  duration: 4 + Math.random() * 6,
  delay: Math.random() * 4,
}))

function BubbleEffect() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {OVERLAY_BUBBLES.map((b, i) => (
        <div
          key={i}
          className="animate-bubble absolute rounded-full bg-white/50"
          style={{
            width: `${b.size}px`,
            height: `${b.size}px`,
            left: `${b.left}%`,
            bottom: '-20px',
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

export default function WorldOverlay({ worldIndex, visible }) {
  if (!visible) return null

  const banner = WORLD_BANNERS[worldIndex]

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-start justify-center pt-24 sm:pt-28">
      {banner.effect === 'bubbles' && <BubbleEffect />}

      <div className="clay-card animate-pop-in relative z-10 mx-4 max-w-md px-8 py-6 text-center">
        <h2
          className="font-display text-3xl font-bold sm:text-4xl"
          style={{ color: banner.color }}
        >
          {banner.title}
        </h2>
        <p className="mt-2 text-lg font-medium text-ink-soft sm:text-xl">
          {banner.subtitle}
        </p>
      </div>
    </div>
  )
}
