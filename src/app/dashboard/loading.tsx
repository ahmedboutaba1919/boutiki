export default function DashboardLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-8 w-48 rounded-xl bg-slate-200/80" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white border border-border/70 p-5" />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-white border border-border/70" />
    </div>
  );
}
