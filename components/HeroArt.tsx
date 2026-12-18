/** Illustration from the FindPG demo: a PG building with a map pin, Bangalore auto and street. */
export default function HeroArt() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 600 430">
          <defs>
            <linearGradient id="fp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5f6cff"/><stop offset="1" stopColor="#a9b6ff"/></linearGradient>
            <linearGradient id="fp-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a6"/><stop offset="1" stopColor="#ffc24a"/></linearGradient>
          </defs>
          <path d="M0 40 Q0 0 40 0 H560 Q600 0 600 40 V430 H0Z" fill="url(#fp-sky)"/>
          <circle cx="478" cy="92" r="44" fill="#ffd166"/>
          <circle cx="478" cy="92" r="62" fill="#ffd166" opacity=".25"/>
          <g fill="#8d9bff"><rect x="10" y="170" width="70" height="230"/><rect x="88" y="130" width="54" height="270"/><rect x="430" y="160" width="60" height="240"/><rect x="500" y="200" width="90" height="200"/></g>
          <g fill="#a9b4ff"><rect x="96" y="146" width="8" height="10"/><rect x="112" y="146" width="8" height="10"/><rect x="96" y="170" width="8" height="10"/><rect x="128" y="170" width="8" height="10"/><rect x="514" y="216" width="10" height="10"/><rect x="534" y="216" width="10" height="10"/><rect x="554" y="236" width="10" height="10"/></g>
          <g fill="#3433c4"><rect x="40" y="250" width="110" height="150"/><rect x="400" y="230" width="120" height="170"/></g>
          <g fill="#ffd166"><rect x="56" y="270" width="16" height="18" rx="2"/><rect x="88" y="270" width="16" height="18" rx="2" opacity=".35"/><rect x="120" y="300" width="16" height="18" rx="2"/><rect x="56" y="330" width="16" height="18" rx="2" opacity=".35"/><rect x="420" y="250" width="16" height="18" rx="2" opacity=".35"/><rect x="452" y="250" width="16" height="18" rx="2"/><rect x="484" y="290" width="16" height="18" rx="2"/><rect x="420" y="330" width="16" height="18" rx="2"/></g>
          
          <rect x="190" y="150" width="210" height="250" fill="#ffffff"/>
          <rect x="380" y="150" width="20" height="250" fill="#dcdffb"/>
          <rect x="180" y="134" width="230" height="22" rx="4" fill="#ff5a36"/>
          <g>
            <rect x="210" y="176" width="40" height="34" rx="4" fill="url(#fp-glass)"/><rect x="270" y="176" width="40" height="34" rx="4" fill="#cdd5ff"/><rect x="330" y="176" width="40" height="34" rx="4" fill="url(#fp-glass)"/>
            <rect x="210" y="228" width="40" height="34" rx="4" fill="#cdd5ff"/><rect x="270" y="228" width="40" height="34" rx="4" fill="url(#fp-glass)"/><rect x="330" y="228" width="40" height="34" rx="4" fill="url(#fp-glass)"/>
            <rect x="210" y="280" width="40" height="34" rx="4" fill="url(#fp-glass)"/><rect x="270" y="280" width="40" height="34" rx="4" fill="url(#fp-glass)"/><rect x="330" y="280" width="40" height="34" rx="4" fill="#cdd5ff"/>
          </g>
          <g stroke="#ffffff" strokeWidth="3"><line x1="230" y1="176" x2="230" y2="210"/><line x1="290" y1="228" x2="290" y2="262"/><line x1="350" y1="176" x2="350" y2="210"/><line x1="230" y1="280" x2="230" y2="314"/></g>
          <rect x="268" y="336" width="48" height="64" rx="4" fill="#2a29b8"/>
          <circle cx="306" cy="370" r="3" fill="#ffd166"/>
          <rect x="200" y="330" width="56" height="34" rx="6" fill="#ff5a36"/>
          <text x="228" y="353" textAnchor="middle" fontFamily="Plus Jakarta Sans,Arial,sans-serif" fontWeight="800" fontSize="16" fill="#fff">PG</text>
          <rect x="326" y="330" width="70" height="30" rx="6" fill="#15162b"/>
          <text x="361" y="350" textAnchor="middle" fontFamily="Inter,Arial,sans-serif" fontWeight="700" fontSize="11" fill="#ffd166">BEDS FREE</text>
          
          <rect x="154" y="320" width="10" height="80" fill="#6b4a2f"/>
          <circle cx="159" cy="300" r="34" fill="#2f9a4a"/><circle cx="140" cy="318" r="22" fill="#3cae58"/><circle cx="178" cy="316" r="24" fill="#278a40"/>
          
          <g>
            <ellipse cx="295" cy="128" rx="18" ry="5" fill="#000" opacity=".18"/>
            <path d="M295 126 C270 96 256 82 256 60 A39 39 0 0 1 334 60 C334 82 320 96 295 126Z" fill="#ff5a36"/>
            <path d="M295 126 C320 96 334 82 334 60 A39 39 0 0 0 312 25 C322 50 316 90 295 126Z" fill="#d9401f"/>
            <circle cx="295" cy="60" r="15" fill="#ffffff"/>
          </g>
          
          <rect x="0" y="398" width="600" height="32" fill="#17165e"/>
          <g fill="#ffd166"><rect x="20" y="412" width="40" height="4"/><rect x="100" y="412" width="40" height="4"/><rect x="180" y="412" width="40" height="4"/><rect x="420" y="412" width="40" height="4"/><rect x="500" y="412" width="40" height="4"/></g>
          
          <g>
            <path d="M440 400 V362 Q440 340 466 338 H520 Q540 338 546 360 L552 400Z" fill="#1f9d55"/>
            <path d="M444 372 H552 V400 H444Z" fill="#ffd23f"/>
            <path d="M470 346 H512 Q528 346 532 368 H470Z" fill="#cde9ff"/>
            <circle cx="462" cy="402" r="10" fill="#15162b"/><circle cx="462" cy="402" r="4" fill="#c9ccdd"/>
            <circle cx="536" cy="402" r="10" fill="#15162b"/><circle cx="536" cy="402" r="4" fill="#c9ccdd"/>
          </g>
        </svg>
  );
}
