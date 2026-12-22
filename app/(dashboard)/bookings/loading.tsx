export default function Loading() {
  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-16 pt-8 lg:pl-[34px] lg:pr-10" aria-busy="true" aria-label="Loading">
      <div className="skeleton space-y-6">
        <div className="h-7 w-44 rounded-lg bg-line" /><div className="h-4 w-80 max-w-full rounded bg-soft" />
        <div className="grid grid-cols-2 gap-6 xl:grid-cols-4">{[1, 2, 3, 4].map((n) => <div key={n} className="h-[134px] rounded-lg bg-soft" />)}</div>
        <div className="h-[200px] rounded-2xl bg-soft" /><div className="h-[170px] rounded-2xl bg-soft" />
      </div>
    </main>
  );
}
