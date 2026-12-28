import { useState, useMemo } from 'react';
import { Search, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import SentimentBadge from './SentimentBadge';
import { downloadCsv } from '../utils/csv';

const SENTIMENT_COLUMNS = new Set([
  'Aspect Sentiment',
  'Overall Sentiment',
  'aspect_sentiment',
  'overall_sentiment',
  'sentiment',
  'original_sentiment',
  'corrected_sentiment',
]);

export default function DataTable({
  rows = [],
  columns,
  searchable = true,
  searchPlaceholder = 'Search records...',
  pageSize = 10,
  csvFilename,
  renderActions,
  emptyMessage = 'No records to display.',
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const cols = useMemo(() => {
    if (columns && columns.length > 0) return columns;
    if (rows.length > 0) return Object.keys(rows[0]);
    return [];
  }, [columns, rows]);

  const filtered = useMemo(() => {
    if (!query.trim()) return rows;
    const q = query.toLowerCase();
    return rows.filter((row) =>
      cols.some((col) => {
        const val = row[col];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      })
    );
  }, [rows, cols, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const handleQueryChange = (e) => {
    setQuery(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-3">
      {(searchable || csvFilename) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {searchable ? (
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={handleQueryChange}
                placeholder={searchPlaceholder}
                className="input-field pl-10 py-2"
              />
            </div>
          ) : (
            <div />
          )}

          {csvFilename && rows.length > 0 && (
            <button
              type="button"
              onClick={() => downloadCsv(filtered, csvFilename)}
              className="btn-secondary text-xs py-2"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({filtered.length})
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-10 text-sm text-slate-400 border border-dashed border-white/10 rounded-xl">
          {emptyMessage}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-white/[0.04] border-b border-white/[0.08]">
                {cols.map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-xs font-semibold text-slate-300 whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
                {renderActions && (
                  <th className="px-4 py-3 text-xs font-semibold text-slate-300 text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {paged.map((row, idx) => (
                <tr key={idx} className="hover:bg-white/[0.03] transition-colors">
                  {cols.map((col) => {
                    const val = row[col];
                    const isSentiment = SENTIMENT_COLUMNS.has(col);
                    const isNumber = typeof val === 'number';
                    return (
                      <td
                        key={col}
                        className={`px-4 py-3 text-slate-300 align-top ${
                          isNumber ? 'tabular-nums font-medium text-slate-200' : ''
                        }`}
                      >
                        {isSentiment ? (
                          <SentimentBadge sentiment={val} />
                        ) : isNumber && !Number.isInteger(val) ? (
                          val.toFixed(3)
                        ) : (
                          <span className="line-clamp-3 max-w-md block">
                            {val === null || val === undefined || val === '' ? '—' : String(val)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {renderActions && (
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {renderActions(row)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
          <span>
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 tabular-nums">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
