export function LoadingEdition() {
  return (
    <div className="space-y-6 px-5 py-6 animate-pulse" role="status" aria-label="브리핑 불러오는 중">
      <div className="space-y-3 border border-rule bg-surface p-5">
        <div className="h-3 w-28 bg-surface-muted" />
        <div className="h-7 w-11/12 bg-surface-muted" />
        <div className="h-4 w-full bg-surface-muted" />
        <div className="h-4 w-4/5 bg-surface-muted" />
      </div>
      {[1, 2, 3].map((idx) => (
        <div key={idx} className="space-y-2.5 border-b border-rule pb-5">
          <div className="flex items-center gap-2">
            <div className="h-4 w-16 bg-surface-muted" />
            <div className="h-4 w-12 bg-surface-muted" />
          </div>
          <div className="h-6 w-11/12 bg-surface-muted" />
          <div className="h-4 w-full bg-surface-muted" />
          <div className="h-4 w-2/3 bg-surface-muted" />
        </div>
      ))}
    </div>
  );
}
