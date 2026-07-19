export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`admin-card-subtle animate-pulse ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-bg-subtle" />
        <div className="flex-1 space-y-2">
          <div className="h-3 rounded bg-bg-subtle w-2/3" />
          <div className="h-2.5 rounded bg-bg-subtle w-1/3" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="admin-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="admin-table min-w-full text-sm">
          <tbody>
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r} className="border-b border-border/50">
                {Array.from({ length: cols }).map((_, c) => (
                  <td key={c} className="px-6 py-4">
                    <div className="h-3 rounded bg-bg-subtle animate-pulse" style={{ width: `${60 + ((r + c) % 4) * 10}%` }} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
