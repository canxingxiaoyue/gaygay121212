'use client';

import { StoryRow } from '@/types';
import { RichTextEditor } from './RichTextEditor';
import { Trash2, Copy, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditorTableRowProps {
  row: StoryRow;
  isSelected: boolean;
  onUpdate: (id: string, updates: Partial<StoryRow>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onSelect: (id: string) => void;
}

export function EditorTableRow({
  row,
  isSelected,
  onUpdate,
  onDelete,
  onDuplicate,
  onSelect,
}: EditorTableRowProps) {
  const columns = [
    { key: 'raw' as const, label: 'Raw', width: 'w-1/6' },
    { key: 'pinyin' as const, label: 'Pinyin', width: 'w-1/6' },
    { key: 'meaning' as const, label: 'Nghĩa', width: 'w-1/6' },
    { key: 'edited' as const, label: 'Bản edit', width: 'w-1/6' },
    { key: 'qt' as const, label: 'QT', width: 'w-1/6' },
    { key: 'beta' as const, label: 'Beta', width: 'w-1/6' },
  ];

  return (
    <div
      className={cn(
        'border-b rounded-lg mb-2 p-3 bg-white dark:bg-slate-800 transition-colors',
        isSelected && 'ring-2 ring-blue-500 dark:ring-blue-400'
      )}
      onClick={() => onSelect(row.id)}
    >
      <div className="flex gap-2 mb-3">
        <button
          className="flex-shrink-0 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>

        <span className="text-xs text-slate-500 dark:text-slate-400 py-2 flex-shrink-0">
          Row {row.order + 1}
        </span>

        <div className="flex-1" />

        <button
          onClick={() => onDuplicate(row.id)}
          className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded hover:bg-slate-100 dark:hover:bg-slate-700"
          title="Duplicate (Ctrl+D)"
        >
          <Copy size={18} />
        </button>

        <button
          onClick={() => onDelete(row.id)}
          className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded hover:bg-slate-100 dark:hover:bg-slate-700"
          title="Delete"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="space-y-3">
        {columns.map((col) => (
          <div key={col.key} className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              {col.label}
            </label>
            <RichTextEditor
              value={row[col.key] || ''}
              onChange={(value) =>
                onUpdate(row.id, {
                  [col.key]: value,
                })
              }
              className="min-h-20"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
