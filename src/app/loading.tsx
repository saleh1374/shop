export default function RootLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-6 animate-pulse">
      <div className="h-44 rounded-3xl bg-slate-200" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-64 rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}
