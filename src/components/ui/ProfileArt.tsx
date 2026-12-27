import { useState, type ReactNode } from 'react';
import type { GotraOS } from '@/types/rishta';

interface ProfileArtProps {
  profileKey?: string;
  photoDataUrl?: string | null;
  imageUrl?: string;
  name: string;
  gotra?: GotraOS;
  className?: string;
  alt?: string;
}

const GOTRA_BACKDROPS: Record<GotraOS, [string, string, string]> = {
  Windows: ['#1E3A8A', '#008080', '#60A5FA'],
  macOS: ['#4A154B', '#7A142D', '#F3D9AD'],
  Linux: ['#1C1917', '#3F3F46', '#FFC83D'],
  ChromeOS: ['#0F766E', '#1D4ED8', '#FACC15'],
  Android: ['#14532D', '#15803D', '#A3E635'],
  iOS: ['#312E81', '#5B21B6', '#F472B6'],
  'Dual-Boot': ['#5B0A1E', '#008080', '#FFC83D'],
  PrinterOS: ['#451A03', '#78350F', '#FB923C'],
  Firmware: ['#1F2937', '#374151', '#38BDF8'],
};

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'RX';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
}

function StudioBackdrop({
  id,
  c1,
  c2,
  halo = '#FFC83D',
}: {
  id: string;
  c1: string;
  c2: string;
  halo?: string;
}) {
  return (
    <>
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`halo-${id}`} cx="50%" cy="42%" r="45%">
          <stop offset="0%" stopColor={halo} stopOpacity="0.65" />
          <stop offset="60%" stopColor={halo} stopOpacity="0.16" />
          <stop offset="100%" stopColor={halo} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="280" fill={`url(#bg-${id})`} />
      {/* Vintage 1990s studio curtain drapes */}
      <path d="M0 0 Q38 110 18 280 H0 Z" fill="#000000" fillOpacity="0.18" />
      <path d="M240 0 Q202 110 222 280 H240 Z" fill="#000000" fillOpacity="0.18" />
      {/* Soft bokeh diamond pattern */}
      <circle cx="34" cy="48" r="14" fill="#FFF4E0" fillOpacity="0.06" />
      <circle cx="206" cy="64" r="18" fill="#FFF4E0" fillOpacity="0.06" />
      <circle cx="120" cy="118" r="102" fill={`url(#halo-${id})`} />
      {/* Sacred portrait ring */}
      <circle cx="120" cy="118" r="76" fill="none" stroke={halo} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
    </>
  );
}

