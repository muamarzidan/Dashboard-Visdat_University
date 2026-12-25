export function SectionHeader({ id, title, rightSlot }) {
  return (
    <div
      id={id}
      className="scroll-mt-24 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-3.5"
    >
      <div className="max-w-3xl">
        <h2 className="apple-heading font-bold text-[#1D1D1F] dark:text-[#F5F5F7]">
          {title}
        </h2>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  );
}

