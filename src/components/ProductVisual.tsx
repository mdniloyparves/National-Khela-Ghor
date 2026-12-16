import {useState} from 'react';
import {VisualType} from '../types/store';

interface ProductVisualProps {
  visual: VisualType;
  className?: string;
}

function StudioFallback({alt}: {alt: string}) {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center"
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 64 64"
        className="mb-2 h-12 w-12 text-slate-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="32" cy="32" r="22" />
        <path d="M16 32h32M32 10c6 8 6 36 0 44M32 10c-6 8-6 36 0 44" />
      </svg>
      <span className="text-xs font-medium text-slate-500 line-clamp-2 max-w-[180px]">
        {alt}
      </span>
    </div>
  );
}

function StudioIllustration({
  variant,
  alt,
}: {
  variant: Extract<VisualType, {kind: 'studio-svg'}>['variant'];
  alt: string;
}) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-slate-100 to-slate-200/80 p-5"
      role="img"
      aria-label={alt}
    >
      {variant === 'racket-carbon-speed' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="206" rx="74" ry="8" fill="#CBD5E1" opacity="0.55" />
          <g transform="rotate(-32 160 120)">
            <ellipse
              cx="160"
              cy="76"
              rx="42"
              ry="54"
              stroke="#0F172A"
              strokeWidth="7"
              fill="#FFFFFF"
              fillOpacity="0.45"
            />
            <ellipse
              cx="160"
              cy="76"
              rx="42"
              ry="54"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeDasharray="24 18 12 20"
            />
            {/* String grid */}
            <path
              d="M132 48v56M141 34v84M150 26v100M160 24v104M170 26v100M179 34v84M188 48v56"
              stroke="#64748B"
              strokeWidth="1"
              opacity="0.7"
            />
            <path
              d="M124 52h72M120 64h80M118 76h84M120 88h80M124 100h72M132 112h56"
              stroke="#64748B"
              strokeWidth="1"
              opacity="0.7"
            />
            {/* T-joint & Shaft */}
            <path d="M153 128l7 10 7-10" stroke="#0F172A" strokeWidth="4" />
            <rect x="157" y="136" width="6" height="58" rx="3" fill="#0F172A" />
            <rect x="157" y="148" width="6" height="14" fill="#F97316" />
            {/* Grip */}
            <rect x="154" y="194" width="12" height="40" rx="4" fill="#0F172A" />
            <path d="M154 202l12 6M154 212l12 6M154 222l12 6" stroke="#10B981" strokeWidth="2" />
          </g>
        </svg>
      )}

      {variant === 'racket-aluminum-pair' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="208" rx="90" ry="8" fill="#CBD5E1" opacity="0.55" />
          {/* Racket 1 */}
          <g transform="translate(-22, 0) rotate(-18 160 120)">
            <ellipse cx="160" cy="76" rx="36" ry="48" stroke="#0F172A" strokeWidth="6" fill="#FFFFFF" fillOpacity="0.4" />
            <ellipse cx="160" cy="76" rx="36" ry="48" stroke="#10B981" strokeWidth="2" strokeDasharray="18 22" />
            <path d="M138 42v68M149 32v88M160 28v96M171 32v88M182 42v68" stroke="#94A3B8" strokeWidth="1" />
            <path d="M126 56h68M124 76h72M126 96h68" stroke="#94A3B8" strokeWidth="1" />
            <rect x="157.5" y="124" width="5" height="60" fill="#334155" />
            <rect x="155" y="184" width="10" height="34" rx="3" fill="#10B981" />
          </g>
          {/* Racket 2 */}
          <g transform="translate(26, 4) rotate(22 160 120)">
            <ellipse cx="160" cy="76" rx="36" ry="48" stroke="#0F172A" strokeWidth="6" fill="#FFFFFF" fillOpacity="0.4" />
            <ellipse cx="160" cy="76" rx="36" ry="48" stroke="#F97316" strokeWidth="2" strokeDasharray="18 22" />
            <path d="M138 42v68M149 32v88M160 28v96M171 32v88M182 42v68" stroke="#94A3B8" strokeWidth="1" />
            <path d="M126 56h68M124 76h72M126 96h68" stroke="#94A3B8" strokeWidth="1" />
            <rect x="157.5" y="124" width="5" height="60" fill="#334155" />
            <rect x="155" y="184" width="10" height="34" rx="3" fill="#F97316" />
          </g>
        </svg>
      )}

      {variant === 'shuttle-duck-nylon' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="202" rx="88" ry="9" fill="#CBD5E1" opacity="0.55" />
          {/* Tube */}
          <rect x="190" y="54" width="56" height="142" rx="8" fill="#0F172A" />
          <rect x="190" y="74" width="56" height="16" fill="#10B981" />
          <rect x="190" y="90" width="56" height="5" fill="#F97316" />
          <rect x="187" y="46" width="62" height="12" rx="4" fill="#334155" />
          {/* Nylon Yellow Shuttle */}
          <g transform="translate(86, 108) rotate(-25)">
            <path d="M0 0L-22 -52H22L0 0Z" fill="#FACC15" fillOpacity="0.7" stroke="#EAB308" strokeWidth="2" />
            <path d="M-16 -38h32M-11 -24h22M-6 -12h12" stroke="#CA8A04" strokeWidth="1.2" />
            <path d="M-8 0a8 8 0 0 0 16 0Z" fill="#0F172A" />
          </g>
          {/* Duck Feather Shuttle */}
          <g transform="translate(140, 148) rotate(-8)">
            <path d="M0 0L-24 -56H24L0 0Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
            <path d="M-15 -56L-3 0M-5 -56L-1 0M5 -56L1 0M15 -56L3 0" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="-9" y="-8" width="18" height="6" rx="2" fill="#0F172A" />
            <path d="M-9 -2a9 10 0 0 0 18 0Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          </g>
        </svg>
      )}

      {variant === 'net-overgrip' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="204" rx="95" ry="8" fill="#CBD5E1" opacity="0.55" />
          {/* Folded Tournament Net Frame */}
          <rect x="52" y="54" width="140" height="96" rx="4" fill="#FFFFFF" fillOpacity="0.65" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="52" y="54" width="140" height="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <path d="M52 84h140M52 100h140M52 116h140M52 132h140" stroke="#475569" strokeWidth="1.2" />
          <path d="M72 68v82M92 68v82M112 68v82M132 68v82M152 68v82M172 68v82" stroke="#475569" strokeWidth="1.2" />
          {/* 3 Overgrip Rolls */}
          <g transform="translate(216, 128)">
            <circle cx="24" cy="0" r="24" fill="#10B981" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="24" cy="0" r="9" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
            <circle cx="44" cy="34" r="24" fill="#F97316" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="44" cy="34" r="9" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
            <circle cx="4" cy="38" r="24" fill="#0F172A" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="4" cy="38" r="9" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
          </g>
        </svg>
      )}

      {variant === 'bat-kashmir-willow' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="206" rx="88" ry="8" fill="#CBD5E1" opacity="0.55" />
          <g transform="rotate(-38 160 124)">
            {/* Blade */}
            <rect x="136" y="72" width="48" height="128" rx="6" fill="#E7C9A2" stroke="#78350F" strokeWidth="2.5" />
            {/* Straight Wood Grains */}
            <path d="M145 76v120M153 74v122M161 74v122M169 74v122M176 76v120" stroke="#B45309" strokeWidth="1" opacity="0.45" />
            {/* Toe Guard */}
            <path d="M136 188h48v8a6 6 0 0 1-6 6h-36a6 6 0 0 1-6-6v-8Z" fill="#0F172A" />
            {/* Branding chevron */}
            <path d="M140 120l20-12 20 12v14l-20-12-20 12v-14Z" fill="#10B981" />
            <path d="M140 138l20-12 20 12v8l-20-12-20 12v-8Z" fill="#0F172A" />
            {/* Handle */}
            <rect x="153" y="18" width="14" height="56" rx="4" fill="#0F172A" />
            <path d="M153 28h14M153 38h14M153 48h14M153 58h14" stroke="#10B981" strokeWidth="2" />
          </g>
        </svg>
      )}

      {variant === 'bat-junior-kids' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="202" rx="76" ry="8" fill="#CBD5E1" opacity="0.55" />
          <g transform="translate(-14, 0) rotate(-28 160 125)">
            <rect x="140" y="82" width="40" height="104" rx="5" fill="#F1D5B0" stroke="#92400E" strokeWidth="2.5" />
            <path d="M142 122l18-10 18 10v12l-18-10-18 10v-12Z" fill="#F97316" />
            <rect x="154" y="34" width="12" height="50" rx="4" fill="#0F172A" />
            <path d="M154 44h12M154 54h12M154 64h12" stroke="#F97316" strokeWidth="2" />
          </g>
          {/* Soft Practice Ball */}
          <circle cx="212" cy="166" r="24" fill="#10B981" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M192 156c12 10 28 10 40 0M192 176c12-10 28-10 40 0" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="3 3" />
        </svg>
      )}

      {variant === 'balls-tape-tennis' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="198" rx="92" ry="9" fill="#CBD5E1" opacity="0.55" />
          {/* Yellow Tennis Ball 1 */}
          <circle cx="110" cy="148" r="34" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M84 128c16 14 36 14 52 0M84 168c16-14 36-14 52 0" stroke="#FFFFFF" strokeWidth="3" />
          {/* Red Tape Tennis Ball */}
          <circle cx="176" cy="138" r="36" fill="#EF4444" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M148 118c18 14 38 14 56 0M148 158c18-14 38-14 56 0" stroke="#FFFFFF" strokeWidth="3" />
          {/* Taped Half-Wrap Detail */}
          <circle cx="222" cy="164" r="28" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M196 154h52v18h-52z" fill="#0F172A" opacity="0.88" />
          {/* Tape Roll */}
          <circle cx="102" cy="76" r="20" fill="#0F172A" />
          <circle cx="102" cy="76" r="9" fill="#F1F5F9" />
        </svg>
      )}

      {variant === 'balls-leather-cork' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="198" rx="88" ry="9" fill="#CBD5E1" opacity="0.55" />
          {/* 4-Piece Red Leather Ball */}
          <circle cx="122" cy="136" r="42" fill="#991B1B" stroke="#450A0A" strokeWidth="2.5" />
          <path d="M96 102c16 22 16 46 0 68M104 100c16 24 16 48 0 72" stroke="#FEF3C7" strokeWidth="2.5" strokeDasharray="4 3" />
          {/* Cork Ball */}
          <circle cx="204" cy="154" r="30" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <path d="M188 130c10 16 10 32 0 48" stroke="#FEF3C7" strokeWidth="2" strokeDasharray="3 3" />
          {/* Poly Practice Ball */}
          <circle cx="216" cy="88" r="24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M204 68c8 12 8 28 0 40" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="3 3" />
        </svg>
      )}

      {variant === 'cricket-helmet' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="198" rx="80" ry="8" fill="#CBD5E1" opacity="0.55" />
          <path d="M100 130c0-44 30-74 72-74s68 28 68 68v26h-26l-18-16H100v-4Z" fill="#0F172A" />
          <path d="M96 130h56l-12 10H90z" fill="#10B981" />
          <path d="M104 140v34c0 8 10 14 26 14h24" stroke="#64748B" strokeWidth="4" />
          <path d="M104 152h46M104 164h46M120 140v46M138 140v46" stroke="#94A3B8" strokeWidth="2.5" />
        </svg>
      )}

      {variant === 'football-stitched' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="202" rx="72" ry="9" fill="#CBD5E1" opacity="0.55" />
          <circle cx="160" cy="120" r="68" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          {/* Classic 32-panel pentagons */}
          <polygon points="160,94 185,112 175,141 145,141 135,112" fill="#0F172A" />
          <path d="M160 94V54M185 112l38-12M175 141l24 32M145 141l-24 32M135 112L97 100" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="160,52 184,60 174,72 146,72 136,60" fill="#10B981" />
          <polygon points="224,98 228,124 214,132 204,114 212,96" fill="#0F172A" />
          <polygon points="96,98 92,124 106,132 116,114 108,96" fill="#0F172A" />
          <polygon points="184,182 206,166 196,154 176,164 176,178" fill="#F97316" />
          <polygon points="136,182 114,166 124,154 144,164 144,178" fill="#0F172A" />
        </svg>
      )}

      {variant === 'turf-boots-shinguards' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="202" rx="94" ry="8" fill="#CBD5E1" opacity="0.55" />
          {/* Turf Boot Profile */}
          <path
            d="M54 170h136c12 0 18-8 16-18-3-14-24-22-44-28l-28-34c-6-6-14-4-22 2l-18 14c-14-8-26-2-34 12-6 12-8 30-6 52Z"
            fill="#0F172A"
          />
          <path d="M54 170h152v8H54v-8Z" fill="#10B981" />
          {/* Micro Turf Studs */}
          <path d="M62 178v6M78 178v6M94 178v6M110 178v6M142 178v6M158 178v6M174 178v6M190 178v6" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          {/* Laces & Accent */}
          <path d="M122 104l22 16M116 112l22 16M110 120l22 16" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
          {/* Shin Guard */}
          <g transform="translate(212, 68)">
            <rect x="0" y="0" width="54" height="114" rx="22" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
            <rect x="10" y="16" width="34" height="82" rx="14" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="2" />
            <rect x="-4" y="28" width="62" height="12" rx="4" fill="#0F172A" />
            <rect x="-4" y="74" width="62" height="12" rx="4" fill="#0F172A" />
          </g>
        </svg>
      )}

      {variant === 'air-pump' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="202" rx="76" ry="8" fill="#CBD5E1" opacity="0.55" />
          <rect x="142" y="64" width="36" height="124" rx="8" fill="#0F172A" />
          <rect x="142" y="94" width="36" height="22" fill="#10B981" />
          <rect x="155" y="34" width="10" height="30" fill="#94A3B8" />
          <rect x="124" y="26" width="72" height="12" rx="6" fill="#F97316" />
          <path d="M160 188v14h32" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {variant === 'combo-badminton' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="206" rx="108" ry="8" fill="#CBD5E1" opacity="0.55" />
          {/* Net background */}
          <rect x="154" y="64" width="112" height="72" rx="4" fill="#FFFFFF" fillOpacity="0.65" stroke="#0F172A" strokeWidth="2" />
          <rect x="154" y="64" width="112" height="10" fill="#0F172A" />
          <path d="M154 88h112M154 104h112M154 120h112M174 74v62M194 74v62M214 74v62M234 74v62M254 74v62" stroke="#64748B" strokeWidth="1" />
          {/* Feather Tube */}
          <rect x="198" y="88" width="44" height="106" rx="6" fill="#0F172A" />
          <rect x="198" y="106" width="44" height="14" fill="#10B981" />
          <rect x="198" y="120" width="44" height="4" fill="#F97316" />
          {/* Carbon Racket */}
          <g transform="translate(-44, 4) rotate(-26 150 120)">
            <ellipse cx="150" cy="76" rx="36" ry="48" stroke="#0F172A" strokeWidth="6" fill="#FFFFFF" fillOpacity="0.45" />
            <ellipse cx="150" cy="76" rx="36" ry="48" stroke="#10B981" strokeWidth="2" strokeDasharray="20 18" />
            <path d="M128 46v60M139 32v88M150 28v96M161 32v88M172 46v60" stroke="#64748B" strokeWidth="1" />
            <path d="M118 58h64M114 76h72M118 94h64" stroke="#64748B" strokeWidth="1" />
            <rect x="147" y="124" width="6" height="54" fill="#0F172A" />
            <rect x="145" y="178" width="10" height="34" rx="3" fill="#F97316" />
          </g>
        </svg>
      )}

      {variant === 'combo-cricket' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="204" rx="102" ry="8" fill="#CBD5E1" opacity="0.55" />
          {/* Tape Tennis Bat */}
          <g transform="translate(-26, 0) rotate(-32 150 120)">
            <rect x="128" y="68" width="46" height="122" rx="6" fill="#E7C9A2" stroke="#78350F" strokeWidth="2.5" />
            <path d="M132 114l19-10 19 10v14l-19-10-19 10v-14Z" fill="#10B981" />
            <rect x="145" y="18" width="12" height="52" rx="4" fill="#0F172A" />
            <path d="M145 28h12M145 38h12M145 48h12" stroke="#F97316" strokeWidth="2" />
          </g>
          {/* 3 Tape Tennis Balls */}
          <circle cx="192" cy="148" r="24" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M174 134c12 10 24 10 36 0M174 162c12-10 24-10 36 0" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="238" cy="158" r="24" fill="#EF4444" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M220 144c12 10 24 10 36 0M220 172c12-10 24-10 36 0" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="216" cy="110" r="22" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="195" y="102" width="42" height="14" fill="#0F172A" opacity="0.88" />
        </svg>
      )}

      {variant === 'combo-football' && (
        <svg viewBox="0 0 320 240" className="h-full w-full max-h-[210px]" fill="none">
          <ellipse cx="160" cy="204" rx="104" ry="8" fill="#CBD5E1" opacity="0.55" />
          {/* Match Football */}
          <circle cx="116" cy="128" r="54" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <polygon points="116,106 136,120 128,144 104,144 96,120" fill="#0F172A" />
          <path d="M116 106V74M136 120l30-10M128 144l18 26M104 144l-18 26M96 120l-30-10" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="116,74 134,80 126,90 106,90 98,80" fill="#10B981" />
          {/* Keeper Glove */}
          <g transform="translate(184, 72)">
            <rect x="6" y="34" width="52" height="62" rx="12" fill="#0F172A" />
            <rect x="12" y="8" width="11" height="32" rx="5.5" fill="#F97316" />
            <rect x="26" y="2" width="11" height="36" rx="5.5" fill="#F97316" />
            <rect x="40" y="10" width="11" height="30" rx="5.5" fill="#F97316" />
            <rect x="-8" y="48" width="22" height="12" rx="6" transform="rotate(-25 -8 48)" fill="#F97316" />
            <rect x="10" y="90" width="44" height="14" rx="4" fill="#10B981" />
          </g>
          {/* Pump */}
          <rect x="260" y="64" width="16" height="114" rx="5" fill="#334155" />
          <rect x="252" y="54" width="32" height="8" rx="4" fill="#F97316" />
        </svg>
      )}
    </div>
  );
}

export function ProductVisual({visual, className = ''}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden bg-slate-100 ${className}`}
    >
      {visual.kind === 'photo' && !imgError ? (
        <img
          src={visual.src}
          alt={visual.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : visual.kind === 'studio-svg' ? (
        <StudioIllustration variant={visual.variant} alt={visual.alt} />
      ) : (
        <StudioFallback alt={visual.alt} />
      )}
    </div>
  );
}
