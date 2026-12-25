export function SectionHeader({ id, title, description, badge, rightSlot }) {
  return (
    <div
      id={id}
      className="scroll-mt-24 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-4 border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-900 dark:text-slate-50">
            {title}
          </h2>
          {/* {badge && (
            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/80">
              {badge}
            </span>
          )} */}
        </div>
        {/* {description && (
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>
        )} */}
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  );
}
