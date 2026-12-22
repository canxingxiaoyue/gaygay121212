'use client';

import { StoryRow } from '@/types';
import { EditorTableRow } from './EditorTableRow';
import { useEditorStore } from '@/lib/store';
import { db, updateRow, deleteRow, addRow } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Plus, Copy } from 'lucide-react';
import { useCallback, useEffect } from 'react';

export function EditorTable() {
  const rows = useEditorStore((state) => state.rows);
  const selectedRowId = useEditorStore((state) => state.selectedRowId);
  const setRows = useEditorStore((state) => state.setRows);
  const setSelectedRowId = useEditorStore((state) => state.setSelectedRowId);
  const updateRow_store = useEditorStore((state) => state.updateRow);
  const deleteRow_store = useEditorStore((state) => state.deleteRow);
  const duplicateRow_store = useEditorStore((state) => state.duplicateRow);

  // Rows are loaded by useDatabase hook in main app

  const handleAddRow = useCallback(async () => {
    const newRow: StoryRow = {
      id: `row_${Date.now()}_${Math.random()}`,
      raw: '',
      pinyin: '',
      meaning: '',
      edited: '',
      qt: '',
      beta: '',
      order: rows.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await addRow({
      ...newRow,
      id: undefined as any,
      createdAt: undefined as any,
      updatedAt: undefined as any,
    });
    setRows([...rows, newRow]);
  }, [rows, setRows]);

  const handleUpdateRow = useCallback(
    async (id: string, updates: Partial<StoryRow>) => {
      updateRow_store(id, updates);
      await updateRow(id, updates);
    },
    [updateRow_store]
  );

  const handleDeleteRow = useCallback(
    async (id: string) => {
      deleteRow_store(id);
      await deleteRow(id);
    },
    [deleteRow_store]
  );

  const handleDuplicateRow = useCallback(
    async (id: string) => {
      const row = rows.find((r) => r.id === id);
      if (!row) return;

      const newRow: StoryRow = {
        ...row,
        id: `row_${Date.now()}_${Math.random()}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await addRow({
        ...newRow,
        id: undefined as any,
        createdAt: undefined as any,
        updatedAt: undefined as any,
      });

      duplicateRow_store(id);
      setRows([...rows, newRow]);
    },
    [rows, setRows, duplicateRow_store]
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          onClick={handleAddRow}
          className="gap-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
        >
          <Plus size={16} />
          Add Row
        </Button>
      </div>

      <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
        {rows.map((row) => (
          <EditorTableRow
            key={row.id}
            row={row}
            isSelected={selectedRowId === row.id}
            onUpdate={handleUpdateRow}
            onDelete={handleDeleteRow}
            onDuplicate={handleDuplicateRow}
            onSelect={setSelectedRowId}
          />
        ))}
      </div>

      {rows.length === 0 && (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400">
          <p className="mb-4">No rows yet. Click "Add Row" to get started.</p>
          <Button
            onClick={handleAddRow}
            variant="outline"
            className="gap-2"
          >
            <Plus size={16} />
            Add First Row
          </Button>
        </div>
      )}
    </div>
  );
}
