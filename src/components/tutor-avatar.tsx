import { useEffect, useId, useRef } from "react";

import { PRESETS, STATUS_LABEL, type AvatarConfig, type AvatarStatus, type HairStyle } from "@/lib/avatar";

type Props = { config: AvatarConfig; status: AvatarStatus; speaking: boolean; className?: string };

// Each layer shifts by a different amount as the cursor moves, which gives the portrait its depth.
const layer = (x: number, y: number) => ({
  transform: `translate(calc(var(--ax, 0) * ${x}px), calc(var(--ay, 0) * ${y}px))`,
});

const INK = "#1C1917";
const GOLD = "#F2C14E";
const CLAY = "#C2410C";
const MOUTH = "#5A1F14";

export function TutorAvatar({ config, status, speaking, className }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const preset = PRESETS[config.preset];

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--ax", clamp((e.clientX - (r.left + r.width / 2)) / 420).toFixed(3));
        el.style.setProperty("--ay", clamp((e.clientY - (r.top + r.height * 0.45)) / 420).toFixed(3));
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  const skin = config.skin;
  const skinShade = `color-mix(in oklab, ${skin} 78%, #4A2412)`;
  const outfitShade = `color-mix(in oklab, ${preset.outfit} 82%, #000)`;
  const hijabShade = `color-mix(in oklab, ${preset.hijabColor} 80%, #000)`;
  const hair: HairStyle | "none" = config.hijab ? "none" : preset.hair;
  const lapelFill = config.linangkit ? `url(#lin-${uid})` : outfitShade;
  const arch = "M12 280 V110 C12 50 60 12 120 12 C180 12 228 50 228 110 V280Z";
  const happyEyes = status === "celebrating";

  return (
    <svg
      ref={ref}
      viewBox="0 0 240 280"
      role="img"
      aria-label={`${preset.name}, your tutor — ${STATUS_LABEL[status]}`}
      className={className}
    >
      <defs>
        <pattern id={`lin-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill={INK} />
          <path d="M5 0 L10 5 L5 10 L0 5Z" fill={CLAY} />
          <path d="M5 2.6 L7.4 5 L5 7.4 L2.6 5Z" fill={GOLD} />
          <circle cx="5" cy="5" r="0.9" fill={INK} />
        </pattern>
        <clipPath id={`arch-${uid}`}>
          <path d={arch} />
        </clipPath>
      </defs>

      <path d={arch} fill="var(--secondary)" />
      <g clipPath={`url(#arch-${uid})`}>
        <circle cx="120" cy="118" r="80" fill="var(--terracotta-soft)" className="avatar-layer" style={layer(-3, -2)} />

        {/* Hair that falls behind the shoulders */}
        {(hair === "long" || hair === "bun") && (
          <g className="avatar-layer" style={layer(5, 4)} fill={preset.hairColor}>
            <path d="M64 130 C58 80 90 56 120 56 C150 56 182 80 176 130 C178 170 186 200 178 226 L62 226 C54 200 62 170 64 130Z" />
            {hair === "bun" && <circle cx="120" cy="50" r="17" />}
          </g>
        )}

        {/* Shoulders, shirt and lapels */}
        <g className="avatar-layer" style={layer(2, 1)}>
          <path d="M20 292 C22 236 62 214 100 208 L140 208 C178 214 218 236 220 292Z" fill={preset.outfit} />
          <path d="M100 208 L120 250 L140 208 L132 198 L108 198Z" fill={preset.shirt} />
          <path d="M104 168 h32 v34 c0 12 -32 12 -32 0Z" fill={skinShade} />
          <path d="M100 207 L82 214 L111 268 L120 248Z" fill={lapelFill} />
          <path d="M140 207 L158 214 L129 268 L120 248Z" fill={lapelFill} />
          {config.linangkit && (
            <path d="M100 207 L82 214 L111 268 L120 248Z M140 207 L158 214 L129 268 L120 248Z" fill="none" stroke={GOLD} strokeWidth="1.2" />
          )}
        </g>

        {/* Head */}
        <g className="avatar-layer" style={layer(5, 4)}>
          {config.hijab && (
            <path d="M120 54 C78 54 58 92 60 136 C62 176 46 208 34 240 L206 240 C194 208 178 176 180 136 C182 92 162 54 120 54Z" fill={preset.hijabColor} />
          )}
          {!config.hijab && (
            <g fill={skinShade}>
              <ellipse cx="72" cy="134" rx="7" ry="10" />
              <ellipse cx="168" cy="134" rx="7" ry="10" />
            </g>
          )}
          <path d="M72 122 C72 86 94 70 120 70 C146 70 168 86 168 122 C168 160 148 188 120 188 C92 188 72 160 72 122Z" fill={skin} />

          {hair === "short" && (
            <path d="M70 124 C66 84 92 62 120 62 C148 62 174 84 170 124 C166 104 156 94 140 92 C124 96 100 96 86 92 C78 98 73 108 70 124Z" fill={preset.hairColor} />
          )}
          {hair === "swept" && (
            <path d="M69 126 C62 82 92 56 126 58 C154 60 176 82 171 124 C166 106 160 98 150 92 C130 102 104 98 92 84 C82 94 74 106 69 126Z" fill={preset.hairColor} />
          )}
          {hair === "long" && (
            <path d="M70 126 C68 86 94 64 120 64 C146 64 172 86 170 126 C166 102 148 86 120 84 C92 86 74 102 70 126Z" fill={preset.hairColor} />
          )}
          {hair === "bun" && (
            <path d="M70 126 C68 86 94 64 120 64 C146 64 172 86 170 126 C164 104 150 92 128 88 C112 100 88 100 78 108 C74 112 71 118 70 126Z" fill={preset.hairColor} />
          )}

          {config.hijab && (
            <g>
              <path
                fillRule="evenodd"
                fill={preset.hijabColor}
                d="M60 128 C60 80 90 56 120 56 C150 56 180 80 180 128 C180 178 152 208 120 208 C88 208 60 178 60 128Z M120 84 C99 84 82 102 82 130 C82 160 98 184 120 184 C142 184 158 160 158 130 C158 102 141 84 120 84Z"
              />
              <path d="M83 116 C89 92 105 84 120 84 C135 84 151 92 157 116 C149 100 135 94 120 94 C105 94 91 100 83 116Z" fill={hijabShade} />
              <path d="M92 204 C106 218 134 218 150 202" fill="none" stroke={hijabShade} strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {config.sigah && (
            <g>
              <path d="M92 76 L122 26 L142 74Z" fill={INK} />
              <path d="M118 76 L148 42 L168 84Z" fill="#2E2925" />
              <path d="M122 26 L142 74" stroke={CLAY} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M148 42 L168 84" stroke={GOLD} strokeWidth="2" strokeLinecap="round" />
              <path d="M67 110 C80 84 160 84 173 110 L171 82 C150 60 90 60 69 82Z" fill={INK} />
              <path d="M68 104 C82 80 158 80 172 104 L172 95 C156 73 84 73 68 95Z" fill={`url(#lin-${uid})`} />
              <path d="M68 107 C82 83 158 83 172 107" fill="none" stroke={GOLD} strokeWidth="1.6" />
            </g>
          )}

          {/* Face */}
          <g className="avatar-layer" style={layer(3, 2)}>
            <g
              fill="none"
              stroke={preset.hairColor}
              strokeWidth="3"
              strokeLinecap="round"
              transform={status === "thinking" ? "translate(0 -2)" : undefined}
            >
              <path d="M90 115 Q101 109 111 114" />
              <path d="M129 114 Q139 109 150 115" />
            </g>

            {happyEyes ? (
              <g fill="none" stroke="#2B1D14" strokeWidth="3" strokeLinecap="round">
                <path d="M93 131 Q101 122 109 131" />
                <path d="M131 131 Q139 122 147 131" />
              </g>
            ) : (
              [101, 139].map((cx) => (
                <g key={cx} className="avatar-eye">
                  <ellipse cx={cx} cy="129" rx="8.5" ry="6.5" fill="#FFFFFF" />
                  <g className="avatar-layer" style={layer(2.6, 2)}>
                    <g transform={status === "thinking" ? "translate(2 -2.5)" : undefined}>
                      <circle cx={cx} cy="129" r="4" fill="#2B1D14" />
                      <circle cx={cx - 1.4} cy="127.6" r="1.2" fill="#FFFFFF" />
                    </g>
                  </g>
                </g>
              ))
            )}

            <path d="M119 137 Q116 149 122 151" fill="none" stroke={skinShade} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="91" cy="150" r="8" fill={CLAY} opacity="0.16" />
            <circle cx="149" cy="150" r="8" fill={CLAY} opacity="0.16" />

            {speaking ? (
              <ellipse cx="120" cy="165" rx="9" ry="7" fill={MOUTH} className="avatar-mouth-talk" />
            ) : status === "celebrating" ? (
              <path d="M105 159 Q120 180 135 159Z" fill={MOUTH} />
            ) : status === "thinking" ? (
              <path d="M112 166 Q120 163 128 167" fill="none" stroke={MOUTH} strokeWidth="3" strokeLinecap="round" />
            ) : (
              <path
                d={status === "encouraging" ? "M104 159 Q120 176 136 159" : "M107 161 Q120 172 133 161"}
                fill="none"
                stroke={MOUTH}
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            {preset.glasses === "round" && (
              <g fill="none" stroke="#3A2A20" strokeWidth="2.2">
                <circle cx="101" cy="129" r="13.5" />
                <circle cx="139" cy="129" r="13.5" />
                <path d="M114.5 128 Q120 125 125.5 128" />
              </g>
            )}
            {preset.glasses === "rect" && (
              <g fill="none" stroke={INK} strokeWidth="2.4">
                <rect x="87" y="119" width="27" height="19" rx="5" />
                <rect x="126" y="119" width="27" height="19" rx="5" />
                <path d="M114 127 H126" />
              </g>
            )}
          </g>
        </g>
      </g>
      <path d={arch} fill="none" stroke="var(--border)" strokeWidth="1.5" />

      {status === "thinking" && (
        <g fill="var(--primary)">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={186 + i * 12} cy={40} r="3.5" className="avatar-pulse" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </g>
      )}
      {status === "celebrating" && (
        <g>
          <path d="M34 52 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" fill={CLAY} className="avatar-pulse" />
          <path d="M204 34 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="var(--primary)" className="avatar-pulse" style={{ animationDelay: "0.3s" }} />
          <circle cx="212" cy="84" r="4" fill={GOLD} className="avatar-pulse" style={{ animationDelay: "0.55s" }} />
        </g>
      )}
    </svg>
  );
}
