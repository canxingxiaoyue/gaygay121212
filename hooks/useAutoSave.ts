'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/lib/store';
import { db, updateRow } from '@/lib/db';

export function useAutoSave(interval: number = 5000) {
  const rows = useEditorStore((state) => state.rows);

  useEffect(() => {
    const saveTimer = setInterval(async () => {
      if (rows.length > 0) {
        try {
          for (const row of rows) {
            await updateRow(row.id, row);
          }
        } catch (error) {
          console.error('Auto-save error:', error);
        }
      }
    }, interval);

    return () => clearInterval(saveTimer);
  }, [rows, interval]);
}
