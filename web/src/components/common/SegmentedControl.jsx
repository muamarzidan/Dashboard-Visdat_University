import { motion } from 'motion/react';

const APPLE_SPRING = {
  type: 'spring',
  bounce: 0,
  duration: 0.34,
};

export function SegmentedControl({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  size = 'sm',
  rounded = 'lg',
  className = '',
}) {
  const isPill = rounded === 'full';
  const containerRadius = isPill ? 'rounded-full' : 'rounded-xl';
  const itemRadius = isPill ? 'rounded-full' : 'rounded-[9px]';
  const padClass = size === 'xs' ? 'px-2.5 py-1 text-[11.5px]' : 'px-3 py-1.5 text-xs';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-center p-[3px] bg-black/[0.055] dark:bg-white/[0.08] border border-black/[0.04] dark:border-white/[0.07] ${containerRadius} ${className}`}
    >
      {options.map((opt) => {
        const active = opt.key === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.key}
            type="button"
            title={opt.title}
            aria-pressed={active}
            onClick={() => onChange(opt.key)}
            className={`relative inline-flex items-center justify-center gap-1.5 font-semibold select-none cursor-pointer apple-press ${itemRadius} ${padClass} ${
              active
                ? opt.activeTextClass || 'text-[#1D1D1F] dark:text-white'
                : 'text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#98989D] dark:hover:text-white'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={APPLE_SPRING}
                className={`absolute inset-0 bg-white dark:bg-[#2C2C2E] shadow-[0_1px_3px_rgba(0,0,0,0.12),0_1px_1px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_4px_rgba(0,0,0,0.45)] ${itemRadius}`}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {Icon && <Icon className="h-3.5 w-3.5 hidden sm:inline shrink-0" />}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
