import Dexie, { Table } from 'dexie';
import type {
  StoryRow,
  Character,
  Pronoun,
  TerminologyEntry,
  Project,
  HistoryEntry,
} from '@/types';

export interface DBSchema {
  projects: Project & { id?: string };
  rows: StoryRow;
  characters: Character;
  pronouns: Pronoun;
  terminology: TerminologyEntry;
  history: HistoryEntry;
}

export class TranslationDB extends Dexie {
  projects!: Table<Project>;
  rows!: Table<StoryRow>;
  characters!: Table<Character>;
  pronouns!: Table<Pronoun>;
  terminology!: Table<TerminologyEntry>;
  history!: Table<HistoryEntry>;

  constructor() {
    super('TranslationDatabase');
    this.version(1).stores({
      projects: '++id, createdAt',
      rows: 'id, order, createdAt',
      characters: 'id, nameChinese, createdAt',
      pronouns: 'id, createdAt',
      terminology: 'id, nameChinese, priority, createdAt',
      history: 'id, timestamp',
    });
  }
}

export const db = new TranslationDB();

// Helper functions
export async function getOrCreateProject(): Promise<Project> {
  let project = await db.projects.toCollection().first();

  if (!project) {
    project = {
      id: 'main',
      title: 'New Project',
      alternativeNames: '',
      chineseName: '',
      author: '',
      source: '',
      notes: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await db.projects.add(project);
  }

  return project;
}

export async function updateProject(updates: Partial<Project>): Promise<void> {
  const project = await getOrCreateProject();
  await db.projects.update(project.id!, {
    ...updates,
    updatedAt: Date.now(),
  });
}

export async function getAllRows(): Promise<StoryRow[]> {
  return await db.rows.orderBy('order').toArray();
}

export async function addRow(row: Omit<StoryRow, 'id' | 'createdAt' | 'updatedAt'>): Promise<StoryRow> {
  const newRow: StoryRow = {
    ...row,
    id: `row_${Date.now()}_${Math.random()}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await db.rows.add(newRow);
  return newRow;
}

export async function updateRow(id: string, updates: Partial<StoryRow>): Promise<void> {
  await db.rows.update(id, {
    ...updates,
    updatedAt: Date.now(),
  });
}

export async function deleteRow(id: string): Promise<void> {
  await db.rows.delete(id);
}

export async function getAllCharacters(): Promise<Character[]> {
  return await db.characters.toArray();
}

export async function addCharacter(char: Omit<Character, 'id' | 'createdAt'>): Promise<Character> {
  const newChar: Character = {
    ...char,
    id: `char_${Date.now()}_${Math.random()}`,
    createdAt: Date.now(),
  };
  await db.characters.add(newChar);
  return newChar;
}

export async function updateCharacter(id: string, updates: Partial<Character>): Promise<void> {
  await db.characters.update(id, updates);
}

export async function deleteCharacter(id: string): Promise<void> {
  await db.characters.delete(id);
}

export async function getAllTerminology(): Promise<TerminologyEntry[]> {
  return await db.terminology.orderBy('priority').toArray();
}

export async function addTerminology(term: Omit<TerminologyEntry, 'id' | 'createdAt'>): Promise<TerminologyEntry> {
  const newTerm: TerminologyEntry = {
    ...term,
    id: `term_${Date.now()}_${Math.random()}`,
    createdAt: Date.now(),
  };
  await db.terminology.add(newTerm);
  return newTerm;
}

export async function updateTerminology(id: string, updates: Partial<TerminologyEntry>): Promise<void> {
  await db.terminology.update(id, updates);
}

export async function deleteTerminology(id: string): Promise<void> {
  await db.terminology.delete(id);
}

export async function addHistoryEntry(entry: Omit<HistoryEntry, 'id' | 'createdAt'>): Promise<void> {
  const historyEntry: HistoryEntry = {
    ...entry,
    id: `hist_${Date.now()}_${Math.random()}`,
  };
  await db.history.add(historyEntry);
}

export async function getHistory(): Promise<HistoryEntry[]> {
  return await db.history.orderBy('timestamp').reverse().toArray();
}
