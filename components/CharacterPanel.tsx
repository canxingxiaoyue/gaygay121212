'use client';

import { useState, useCallback, useEffect } from 'react';
import { useEditorStore } from '@/lib/store';
import { db, addCharacter, updateCharacter, deleteCharacter } from '@/lib/db';
import { Character } from '@/types';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function CharacterPanel() {
  const characters = useEditorStore((state) => state.characters);
  const setCharacters = useEditorStore((state) => state.setCharacters);
  const addCharacter_store = useEditorStore((state) => state.addCharacter);
  const updateCharacter_store = useEditorStore((state) => state.updateCharacter);
  const deleteCharacter_store = useEditorStore((state) => state.deleteCharacter);

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Character>>({});
  const [search, setSearch] = useState('');

  // Characters are loaded by useDatabase hook in main app

  const handleAddCharacter = useCallback(async () => {
    const newChar: Omit<Character, 'id' | 'createdAt'> = {
      nameChinese: 'New Character',
      nameVietnamese: '',
      otherNames: [],
      description: '',
      thirdPerson: '',
      relationships: '',
      notes: '',
    };

    const char = await addCharacter(newChar);
    addCharacter_store(char);
    toast.success('Character added');
  }, [addCharacter_store]);

  const handleUpdateCharacter = useCallback(
    async (id: string, updates: Partial<Character>) => {
      await updateCharacter(id, updates);
      updateCharacter_store(id, updates);
      setIsEditing(null);
      toast.success('Character updated');
    },
    [updateCharacter_store]
  );

  const handleDeleteCharacter = useCallback(
    async (id: string) => {
      await deleteCharacter(id);
      deleteCharacter_store(id);
      toast.success('Character deleted');
    },
    [deleteCharacter_store]
  );

  const filteredCharacters = characters.filter(
    (c) =>
      c.nameChinese.toLowerCase().includes(search.toLowerCase()) ||
      c.nameVietnamese.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">Characters</h3>
        <Button
          onClick={handleAddCharacter}
          size="sm"
          className="gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <Plus size={14} />
          Add
        </Button>
      </div>

      <input
        type="text"
        placeholder="Search characters..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-2 text-sm rounded border dark:border-slate-600 dark:bg-slate-700 dark:text-white"
      />

      <div className="max-h-96 overflow-y-auto space-y-2">
        {filteredCharacters.map((char) => (
          <div
            key={char.id}
            className="p-3 bg-slate-50 dark:bg-slate-700 rounded border dark:border-slate-600 space-y-2"
          >
            {isEditing === char.id ? (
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
                <textarea
                  value={editData.description || ''}
                  onChange={(e) =>
                    setEditData({ ...editData, description: e.target.value })
                  }
                  placeholder="Description"
                  className="w-full px-2 py-1 text-sm rounded border dark:border-slate-600 dark:bg-slate-600 dark:text-white"
                  rows={2}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleUpdateCharacter(char.id, editData as Character)}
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
                <div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">
                    {char.nameChinese}
                  </div>
                  <div className="text-xs text-blue-600 dark:text-blue-400">
                    {char.nameVietnamese}
                  </div>
                </div>
                {char.description && (
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {char.description}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setEditData(char);
                      setIsEditing(char.id);
                    }}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    <Edit2 size={12} />
                  </Button>
                  <Button
                    onClick={() => handleDeleteCharacter(char.id)}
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

      {filteredCharacters.length === 0 && (
        <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
          {search ? 'No characters found' : 'No characters yet'}
        </div>
      )}
    </div>
  );
}
