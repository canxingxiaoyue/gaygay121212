'use client';

import { useState, useCallback, useEffect } from 'react';
import { useEditorStore } from '@/lib/store';
import { db, addTerminology, updateTerminology, deleteTerminology } from '@/lib/db';
import { TerminologyEntry } from '@/types';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Edit2, Upload, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';

export function TerminologyPanel() {
  const terminology = useEditorStore((state) => state.terminology);
  const setTerminology = useEditorStore((state) => state.setTerminology);
  const addTerminology_store = useEditorStore((state) => state.addTerminology);
  const updateTerminology_store = useEditorStore((state) => state.updateTerminology);
  const deleteTerminology_store = useEditorStore((state) => state.deleteTerminology);

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<TerminologyEntry>>({});
  const [search, setSearch] = useState('');

  // Terminology is loaded by useDatabase hook in main app

  const handleAddTerminology = useCallback(async () => {
    const newTerm: Omit<TerminologyEntry, 'id' | 'createdAt'> = {
      nameChinese: 'New Term',
      nameVietnamese: '',
      type: '',
      priority: 50,
      notes: '',
    };

    const term = await addTerminology(newTerm);
    addTerminology_store(term);
    toast.success('Terminology added');
  }, [addTerminology_store]);

  const handleUpdateTerminology = useCallback(
    async (id: string, updates: Partial<TerminologyEntry>) => {
      await updateTerminology(id, updates);
      updateTerminology_store(id, updates);
      setIsEditing(null);
      toast.success('Terminology updated');
    },
    [updateTerminology_store]
  );

  const handleDeleteTerminology = useCallback(
    async (id: string) => {
      await deleteTerminology(id);
      deleteTerminology_store(id);
      toast.success('Terminology deleted');
    },
    [deleteTerminology_store]
  );

  const handleExportExcel = useCallback(() => {
    const data = terminology.map((t) => ({
      'Chinese Name': t.nameChinese,
      'Vietnamese Name': t.nameVietnamese,
      Type: t.type,
      Priority: t.priority,
      Notes: t.notes,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Terminology');
    XLSX.writeFile(wb, `terminology_${Date.now()}.xlsx`);
    toast.success('Exported to Excel');
  }, [terminology]);

  const handleImportExcel = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const data = event.target?.result as ArrayBuffer;
          const workbook = XLSX.read(data, { type: 'array' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json<any>(worksheet);

          for (const row of rows) {
            const newTerm: Omit<TerminologyEntry, 'id' | 'createdAt'> = {
              nameChinese: row['Chinese Name'] || '',
              nameVietnamese: row['Vietnamese Name'] || '',
              type: row['Type'] || '',
              priority: parseInt(row['Priority']) || 50,
              notes: row['Notes'] || '',
            };

            const term = await addTerminology(newTerm);
            addTerminology_store(term);
          }

          toast.success(`Imported ${rows.length} terms`);
          e.target.value = '';
        } catch (error) {
          console.error('Import error:', error);
          toast.error('Failed to import');
        }
      };
      reader.readAsArrayBuffer(file);
    },
    [addTerminology_store]
  );

  const filteredTerminology = terminology.filter(
    (t) =>
      t.nameChinese.toLowerCase().includes(search.toLowerCase()) ||
      t.nameVietnamese.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">Terminology</h3>
        <div className="flex gap-2">
          <Button
            onClick={handleExportExcel}
            size="sm"
            variant="outline"
            className="gap-2 text-xs"
          >
            <Download size={14} />
            Export
          </Button>
          <label className="inline-flex cursor-pointer">
            <input
              type="file"
              accept=".xlsx"
              onChange={handleImportExcel}
              className="hidden"
            />
            <span className="inline-flex items-center gap-2 h-8 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 px-3 text-xs font-medium">
              <Upload size={14} />
              Import
            </span>
          </label>
          <Button
            onClick={handleAddTerminology}
            size="sm"
            className="gap-2 bg-blue-600 hover:bg-blue-700"
          >
            <Plus size={14} />
            Add
          </Button>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search terms..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-2 text-sm rounded border dark:border-slate-600 dark:bg-slate-700 dark:text-white"
      />

      <div className="max-h-96 overflow-y-auto space-y-2">
        {filteredTerminology.map((term) => (
          <div
            key={term.id}
            className="p-3 bg-slate-50 dark:bg-slate-700 rounded border dark:border-slate-600 space-y-2"
          >
            {isEditing === term.id ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editData.nameChinese || ''}
                  onChange={(e) =>
                    setEditData({ ...editData, nameChinese: e.target.value })
                  }
                  placeholder="Chinese name"
                  className="w-full px-2 py-1 text-sm rounded border dark:border-slate-600 dark:bg-slate-600 dark:text-white"
                />
                <input
                  type="text"
                  value={editData.nameVietnamese || ''}
                  onChange={(e) =>
                    setEditData({ ...editData, nameVietnamese: e.target.value })
                  }
                  placeholder="Vietnamese name"
                  className="w-full px-2 py-1 text-sm rounded border dark:border-slate-600 dark:bg-slate-600 dark:text-white"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editData.type || ''}
                    onChange={(e) => setEditData({ ...editData, type: e.target.value })}
                    placeholder="Type"
                    className="flex-1 px-2 py-1 text-sm rounded border dark:border-slate-600 dark:bg-slate-600 dark:text-white"
                  />
                  <input
                    type="number"
                    value={editData.priority || 50}
                    onChange={(e) =>
                      setEditData({ ...editData, priority: parseInt(e.target.value) })
                    }
                    min="1"
                    max="100"
                    className="w-20 px-2 py-1 text-sm rounded border dark:border-slate-600 dark:bg-slate-600 dark:text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() =>
                      handleUpdateTerminology(term.id, editData as TerminologyEntry)
                    }
                    size="sm"
                    className="text-xs bg-green-600 hover:bg-green-700"
                  >
                    Save
                  </Button>
                  <Button
                    onClick={() => setIsEditing(null)}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">
                      {term.nameChinese}
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400">
                      {term.nameVietnamese}
                    </div>
                  </div>
                  <div className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded">
                    P{term.priority}
                  </div>
                </div>
                {term.type && (
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Type: {term.type}
                  </div>
                )}
                {term.notes && (
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {term.notes}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setEditData(term);
                      setIsEditing(term.id);
                    }}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    <Edit2 size={12} />
                  </Button>
                  <Button
                    onClick={() => handleDeleteTerminology(term.id)}
                    size="sm"
                    variant="outline"
                    className="text-xs text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={12} />
                  </Button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {filteredTerminology.length === 0 && (
        <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
          {search ? 'No terminology found' : 'No terminology yet'}
        </div>
      )}
    </div>
  );
}
