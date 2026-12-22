import { create } from 'zustand';
import type {
  StoryRow,
  Character,
  Pronoun,
  TerminologyEntry,
  Project,
  HistoryEntry,
  EditorState,
} from '@/types';

interface EditorStore extends EditorState {
  // Row actions
  setRows: (rows: StoryRow[]) => void;
  addRow: (row: StoryRow) => void;
  updateRow: (id: string, updates: Partial<StoryRow>) => void;
  deleteRow: (id: string) => void;
  duplicateRow: (id: string) => void;
  reorderRows: (rows: StoryRow[]) => void;

  // Character actions
  setCharacters: (characters: Character[]) => void;
  addCharacter: (character: Character) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  deleteCharacter: (id: string) => void;

  // Terminology actions
  setTerminology: (terminology: TerminologyEntry[]) => void;
  addTerminology: (term: TerminologyEntry) => void;
  updateTerminology: (id: string, updates: Partial<TerminologyEntry>) => void;
  deleteTerminology: (id: string) => void;

  // Pronoun actions
  setPronouns: (pronouns: Pronoun[]) => void;
  addPronoun: (pronoun: Pronoun) => void;
  updatePronoun: (id: string, updates: Partial<Pronoun>) => void;
  deletePronoun: (id: string) => void;

  // Project actions
  setProject: (project: Project) => void;
  updateProject: (updates: Partial<Project>) => void;

  // History actions
  setHistory: (history: HistoryEntry[]) => void;
  addHistoryEntry: (entry: HistoryEntry) => void;

  // UI state
  setSelectedRowId: (id: string | null) => void;
  setAutoReplaceEnabled: (enabled: boolean) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const initialState: EditorState = {
  rows: [],
  characters: [],
  pronouns: [],
  terminology: [],
  project: {
    id: 'main',
    title: 'New Project',
    alternativeNames: '',
    chineseName: '',
    author: '',
    source: '',
    notes: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  history: [],
  selectedRowId: null,
  autoReplaceEnabled: true,
};

interface History {
  past: EditorState[];
  present: EditorState;
  future: EditorState[];
}

const historyState: History = {
  past: [],
  present: initialState,
  future: [],
};

export const useEditorStore = create<EditorStore>((set, get) => {
  const pushHistory = (newState: EditorState) => {
    historyState.past.push(JSON.parse(JSON.stringify(historyState.present)));
    historyState.present = newState;
    historyState.future = [];
  };

  return {
    ...initialState,

    // Row actions
    setRows: (rows) =>
      set((state) => {
        const newState = { ...state, rows };
        pushHistory(newState);
        return newState;
      }),

    addRow: (row) =>
      set((state) => {
        const newState = { ...state, rows: [...state.rows, row] };
        pushHistory(newState);
        return newState;
      }),

    updateRow: (id, updates) =>
      set((state) => {
        const newState = {
          ...state,
          rows: state.rows.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        };
        pushHistory(newState);
        return newState;
      }),

    deleteRow: (id) =>
      set((state) => {
        const newState = { ...state, rows: state.rows.filter((r) => r.id !== id) };
        pushHistory(newState);
        return newState;
      }),

    duplicateRow: (id) =>
      set((state) => {
        const row = state.rows.find((r) => r.id === id);
        if (!row) return state;
        const newRow: StoryRow = {
          ...row,
          id: `row_${Date.now()}_${Math.random()}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        const newRows = [...state.rows];
        const idx = newRows.findIndex((r) => r.id === id);
        newRows.splice(idx + 1, 0, newRow);
        const newState = { ...state, rows: newRows };
        pushHistory(newState);
        return newState;
      }),

    reorderRows: (rows) =>
      set((state) => {
        const newState = { ...state, rows };
        pushHistory(newState);
        return newState;
      }),

    // Character actions
    setCharacters: (characters) =>
      set((state) => {
        const newState = { ...state, characters };
        pushHistory(newState);
        return newState;
      }),

    addCharacter: (character) =>
      set((state) => {
        const newState = { ...state, characters: [...state.characters, character] };
        pushHistory(newState);
        return newState;
      }),

    updateCharacter: (id, updates) =>
      set((state) => {
        const newState = {
          ...state,
          characters: state.characters.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        };
        pushHistory(newState);
        return newState;
      }),

    deleteCharacter: (id) =>
      set((state) => {
        const newState = { ...state, characters: state.characters.filter((c) => c.id !== id) };
        pushHistory(newState);
        return newState;
      }),

    // Terminology actions
    setTerminology: (terminology) =>
      set((state) => {
        const newState = { ...state, terminology };
        pushHistory(newState);
        return newState;
      }),

    addTerminology: (term) =>
      set((state) => {
        const newState = { ...state, terminology: [...state.terminology, term] };
        pushHistory(newState);
        return newState;
      }),

    updateTerminology: (id, updates) =>
      set((state) => {
        const newState = {
          ...state,
          terminology: state.terminology.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        };
        pushHistory(newState);
        return newState;
      }),

    deleteTerminology: (id) =>
      set((state) => {
        const newState = { ...state, terminology: state.terminology.filter((t) => t.id !== id) };
        pushHistory(newState);
        return newState;
      }),

    // Pronoun actions
    setPronouns: (pronouns) =>
      set((state) => {
        const newState = { ...state, pronouns };
        pushHistory(newState);
        return newState;
      }),

    addPronoun: (pronoun) =>
      set((state) => {
        const newState = { ...state, pronouns: [...state.pronouns, pronoun] };
        pushHistory(newState);
        return newState;
      }),

    updatePronoun: (id, updates) =>
      set((state) => {
        const newState = {
          ...state,
          pronouns: state.pronouns.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        };
        pushHistory(newState);
        return newState;
      }),

    deletePronoun: (id) =>
      set((state) => {
        const newState = { ...state, pronouns: state.pronouns.filter((p) => p.id !== id) };
        pushHistory(newState);
        return newState;
      }),

    // Project actions
    setProject: (project) =>
      set((state) => {
        const newState = { ...state, project };
        pushHistory(newState);
        return newState;
      }),

    updateProject: (updates) =>
      set((state) => {
        const newState = { ...state, project: { ...state.project, ...updates } };
        pushHistory(newState);
        return newState;
      }),

    // History actions
    setHistory: (history) => set({ history }),

    addHistoryEntry: (entry) =>
      set((state) => ({
        history: [entry, ...state.history].slice(0, 100),
      })),

    // UI state
    setSelectedRowId: (id) => set({ selectedRowId: id }),
    setAutoReplaceEnabled: (enabled) => set({ autoReplaceEnabled: enabled }),

    // Undo/Redo
    undo: () => {
      if (historyState.past.length > 0) {
        historyState.future.push(JSON.parse(JSON.stringify(historyState.present)));
        historyState.present = historyState.past.pop()!;
        set({ ...historyState.present });
      }
    },

    redo: () => {
      if (historyState.future.length > 0) {
        historyState.past.push(JSON.parse(JSON.stringify(historyState.present)));
        historyState.present = historyState.future.pop()!;
        set({ ...historyState.present });
      }
    },

    canUndo: () => historyState.past.length > 0,
    canRedo: () => historyState.future.length > 0,
  };
});
