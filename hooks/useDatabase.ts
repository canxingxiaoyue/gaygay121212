'use client';

import { useEffect, useState } from 'react';
import { db, getAllRows, getAllCharacters, getAllTerminology } from '@/lib/db';
import { useEditorStore } from '@/lib/store';

export function useDatabase() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setRows = useEditorStore((state) => state.setRows);
  const setCharacters = useEditorStore((state) => state.setCharacters);
  const setTerminology = useEditorStore((state) => state.setTerminology);

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        // Ensure database is open
        await db.open();

        // Load data from database
        const [rows, characters, terminology] = await Promise.all([
          getAllRows(),
          getAllCharacters(),
          getAllTerminology(),
        ]);

        // Update store
        setRows(rows);
        setCharacters(characters);
        setTerminology(terminology);

        setIsLoaded(true);
      } catch (err) {
        console.error('Database initialization error:', err);
        setError(err instanceof Error ? err.message : 'Database error');
      }
    };

    initializeDatabase();
  }, [setRows, setCharacters, setTerminology]);

  return { isLoaded, error };
}
