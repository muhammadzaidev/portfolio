export default function Loading() {
  return (
    <div className="grid gap-6" aria-busy>
      <p className="sr-only">Loading...</p>
      <div className="h-9 w-64 animate-pulse rounded-lg bg-fg/7" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-fg/5" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl bg-fg/5" />
    </div>
  );
}
