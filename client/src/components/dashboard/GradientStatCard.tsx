const WAVE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 1440 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='%23ffffff' fill-opacity='0.15' d='M0,64 C360,120 720,0 1080,64 C1260,96 1380,80 1440,64 L1440,120 L0,120 Z'/%3E%3C/svg%3E")`;

export const STAT_GRADIENTS = {
  violet: { from: '#8b5cf6', to: '#6d28d9' },
  amber: { from: '#d97706', to: '#92400e' },
  indigo: { from: '#4338ca', to: '#1e1b4b' },
  sky: { from: '#38bdf8', to: '#0284c7' },
  emerald: { from: '#10b981', to: '#047857' },
  fuchsia: { from: '#e879f9', to: '#a21caf' },
  blue: { from: '#2563eb', to: '#1e3a8a' },
  teal: { from: '#14b8a6', to: '#0f766e' },
  orange: { from: '#f97316', to: '#dc2626' },
  gold: { from: '#fbbf24', to: '#ca8a04' },
  rose: { from: '#fb7185', to: '#ec4899' },
  red: { from: '#ef4444', to: '#b91c1c' },
} as const;

export type StatGradientKey = keyof typeof STAT_GRADIENTS;

export interface StatCardItem {
  label: string;
  value: string | number;
  gradient: StatGradientKey;
}

export default function GradientStatCard({ label, value, gradient }: StatCardItem) {
  const { from, to } = STAT_GRADIENTS[gradient];

  return (
    <div
      className="relative overflow-hidden rounded-xl shadow-md min-h-[120px] flex flex-col justify-between p-5 text-white"
      style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: WAVE_SVG,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'bottom',
          backgroundSize: 'cover',
        }}
        aria-hidden
      />
      <p className="relative z-10 text-xs sm:text-sm font-medium text-white/95 leading-snug pr-2">{label}</p>
      <p className="relative z-10 text-3xl sm:text-4xl font-bold tracking-tight mt-3 text-white drop-shadow-sm">
        {value}
      </p>
    </div>
  );
}
