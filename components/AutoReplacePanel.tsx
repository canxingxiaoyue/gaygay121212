'use client';

import { useState, useCallback } from 'react';
import { useEditorStore } from '@/lib/store';
import { replaceEngine } from '@/lib/replaceEngine';
import { Button } from '@/components/ui/button';
import { Eye, Replace, RotateCcw, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface PreviewResult {
  original: string;
  replaced: string;
  matches: number;
}

export function AutoReplacePanel() {
  const rows = useEditorStore((state) => state.rows);
  const characters = useEditorStore((state) => state.characters);
  const terminology = useEditorStore((state) => state.terminology);
  const autoReplaceEnabled = useEditorStore((state) => state.autoReplaceEnabled);
  const setAutoReplaceEnabled = useEditorStore((state) => state.setAutoReplaceEnabled);
  const updateRow = useEditorStore((state) => state.updateRow);

  const [preview, setPreview] = useState<Map<string, PreviewResult>>(new Map());
  const [showPreview, setShowPreview] = useState(false);

  const createRules = useCallback(() => {
    return replaceEngine.createRules(terminology, characters, '');
  }, [terminology, characters]);

  const handlePreview = useCallback(() => {
    const rules = createRules();
    const newPreview = new Map<string, PreviewResult>();

    rows.forEach((row) => {
      // Preview on QT column
      const result = replaceEngine.preview(row.qt || '', rules);
      if (result.matches > 0) {
        newPreview.set(row.id, result);
      }
    });

    setPreview(newPreview);
    setShowPreview(true);
    toast.success(`Found ${newPreview.size} rows with replacements`);
  }, [rows, createRules]);

  const handleReplaceAll = useCallback(() => {
    if (!autoReplaceEnabled) {
      toast.error('Auto-replace is disabled. Enable it first.');
      return;
    }

    const rules = createRules();
    let totalReplacements = 0;

    rows.forEach((row) => {
      const rules_applied = replaceEngine.replaceAll(row.qt || '', rules);
      if (rules_applied !== row.qt) {
        updateRow(row.id, { qt: rules_applied });
        totalReplacements++;
      }
    });

    if (totalReplacements > 0) {
      toast.success(`Replaced in ${totalReplacements} rows`);
    } else {
      toast.info('No replacements made');
    }
    setShowPreview(false);
    setPreview(new Map());
  }, [rows, autoReplaceEnabled, createRules, updateRow]);

  const handleUndo = useCallback(() => {
    replaceEngine.undo();
    toast.success('Undo successful');
  }, []);

  const handleCopyColumn = useCallback((column: 'qt' | 'beta' | 'raw') => {
    const content = rows.map((r) => r[column]).join('\n');
    navigator.clipboard.writeText(content);
    toast.success(`Copied ${column.toUpperCase()} column`);
  }, [rows]);

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">Auto Replace</h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={autoReplaceEnabled}
            onChange={(e) => setAutoReplaceEnabled(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm text-slate-600 dark:text-slate-400">Enabled</span>
        </label>
      </div>

      {preview.size > 0 && showPreview && (
        <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-slate-50 dark:bg-slate-700 rounded border-l-4 border-yellow-500">
          {Array.from(preview.entries()).map(([rowId, result]) => (
            <div key={rowId} className="text-xs">
              <div className="font-mono text-slate-700 dark:text-slate-300 break-words mb-1">
                <span className="text-slate-500">Before: </span>
                <span>{result.original}</span>
              </div>
              <div className="font-mono text-blue-600 dark:text-blue-400 break-words mb-1">
                <span className="text-slate-500">After: </span>
                <span>{result.replaced}</span>
              </div>
              <div className="text-slate-500 text-xs">
                {result.matches} replacement{result.matches > 1 ? 's' : ''}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={handlePreview}
          variant="outline"
          className="gap-2"
          disabled={rows.length === 0}
        >
          <Eye size={16} />
          Preview
        </Button>

        <Button
          onClick={handleReplaceAll}
          className="gap-2 bg-blue-600 hover:bg-blue-700"
          disabled={rows.length === 0 || !autoReplaceEnabled}
        >
          <Replace size={16} />
          Replace All
        </Button>

        <Button
          onClick={handleUndo}
          variant="outline"
          className="gap-2"
        >
          <RotateCcw size={16} />
          Undo
        </Button>

        <Button
          onClick={() => handleCopyColumn('qt')}
          variant="outline"
          className="gap-2"
        >
          <Copy size={16} />
          Copy QT
        </Button>
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
        <p>
          <strong>Rules:</strong> {terminology.length} terminology + {characters.length}{' '}
          characters
        </p>
        <p>
          <strong>Rows:</strong> {rows.length}
        </p>
      </div>
    </div>
  );
}
