type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  dot?: boolean;
  size?: 'sm' | 'md';
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: 'bg-profit/10 text-profit border-profit/20',
  error: 'bg-loss/10 text-loss border-loss/20',
  warning: 'bg-warning/10 text-warning border-warning/20',
  info: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
  neutral: 'bg-surface-700 text-surface-300 border-surface-600',
};

const DOT_STYLES: Record<BadgeVariant, string> = {
  success: 'bg-profit', error: 'bg-loss', warning: 'bg-warning', info: 'bg-brand-400', neutral: 'bg-surface-400',
};

export default function Badge({ label, variant = 'neutral', dot = false, size = 'sm' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-medium
      ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}
      ${VARIANT_STYLES[variant]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_STYLES[variant]}`} />}
      {label}
    </span>
  );
}
