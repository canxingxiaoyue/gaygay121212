'use client';

import { useState, useCallback } from 'react';
import { useEditorStore } from '@/lib/store';
import { replaceEngine } from '@/lib/replaceEngine';
import { Button } from '@/components/ui/button';
import { Search, X, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchMatch {
  rowId: string;
  column: 'raw' | 'pinyin' | 'meaning' | 'edited' | 'qt' | 'beta';
  text: string;
  matches: number;
}

export function SearchPanel() {
  const rows = useEditorStore((state) => state.rows);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchMatch[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ignoreCase, setIgnoreCase] = useState(true);

  const handleSearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    const matches: SearchMatch[] = [];
    const columns: Array<'raw' | 'pinyin' | 'meaning' | 'edited' | 'qt' | 'beta'> = [
      'raw',
      'pinyin',
      'meaning',
      'edited',
      'qt',
      'beta',
    ];

    rows.forEach((row) => {
      columns.forEach((col) => {
        const text = row[col] || '';
        const found = replaceEngine.findMatches(text, searchTerm, ignoreCase);
        if (found.length > 0) {
          matches.push({
            rowId: row.id,
            column: col,
            text: text,
            matches: found.length,
          });
        }
      });
    });

    setResults(matches);
    setCurrentIndex(0);
  }, [rows, searchTerm, ignoreCase]);

  const handleNext = useCallback(() => {
    if (results.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % results.length);
    }
  }, [results.length]);

  const handlePrev = useCallback(() => {
    if (results.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + results.length) % results.length);
    }
  }, [results.length]);

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 space-y-3">
      <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Search</h3>

      <div className="flex gap-2">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
          placeholder="Search in all columns..."
          className="flex-1 px-3 py-2 text-sm rounded border dark:border-slate-600 dark:bg-slate-700 dark:text-white"
        />
        <Button
          onClick={handleSearch}
          size="sm"
          className="gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <Search size={14} />
          Find
        </Button>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={ignoreCase}
          onChange={(e) => setIgnoreCase(e.target.checked)}
          className="w-4 h-4"
        />
        <span className="text-xs text-slate-600 dark:text-slate-400">Ignore case</span>
      </label>

      {results.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Found {results.length} matches
          </div>

          {results.length > 0 && (
            <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded border-l-4 border-blue-500 space-y-2">
              <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
                <div className="text-slate-500">Column: {results[currentIndex].column}</div>
                <div className="mt-1 break-words">
                  {results[currentIndex].text.substring(0, 100)}
                  {results[currentIndex].text.length > 100 ? '...' : ''}
                </div>
                <div className="text-slate-500 mt-1">
                  Matches: {results[currentIndex].matches}
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-between">
            <div className="text-xs text-slate-500 dark:text-slate-400 py-1">
              {currentIndex + 1} / {results.length}
            </div>
            <div className="flex gap-1">
              <Button
                onClick={handlePrev}
                size="sm"
                variant="outline"
                className="text-xs"
                disabled={results.length === 0}
              >
                <ChevronUp size={12} />
              </Button>
              <Button
                onClick={handleNext}
                size="sm"
                variant="outline"
                className="text-xs"
                disabled={results.length === 0}
              >
                <ChevronDown size={12} />
              </Button>
            </div>
          </div>
        </div>
      )}

      {searchTerm && results.length === 0 && (
        <div className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
          No matches found
        </div>
      )}
    </div>
  );
}
