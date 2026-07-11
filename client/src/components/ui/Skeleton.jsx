export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card">
      <Skeleton className="w-12 h-12 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-16" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>{Array(cols).fill(0).map((_, i) => <th key={i}><Skeleton className="h-4 w-20" /></th>)}</tr>
        </thead>
        <tbody>
          {Array(rows).fill(0).map((_, r) => (
            <tr key={r}>
              {Array(cols).fill(0).map((_, c) => (
                <td key={c}><Skeleton className="h-4 w-full" /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CardSkeleton({ lines = 3 }) {
  return (
    <div className="card p-5 space-y-3">
      {Array(lines).fill(0).map((_, i) => <Skeleton key={i} className={`h-4 ${i === 0 ? 'w-1/2' : i % 2 === 0 ? 'w-full' : 'w-3/4'}`} />)}
    </div>
  );
}