function renderBespokePortrait(key: string): ReactNode | null {
  switch (key) {
    case 'printer-kumar':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="printer" c1="#5C1A1B" c2="#2A090A" halo="#FFB72B" />
          {/* Paper sheet sticking out with red error */}
          <rect x="76" y="42" width="88" height="62" rx="3" fill="#FFF4E0" stroke="#5B0A1E" strokeWidth="2" transform="rotate(-3 120 73)" />
          <text x="120" y="64" textAnchor="middle" fill="#C62828" fontSize="11" fontWeight="bold" fontFamily="monospace">LOW CYAN</text>
          <text x="120" y="78" textAnchor="middle" fill="#5B0A1E" fontSize="8" fontFamily="monospace">NO BLACK INK</text>
          <rect x="86" y="84" width="68" height="4" fill="#D99B16" opacity="0.5" />
          {/* Printer body */}
          <rect x="40" y="102" width="160" height="106" rx="18" fill="#EAE4D8" stroke="#3D0513" strokeWidth="3.5" />
          <rect x="48" y="114" width="144" height="32" rx="8" fill="#3B3532" />
          {/* Tilak */}
          <path d="M120 105 L125 113 L120 120 L115 113 Z" fill="#C62828" stroke="#FFC83D" strokeWidth="1" />
          {/* Grumpy spectacles eyes */}
          <circle cx="92" cy="130" r="13" fill="#FFF4E0" stroke="#D99B16" strokeWidth="3" />
          <circle cx="148" cy="130" r="13" fill="#FFF4E0" stroke="#D99B16" strokeWidth="3" />
          <line x1="105" y1="130" x2="135" y2="130" stroke="#D99B16" strokeWidth="3" />
          <circle cx="93" cy="131" r="5" fill="#1F1310" />
          <circle cx="147" cy="131" r="5" fill="#1F1310" />
          <path d="M78 119 L104 123" stroke="#1F1310" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M162 119 L136 123" stroke="#1F1310" strokeWidth="3.5" strokeLinecap="round" />
          {/* Proud uncle mustache */}
          <path d="M90 158 Q106 146 120 154 Q134 146 150 158 Q134 166 120 160 Q106 166 90 158 Z" fill="#2A1B16" />
          {/* Paper output tray */}
          <rect x="64" y="176" width="112" height="16" rx="3" fill="#2A2421" />
          <rect x="74" y="180" width="92" height="36" rx="2" fill="#FFF4E0" stroke="#8C5808" strokeWidth="1.5" />
          <text x="120" y="201" textAnchor="middle" fill="#C62828" fontSize="9" fontWeight="bold" fontFamily="monospace">PC LOAD LETTER</text>
          {/* LED status dots */}
          <circle cx="182" cy="166" r="4" fill="#FF3D00" />
          <circle cx="170" cy="166" r="3" fill="#FFC83D" />
          {/* Kurta collar */}
          <path d="M52 214 L120 232 L188 214 L204 280 H36 Z" fill="#7A142D" stroke="#FFC83D" strokeWidth="3" />
          <path d="M100 226 L120 262 L140 226" fill="none" stroke="#FFC83D" strokeWidth="3" />
        </svg>
      );

    case 'router-devi':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="router" c1="#0F4C5C" c2="#1B1F3B" halo="#4ADE80" />
          {/* Glowing wifi signal waves behind head */}
          {[32, 50, 68].map((r, i) => (
            <path
              key={r}
              d={`M${120 - r} ${88 - i * 4} Q120 ${88 - r * 0.95} ${120 + r} ${88 - i * 4}`}
              fill="none"
              stroke="#4ADE80"
              strokeWidth="4"
              strokeLinecap="round"
              opacity={0.9 - i * 0.22}
            />
          ))}
          {/* Four elegant antennas (crown vibe) */}
          <line x1="68" y1="138" x2="52" y2="56" stroke="#1F2937" strokeWidth="8" strokeLinecap="round" />
          <line x1="96" y1="134" x2="90" y2="48" stroke="#1F2937" strokeWidth="7" strokeLinecap="round" />
          <line x1="144" y1="134" x2="150" y2="48" stroke="#1F2937" strokeWidth="7" strokeLinecap="round" />
          <line x1="172" y1="138" x2="188" y2="56" stroke="#1F2937" strokeWidth="8" strokeLinecap="round" />
          <circle cx="52" cy="56" r="6" fill="#FFC83D" />
          <circle cx="90" cy="48" r="5" fill="#FF2E88" />
          <circle cx="150" cy="48" r="5" fill="#FF2E88" />
          <circle cx="188" cy="56" r="6" fill="#FFC83D" />
          {/* Draped saree shoulder */}
          <path d="M24 280 L60 198 L180 198 L216 280 Z" fill="#C2185B" stroke="#FFC83D" strokeWidth="3.5" />
          <path d="M36 280 L108 198 L142 198 L82 280 Z" fill="#FF2E88" stroke="#FFE499" strokeWidth="2.5" />
          {/* Router face body */}
          <rect x="44" y="132" width="152" height="72" rx="18" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3.5" />
          {/* Rani bindi */}
          <circle cx="120" cy="147" r="5.5" fill="#FF2E88" stroke="#FFC83D" strokeWidth="1.2" />
          {/* Graceful arched eyes */}
          <path d="M80 162 Q94 152 108 162" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M132 162 Q146 152 160 162" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          {/* Glowing green jhumka LEDs */}
          <circle cx="44" cy="176" r="7" fill="#FFC83D" />
          <circle cx="44" cy="190" r="5" fill="#4ADE80" />
          <circle cx="196" cy="176" r="7" fill="#FFC83D" />
          <circle cx="196" cy="190" r="5" fill="#4ADE80" />
          {/* Blinking signal bar smile */}
          <rect x="74" y="182" width="14" height="7" rx="3" fill="#22C55E" />
          <rect x="96" y="182" width="14" height="7" rx="3" fill="#22C55E" />
          <rect x="118" y="182" width="14" height="7" rx="3" fill="#22C55E" />
          <rect x="140" y="182" width="14" height="7" rx="3" fill="#FFC83D" />
          <rect x="162" y="182" width="14" height="7" rx="3" fill="#22C55E" />
          <path d="M108 171 Q120 179 132 171" fill="none" stroke="#C2185B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'thinkpad-uncle':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="thinkpad" c1="#1F2937" c2="#0F172A" halo="#EF4444" />
          {/* Tweed sweater vest torso */}
          <path d="M26 280 L64 206 H176 L214 280 Z" fill="#4B5563" stroke="#111827" strokeWidth="3" />
          <path d="M96 206 L120 258 L144 206 Z" fill="#FFF4E0" />
          <path d="M114 206 L120 256 L126 206 Z" fill="#991B1B" />
          {/* Classic boxy ThinkPad lid */}
          <rect x="42" y="54" width="156" height="106" rx="8" fill="#18181B" stroke="#52525B" strokeWidth="3.5" />
          <rect x="54" y="66" width="132" height="82" rx="3" fill="#1E293B" />
          {/* Serious rectangular glasses */}
          <rect x="68" y="88" width="42" height="24" rx="3" fill="#0F172A" stroke="#D99B16" strokeWidth="3.2" />
          <rect x="130" y="88" width="42" height="24" rx="3" fill="#0F172A" stroke="#D99B16" strokeWidth="3.2" />
          <line x1="110" y1="98" x2="130" y2="98" stroke="#D99B16" strokeWidth="3.2" />
          <circle cx="89" cy="100" r="4" fill="#E2E8F0" />
          <circle cx="151" cy="100" r="4" fill="#E2E8F0" />
          {/* Stern gray mustache */}
          <path d="M92 128 Q120 118 148 128 Q120 137 92 128 Z" fill="#9CA3AF" />
          {/* Base keyboard slab */}
          <polygon points="42,160 198,160 210,208 30,208" fill="#27272A" stroke="#52525B" strokeWidth="2.5" />
          {/* Tiny keyboard grid */}
          {[0, 1, 2].map((r) => (
            <rect key={r} x="52" y={168 + r * 11} width="136" height="7" rx="1" fill="#3F3F46" />
          ))}
          {/* Iconic red TrackPoint nose */}
          <circle cx="120" cy="182" r="8.5" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.8" />
          <text x="172" y="152" fill="#E5E7EB" fontSize="9" fontWeight="bold" fontFamily="monospace">i</text>
          <circle cx="173.5" cy="144" r="2.2" fill="#DC2626" />
        </svg>
      );

    case 'usbc-tiwari':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="usbc" c1="#334155" c2="#0F172A" halo="#38BDF8" />
          {/* Dangling dongle chain necklace */}
          <path d="M68 186 Q120 250 172 186" fill="none" stroke="#CBD5E1" strokeWidth="5" />
          <rect x="108" y="216" width="24" height="32" rx="4" fill="#94A3B8" stroke="#0F172A" strokeWidth="2" />
          {/* Blazer */}
          <path d="M30 280 L70 196 H170 L210 280 Z" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
          {/* Minimalist silver oval head */}
          <rect x="64" y="48" width="112" height="142" rx="42" fill="#E2E8F0" stroke="#475569" strokeWidth="4" />
          <rect x="74" y="58" width="92" height="122" rx="34" fill="#F1F5F9" opacity="0.65" />
          {/* Cool sunglasses */}
          <path d="M74 102 H114 L110 124 H80 Z" fill="#09090B" stroke="#FFC83D" strokeWidth="2.5" />
          <path d="M126 102 H166 L160 124 H130 Z" fill="#09090B" stroke="#FFC83D" strokeWidth="2.5" />
          <line x1="114" y1="108" x2="126" y2="108" stroke="#FFC83D" strokeWidth="3" />
          {/* Single dramatic USB-C mouth port */}
          <rect x="102" y="148" width="36" height="12" rx="6" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          <rect x="108" y="152.5" width="24" height="3" rx="1.5" fill="#38BDF8" />
          {/* Gold headband sparkle */}
          <path d="M120 74 L126 82 L120 90 L114 82 Z" fill="#FFC83D" />
          <text x="120" y="266" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="bold" fontFamily="monospace">NO 3.5MM JACK</text>
        </svg>
      );

    case 'airpods-didi':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="airpods" c1="#831843" c2="#4C0519" halo="#FBCFE8" />
          {/* Floating earbuds as earrings/halo */}
          <g transform="translate(36 86) rotate(-14)">
            <ellipse cx="14" cy="14" rx="12" ry="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="10" y="20" width="8" height="34" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          </g>
          <g transform="translate(176 82) rotate(14)">
            <ellipse cx="14" cy="14" rx="12" ry="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="10" y="20" width="8" height="34" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          </g>
          {/* Lehenga shoulders */}
          <path d="M22 280 L64 202 H176 L218 280 Z" fill="#FF2E88" stroke="#FFC83D" strokeWidth="4" />
          {/* Glossy charging case face */}
          <rect x="64" y="64" width="112" height="136" rx="42" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
          <line x1="66" y1="112" x2="174" y2="112" stroke="#CBD5E1" strokeWidth="3" />
          {/* Maang tikka & bindi */}
          <line x1="120" y1="64" x2="120" y2="86" stroke="#FFC83D" strokeWidth="3" />
          <circle cx="120" cy="90" r="6" fill="#FF2E88" stroke="#FFC83D" strokeWidth="1.5" />
          {/* Glam winged eyes */}
          <path d="M78 134 Q92 122 106 134" fill="none" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" />
          <path d="M134 134 Q148 122 162 134" fill="none" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" />
          <line x1="78" y1="133" x2="71" y2="127" stroke="#1E1B4B" strokeWidth="2.5" />
          <line x1="162" y1="133" x2="169" y2="127" stroke="#1E1B4B" strokeWidth="2.5" />
          {/* Rosy cheeks & lip smile */}
          <circle cx="84" cy="154" r="9" fill="#F9A8D4" opacity="0.6" />
          <circle cx="156" cy="154" r="9" fill="#F9A8D4" opacity="0.6" />
          <circle cx="120" cy="144" r="3.5" fill="#22C55E" />
          <path d="M106 164 Q120 175 134 164" fill="none" stroke="#BE185D" strokeWidth="3.2" strokeLinecap="round" />
          {/* Gold jhumkas */}
          <circle cx="58" cy="156" r="8" fill="#FFC83D" />
          <circle cx="182" cy="156" r="8" fill="#FFC83D" />
        </svg>
      );

    case 'projector-pandey':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="projector" c1="#1E1B4B" c2="#312E81" halo="#38BDF8" />
          {/* Rainbow projection cone */}
          <polygon points="154,116 240,56 240,180" fill="#FFE082" opacity="0.24" />
          {/* Vintage classroom shirt & tie */}
          <path d="M24 280 L64 198 H176 L216 280 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3" />
          <path d="M110 198 L120 264 L130 198 Z" fill="#B45309" />
          {/* Boxy projector body */}
          <rect x="34" y="76" width="172" height="118" rx="16" fill="#E5E7EB" stroke="#374151" strokeWidth="3.5" />
          <rect x="34" y="76" width="172" height="26" rx="12" fill="#9CA3AF" />
          {/* Huge glowing lens eye */}
          <circle cx="146" cy="134" r="36" fill="#1F2937" stroke="#D99B16" strokeWidth="4" />
          <circle cx="146" cy="134" r="26" fill="#0EA5E9" />
          <circle cx="146" cy="134" r="14" fill="#0F172A" />
          <circle cx="137" cy="125" r="6" fill="#FFFFFF" opacity="0.85" />
          {/* Vent mustache grills */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="48" y={116 + i * 10} width="46" height="5" rx="2.5" fill="#4B5563" />
          ))}
          {/* Vermilion tilak */}
          <path d="M98 84 L103 92 L98 98 L93 92 Z" fill="#DC2626" />
          <circle cx="190" cy="176" r="5" fill="#22C55E" />
        </svg>
      );

    case 'raspberry-pi-raju':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="rpi" c1="#064E3B" c2="#022C22" halo="#4ADE80" />
          {/* GPIO golden pin crown */}
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={60 + i * 10.5} y="48" width="5" height="22" rx="1" fill="#FFC83D" stroke="#78350F" strokeWidth="0.8" />
          ))}
          {/* Eager green PCB face */}
          <rect x="48" y="68" width="144" height="128" rx="14" fill="#15803D" stroke="#052E16" strokeWidth="3.5" />
          {/* PCB traces */}
          <path d="M62 84 H110 L124 98 H178" fill="none" stroke="#86EFAC" strokeWidth="2" opacity="0.55" />
          <path d="M62 174 H140 L152 162 H178" fill="none" stroke="#86EFAC" strokeWidth="2" opacity="0.55" />
          {/* Cheerful chip eyes */}
          <rect x="74" y="102" width="34" height="32" rx="5" fill="#111827" stroke="#E5E7EB" strokeWidth="1.5" />
          <rect x="132" y="102" width="34" height="32" rx="5" fill="#111827" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle cx="91" cy="118" r="6" fill="#FFFFFF" />
          <circle cx="149" cy="118" r="6" fill="#FFFFFF" />
          <circle cx="93" cy="118" r="3" fill="#0F172A" />
          <circle cx="151" cy="118" r="3" fill="#0F172A" />
          {/* Happy eager grin */}
          <path d="M98 156 Q120 176 142 156" fill="#FFF4E0" stroke="#052E16" strokeWidth="3" strokeLinecap="round" />
          {/* Boyish kurta */}
          <path d="M30 280 L64 198 H176 L210 280 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="3" />
          <path d="M120 198 V254" stroke="#B45309" strokeWidth="3" />
          <circle cx="120" cy="216" r="3.5" fill="#B45309" />
          <circle cx="120" cy="232" r="3.5" fill="#B45309" />
        </svg>
      );

    case 'kindle-mishra':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="kindle" c1="#78350F" c2="#451A03" halo="#FDE68A" />
          {/* Poetic shawl */}
          <path d="M20 280 L66 196 H174 L220 280 Z" fill="#991B1B" stroke="#FFC83D" strokeWidth="3" />
          <path d="M52 280 L96 196 L116 280 Z" fill="#7F1D1D" opacity="0.6" />
          {/* Matte slate reader bezel */}
          <rect x="58" y="48" width="124" height="156" rx="14" fill="#27272A" stroke="#09090B" strokeWidth="3.5" />
          {/* Warm sepia e-ink screen */}
          <rect x="70" y="62" width="100" height="118" rx="4" fill="#F5ECD7" stroke="#A16207" strokeWidth="1.5" />
          {/* Tiny book text lines */}
          {[76, 86, 152, 162, 170].map((y) => (
            <line key={y} x1="80" y1={y} x2="160" y2={y} stroke="#78350F" strokeWidth="1.6" opacity="0.32" />
          ))}
          {/* Round intellectual glasses */}
          <circle cx="99" cy="112" r="15" fill="none" stroke="#3D0513" strokeWidth="3" />
          <circle cx="141" cy="112" r="15" fill="none" stroke="#3D0513" strokeWidth="3" />
          <line x1="114" y1="112" x2="126" y2="112" stroke="#3D0513" strokeWidth="3" />
          <path d="M92 112 Q99 106 106 112" fill="none" stroke="#3D0513" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M134 112 Q141 106 148 112" fill="none" stroke="#3D0513" strokeWidth="2.5" strokeLinecap="round" />
          {/* Serene poetic smirk */}
          <path d="M108 136 Q120 144 134 134" fill="none" stroke="#5B0A1E" strokeWidth="2.8" strokeLinecap="round" />
          <text x="120" y="194" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="serif">kindle</text>
        </svg>
      );

    case 'bluetooth-babita':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="bluetooth" c1="#1E3A8A" c2="#0C4A6E" halo="#60A5FA" />
          {/* Floating pairing sparkles */}
          <circle cx="48" cy="70" r="5" fill="#93C5FD" />
          <circle cx="192" cy="88" r="6" fill="#FF2E88" />
          <circle cx="182" cy="54" r="3.5" fill="#FFE499" />
          {/* Royal blue saree */}
          <path d="M22 280 L64 202 H176 L218 280 Z" fill="#1D4ED8" stroke="#FFC83D" strokeWidth="3.5" />
          {/* Glowing Bluetooth emblem head */}
          <rect x="64" y="48" width="112" height="148" rx="56" fill="#2563EB" stroke="#DBEAFE" strokeWidth="4" />
          {/* Classic rune motif */}
          <path d="M120 68 V152 L144 128 L96 92 M120 68 L144 92 L96 128" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.28" />
          {/* Bindi */}
          <circle cx="120" cy="86" r="6" fill="#FF2E88" stroke="#FFC83D" strokeWidth="1.5" />
          {/* Fluttering eyes */}
          <circle cx="96" cy="116" r="9" fill="#FFFFFF" />
          <circle cx="144" cy="116" r="9" fill="#FFFFFF" />
          <circle cx="97" cy="116" r="4.5" fill="#0F172A" />
          <circle cx="143" cy="116" r="4.5" fill="#0F172A" />
          <path d="M104 150 Q120 164 136 150" fill="none" stroke="#FFF4E0" strokeWidth="3.5" strokeLinecap="round" />
          {/* Bluetooth rune gold earrings */}
          <circle cx="56" cy="144" r="9" fill="#FFC83D" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="184" cy="144" r="9" fill="#FFC83D" stroke="#1E3A8A" strokeWidth="2" />
          <text x="120" y="252" textAnchor="middle" fill="#DBEAFE" fontSize="11" fontWeight="bold" fontFamily="monospace">PAIRING...</text>
        </svg>
      );

    case 'powerbank-sharma':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="powerbank" c1="#7C2D12" c2="#431407" halo="#FBBF24" />
          {/* Sturdy shoulders with braided cable sash */}
          <path d="M16 280 L58 196 H182 L224 280 Z" fill="#1F2937" stroke="#FFC83D" strokeWidth="3" />
          <path d="M62 204 L182 280" stroke="#F59E0B" strokeWidth="10" strokeDasharray="8 6" />
          {/* Beefy 20,000mAh brick body */}
          <rect x="52" y="46" width="136" height="162" rx="22" fill="#374151" stroke="#111827" strokeWidth="4" />
          {/* 4 bright green battery LED dots */}
          {[76, 105, 134, 163].map((x) => (
            <circle key={x} cx={x} cy="72" r="7" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
          ))}
          {/* Friendly dependable face */}
          <circle cx="94" cy="116" r="10" fill="#FFF4E0" />
          <circle cx="146" cy="116" r="10" fill="#FFF4E0" />
          <circle cx="95" cy="116" r="5" fill="#111827" />
          <circle cx="145" cy="116" r="5" fill="#111827" />
          {/* Big hearty mustache */}
          <path d="M84 148 Q120 130 156 148 Q138 158 120 152 Q102 158 84 148 Z" fill="#111827" />
          <path d="M104 162 Q120 172 136 162" fill="none" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <text x="120" y="194" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="bold" fontFamily="monospace">20000 mAh</text>
        </svg>
      );

    case 'mechanical-malhotra':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="mech" c1="#4C1D95" c2="#1E1B4B" halo="#FF2E88" />
          {/* Disco RGB crown keycaps */}
          {['#FF2E88', '#FFC83D', '#38BDF8', '#4ADE80', '#A855F7'].map((col, idx) => (
            <rect key={col} x={52 + idx * 28} y={48 + (idx % 2 === 0 ? 0 : 8)} width="24" height="24" rx="5" fill={col} stroke="#0F172A" strokeWidth="2.5" />
          ))}
          {/* Party jacket */}
          <path d="M22 280 L60 202 H180 L218 280 Z" fill="#0F172A" stroke="#FF2E88" strokeWidth="3.5" />
          {/* Keyboard chassis head */}
          <rect x="34" y="82" width="172" height="122" rx="14" fill="#18181B" stroke="#38BDF8" strokeWidth="3.5" />
          {/* RGB Keycap grid */}
          {Array.from({ length: 3 }, (_, r) =>
            Array.from({ length: 6 }, (_, c) => {
              const colors = ['#FF2E88', '#FFC83D', '#38BDF8', '#4ADE80', '#F97316', '#A855F7'];
              return (
                <rect
                  key={`${r}-${c}`}
                  x={48 + c * 24.5}
                  y={96 + r * 26}
                  width="20"
                  height="20"
                  rx="4"
                  fill={colors[(r * 2 + c) % colors.length]}
                  stroke="#09090B"
                  strokeWidth="2"
                />
              );
            })
          )}
          {/* Swagger handlebar mustache */}
          <path d="M76 178 Q104 164 120 176 Q136 164 164 178 Q174 172 172 166 Q160 186 120 180 Q80 186 68 166 Q66 172 76 178 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <text x="120" y="256" textAnchor="middle" fill="#FFC83D" fontSize="12" fontWeight="bold" fontFamily="monospace">CLACK CLACK!</text>
        </svg>
      );

    case 'monitor-verma':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="monitor" c1="#0F766E" c2="#134E4A" halo="#FFE499" />
          {/* Regal stand pedestal */}
          <rect x="106" y="180" width="28" height="44" fill="#94A3B8" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M62 224 H178 L192 240 H48 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.5" />
          {/* Wide majestic monitor frame */}
          <rect x="22" y="66" width="196" height="118" rx="10" fill="#1E293B" stroke="#FFC83D" strokeWidth="4" />
          <rect x="32" y="76" width="176" height="96" rx="4" fill="#008080" />
          {/* Classic Win98 sky screen eyes */}
          <rect x="52" y="94" width="44" height="36" rx="4" fill="#FFF4E0" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="144" y="94" width="44" height="36" rx="4" fill="#FFF4E0" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="74" cy="112" r="7" fill="#0F172A" />
          <circle cx="166" cy="112" r="7" fill="#0F172A" />
          <path d="M98 148 Q120 160 142 148" fill="none" stroke="#FFC83D" strokeWidth="4" strokeLinecap="round" />
          <text x="120" y="264" textAnchor="middle" fill="#FFE499" fontSize="11" fontWeight="bold" fontFamily="monospace">4K ULTRA-SHARIF</text>
        </svg>
      );

    case 'sharmaji':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="sharmaji" c1="#7A142D" c2="#3D0513" halo="#FFC83D" />
          {/* Hair bun with white jasmine gajra garland */}
          <circle cx="120" cy="48" r="24" fill="#1E1418" />
          {[100, 110, 120, 130, 140].map((cx, i) => (
            <circle key={cx} cx={cx} cy={58 - (i === 2 ? 4 : i === 1 || i === 3 ? 2 : 0)} r="5.5" fill="#FFF4E0" stroke="#EAB308" strokeWidth="0.9" />
          ))}
          {/* Ears & chunky gold jhumkas */}
          <circle cx="68" cy="128" r="9" fill="#E3A57C" />
          <circle cx="172" cy="128" r="9" fill="#E3A57C" />
          <path d="M62 138 L74 138 L70 156 L66 156 Z" fill="#FFC83D" stroke="#9E6E0B" strokeWidth="1" />
          <path d="M166 138 L178 138 L174 156 L170 156 Z" fill="#FFC83D" stroke="#9E6E0B" strokeWidth="1" />
          <circle cx="68" cy="160" r="3.5" fill="#FF2E88" />
          <circle cx="172" cy="160" r="3.5" fill="#FF2E88" />
          {/* Silk saree pallu & blouse */}
          <path d="M14 280 L58 188 H182 L226 280 Z" fill="#FF2E88" stroke="#FFC83D" strokeWidth="4" />
          <path d="M22 280 L98 184 L148 184 L82 280 Z" fill="#9E0B41" stroke="#FFE499" strokeWidth="3" />
          {/* Gold haar necklace */}
          <path d="M84 188 Q120 220 156 188" fill="none" stroke="#FFC83D" strokeWidth="4" />
          <circle cx="120" cy="204" r="5" fill="#FF2E88" stroke="#FFE499" strokeWidth="1.5" />
          {/* Warm face */}
          <ellipse cx="120" cy="120" rx="50" ry="56" fill="#E8AE84" stroke="#8C4B2C" strokeWidth="2" />
          {/* Sleek parted dark hair */}
          <path d="M70 112 C68 62, 172 62, 170 112 C156 80, 134 78, 120 82 C106 78, 84 80, 70 112 Z" fill="#1E1418" />
          {/* Sindoor maang */}
          <path d="M120 68 V84" stroke="#C62828" strokeWidth="3.5" strokeLinecap="round" />
          {/* Iconic big maroon bindi */}
          <circle cx="120" cy="96" r="6.5" fill="#9E0B22" stroke="#FFC83D" strokeWidth="1.2" />
          {/* Raised judgmental eyebrows */}
          <path d="M84 108 Q98 98 110 108" fill="none" stroke="#1E1418" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M130 105 Q144 92 158 106" fill="none" stroke="#1E1418" strokeWidth="3.8" strokeLinecap="round" />
          {/* Spectacles peering over nose */}
          <rect x="82" y="114" width="32" height="19" rx="7" fill="rgba(255,255,255,0.22)" stroke="#FFC83D" strokeWidth="2.6" />
          <rect x="126" y="114" width="32" height="19" rx="7" fill="rgba(255,255,255,0.22)" stroke="#FFC83D" strokeWidth="2.6" />
          <line x1="114" y1="122" x2="126" y2="122" stroke="#FFC83D" strokeWidth="2.6" />
          {/* Side-eye pupils */}
          <circle cx="101" cy="121" r="4" fill="#1E1418" />
          <circle cx="145" cy="121" r="4" fill="#1E1418" />
          {/* Knowing matchmaker pursed smirk */}
          <path d="M104 152 Q120 158 136 149" fill="none" stroke="#8E1032" strokeWidth="3.2" strokeLinecap="round" />
          {/* Raised teacup! */}
          <g transform="translate(154 202)">
            <rect x="6" y="14" width="36" height="28" rx="6" fill="#FFF4E0" stroke="#D99B16" strokeWidth="2.2" />
            <path d="M42 20 C52 20 52 34 42 34" fill="none" stroke="#D99B16" strokeWidth="2.8" />
            <ellipse cx="24" cy="44" rx="26" ry="6" fill="#FFC83D" />
            {/* Chai steam curls */}
            <path d="M18 9 Q14 2 20 -4" fill="none" stroke="#FFF4E0" strokeWidth="2" opacity="0.7" />
            <path d="M29 9 Q25 1 31 -5" fill="none" stroke="#FFF4E0" strokeWidth="2" opacity="0.7" />
          </g>
        </svg>
      );

    case 'padosi':
      return (
        <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <StudioBackdrop id="padosi" c1="#065F46" c2="#1E293B" halo="#FDE047" />
          {/* Balcony curtain being peeked around */}
          <path d="M0 0 H76 Q54 118 82 280 H0 Z" fill="#BE123C" stroke="#FFC83D" strokeWidth="3" />
          {/* Parrot-green gossipy saree */}
          <path d="M54 280 L84 196 H196 L232 280 Z" fill="#16A34A" stroke="#FFC83D" strokeWidth="3.5" />
          {/* Face leaning conspiratorially in */}
          <g transform="rotate(-7 136 130)">
            <circle cx="136" cy="120" r="50" fill="#E8AE84" stroke="#8C4B2C" strokeWidth="2" />
            <path d="M88 108 C92 58, 184 58, 186 112 C164 80, 114 78, 88 108 Z" fill="#1F2937" />
            {/* Tiny excited bindi */}
            <circle cx="134" cy="94" r="5" fill="#FF2E88" />
            {/* Giant round gossip glasses */}
            <circle cx="114" cy="118" r="16" fill="rgba(255,255,255,0.28)" stroke="#FFC83D" strokeWidth="3" />
            <circle cx="156" cy="118" r="16" fill="rgba(255,255,255,0.28)" stroke="#FFC83D" strokeWidth="3" />
            <line x1="130" y1="118" x2="140" y2="118" stroke="#FFC83D" strokeWidth="3" />
            {/* Wide shocked/thrilled pupils */}
            <circle cx="114" cy="118" r="5" fill="#0F172A" />
            <circle cx="156" cy="118" r="5" fill="#0F172A" />
            <path d="M98 96 Q114 82 128 96" fill="none" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M142 94 Q158 80 172 96" fill="none" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
            {/* Whispering "O" smirk */}
            <ellipse cx="134" cy="150" rx="11" ry="8" fill="#991B1B" />
            <ellipse cx="134" cy="152" rx="7" ry="4" fill="#F9A8D4" />
          </g>
          {/* Hand cupped to whisper with shiny red/gold bangles */}
          <g transform="translate(150 156)">
            <path d="M16 42 C8 22, 24 8, 36 16 L46 42 Z" fill="#E8AE84" stroke="#8C4B2C" strokeWidth="2" />
            <rect x="20" y="38" width="28" height="6" rx="3" fill="#FF2E88" />
            <rect x="20" y="45" width="28" height="6" rx="3" fill="#FFC83D" />
          </g>
          {/* Floating tea cup whisper icon */}
          <circle cx="48" cy="110" r="18" fill="#FFF4E0" stroke="#FFC83D" strokeWidth="2" />
          <text x="48" y="116" textAnchor="middle" fill="#BE123C" fontSize="14" fontWeight="bold" fontFamily="serif">PSST</text>
        </svg>
      );

    default:
      return null;
  }
}

