import { LOGO_WIDTH, WORDMARK_BASELINE, WORDMARK_PATH, WORDMARK_SCALE, WORDMARK_X } from "./wordmark";

type Props = {
  tone?: "dark" | "light";
  markOnly?: boolean;
  className?: string;
};

const TONES = {
  dark: { fg: "#141210", beacon: "#f2c230" },
  light: { fg: "#ffffff", beacon: "#ffd24a" },
};

export function Logo({ tone = "dark", markOnly = false, className }: Props) {
  const { fg, beacon } = TONES[tone];
  const width = markOnly ? 40 : LOGO_WIDTH;

  return (
    <svg viewBox={`0 0 ${width} 40`} className={className} role="img" aria-label="Huurbaken">
      <g fill="none" stroke={fg} strokeWidth="4.5" strokeLinejoin="miter">
        <path d="M8 3.5V37" />
        <path d="M8 22.5 20 14.5 32 22.5V37" />
      </g>
      <rect x="17.25" y="2.25" width="5.5" height="5.5" transform="rotate(45 20 5)" fill={beacon} />
      {!markOnly && <path transform={`translate(${WORDMARK_X} ${WORDMARK_BASELINE}) scale(${WORDMARK_SCALE})`} fill={fg} d={WORDMARK_PATH} />}
    </svg>
  );
}
