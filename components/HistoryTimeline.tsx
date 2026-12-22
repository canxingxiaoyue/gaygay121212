'use client';

import { useEditorStore } from '@/lib/store';
import { Clock } from 'lucide-react';

export function HistoryTimeline() {
  const history = useEditorStore((state) => state.history);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700">
      <div className="flex items-center gap-2 mb-3">
        <Clock size={16} className="text-slate-600 dark:text-slate-400" />
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm">History</h3>
      </div>

      <div className="max-h-48 overflow-y-auto space-y-2">
        {history.length === 0 ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
            No history yet
          </div>
        ) : (
          history.slice(0, 20).map((entry, idx) => (
            <div
              key={entry.id}
              className="text-xs p-2 rounded bg-slate-50 dark:bg-slate-700 border-l-2 border-blue-500 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {entry.action}
                </div>
                <div className="text-slate-500 dark:text-slate-400 text-xs">
                  {formatTime(entry.timestamp)}
                </div>
              </div>
              <div className="text-slate-600 dark:text-slate-400 mt-1">
                {entry.description}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Rows: {entry.rowCount} | Chars: {entry.characterCount}
              </div>
            </div>
          ))
        )}
      </div>

      {history.length > 20 && (
        <div className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2 pt-2 border-t dark:border-slate-600">
          +{history.length - 20} more entries
        </div>
      )}
    </div>
  );
}
