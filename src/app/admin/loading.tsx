export default function AdminLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-8 w-48 bg-slate-200 rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-white rounded-3xl border border-slate-200 p-5" />
        ))}
      </div>
      <div className="h-72 bg-white rounded-3xl border border-slate-200" />
    </div>
  );
}
