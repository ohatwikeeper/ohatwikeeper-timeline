/** 件数の横並び。区切りは罫線だけにする。 */
export function Stats({ items }: { items: { label: string; value: number | string | null }[] }) {
  return (
    <dl className="grid auto-cols-fr grid-flow-col divide-x divide-border border-y border-border">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 px-1 pb-2 pt-3 text-center">
          <dt className="text-[11px] leading-4 text-tertiary">{item.label}</dt>
          <dd className="truncate text-base font-bold leading-6 tabular-nums sm:text-lg">
            {item.value === null ? '—' : Number(item.value).toLocaleString()}
          </dd>
        </div>
      ))}
    </dl>
  );
}