export function ProfileArt({
  profileKey,
  photoDataUrl,
  imageUrl,
  name,
  gotra = 'Windows',
  className = 'w-full h-full',
  alt,
}: ProfileArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (photoDataUrl) {
    return (
      <img
        src={photoDataUrl}
        alt={alt ?? `${name} portrait`}
        className={`object-cover object-center ${className}`}
      />
    );
  }

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt ?? `${name} portrait`}
        onError={() => setImgFailed(true)}
        className={`object-cover object-center ${className}`}
      />
    );
  }

  const normalizedKey = (profileKey ?? '').toLowerCase();
  const bespoke = renderBespokePortrait(normalizedKey);
  if (bespoke) {
    return (
      <div className={`overflow-hidden ${className}`} role="img" aria-label={alt ?? `${name} portrait`}>
        {bespoke}
      </div>
    );
  }

  // Charming golden-halo vintage laptop silhouette keyed by gotra + initials
  const [c1, c2, accent] = GOTRA_BACKDROPS[gotra] ?? GOTRA_BACKDROPS.Windows;
  const initials = getInitials(name);
  const safeId = `gotra-${gotra.replace(/\W+/g, '').toLowerCase()}-${initials.toLowerCase()}`;

  return (
    <div className={`overflow-hidden ${className}`} role="img" aria-label={alt ?? `${name} portrait`}>
      <svg viewBox="0 0 240 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <StudioBackdrop id={safeId} c1={c1} c2={c2} halo={accent} />
        {/* Vintage laptop shoulders */}
        <path d="M24 280 L66 206 H174 L216 280 Z" fill="#5B0A1E" stroke={accent} strokeWidth="3.5" />
        {/* Laptop display screen */}
        <rect x="44" y="66" width="152" height="104" rx="12" fill="#1F2937" stroke={accent} strokeWidth="3.5" />
        <rect x="54" y="76" width="132" height="84" rx="6" fill="#FFF4E0" />
        {/* Cute smiling eyes + bindi */}
        <circle cx="120" cy="92" r="4.5" fill="#FF2E88" />
        <circle cx="96" cy="112" r="6" fill="#3D0513" />
        <circle cx="144" cy="112" r="6" fill="#3D0513" />
        <path d="M104 130 Q120 144 136 130" fill="none" stroke="#3D0513" strokeWidth="3.2" strokeLinecap="round" />
        {/* Keyboard base */}
        <polygon points="44,170 196,170 212,208 28,208" fill="#334155" stroke={accent} strokeWidth="2.5" />
        <line x1="66" y1="184" x2="174" y2="184" stroke="#94A3B8" strokeWidth="3" strokeDasharray="8 4" />
        {/* Monogram gold seal */}
        <circle cx="120" cy="242" r="24" fill="#3D0513" stroke="#FFC83D" strokeWidth="2.5" />
        <text
          x="120"
          y="249"
          textAnchor="middle"
          fill="#FFE499"
          fontSize="18"
          fontWeight="bold"
          fontFamily="Georgia, serif"
        >
          {initials}
        </text>
      </svg>
    </div>
  );
}
