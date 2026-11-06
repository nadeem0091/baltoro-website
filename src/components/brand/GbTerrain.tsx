/**
 * The hand-drawn terrain of Gilgit-Baltistan (spec 4.5 #8): contour lines, schematic rivers,
 * the Baltoro Glacier and K2. Not to scale, no political borders. It fills its parent, whose
 * box stands for GB_BOUNDS in src/domain/geo.ts (used by the home map and the world map).
 */
export function GbTerrain() {
  return (
    <>
    <div aria-hidden className="absolute inset-0 bg-[url('/brand/contours-gold.svg')] bg-cover bg-center opacity-80" />
    <svg aria-hidden viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke="var(--glacier)" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        {/* Indus, from the east through the Skardu basin and away west */}
        <path d="M100 58 C88 60 76 63 66 62 C60 61 55 63 49 62 C42 60 37 58 31 62 C24 66 16 64 8 70" strokeOpacity="0.45" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        {/* Shigar, from the Braldu down to the Indus */}
        <path d="M70 39 C66 43 62 46 60 50 C58 54 58 58 57 62" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {/* Hunza, south to the Gilgit and on to the Indus */}
        <path d="M27 2 C29 10 30 18 32 26 C33 31 32 38 28 45 C25 50 26 56 31 62" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M6 44 C12 46 20 46 28 45" strokeOpacity="0.25" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
      </g>
      {/* Baltoro Glacier towards Concordia and K2 */}
      <path d="M70 39 C74 37 77 35 80 33" fill="none" stroke="#F3EEE5" strokeOpacity="0.35" strokeWidth="2.2" strokeDasharray="0.6 0.9" vectorEffect="non-scaling-stroke" />
      <path d="M82 27.5 L84.4 31.5 L79.6 31.5 Z" fill="#F3EEE5" fillOpacity="0.85" />
    </svg>
    <p className="label absolute text-[0.625rem] text-ivory/80" style={{ left: '85.5%', top: '40%' }}>
      K2 <span className="data tracking-normal normal-case">8,611 m</span>
    </p>
    </>
  )
}
