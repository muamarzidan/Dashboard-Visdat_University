import { Info, AlertTriangle } from 'lucide-react';


export function InsightCallout({ title, children, tone = 'info' }) {
  const styles =
    tone === 'warning'
      ? 'bg-amber-50/80 border-amber-200 text-amber-950 dark:bg-amber-950/30 dark:border-amber-800/60 dark:text-amber-100'
      : 'bg-slate-50 border-slate-200 text-slate-800 dark:bg-slate-900/70 dark:border-slate-800 dark:text-slate-200';

  const Icon = tone === 'warning' ? AlertTriangle : Info;
  const iconColor =
    tone === 'warning'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-teal-700 dark:text-teal-400';

  return (
    <div className={`rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${styles}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
        <div className="space-y-1">
          {title && <p className="font-semibold">{title}</p>}
          <div className="text-slate-600 dark:text-slate-300">{children}</div>
        </div>
      </div>
    </div>
  );
}
