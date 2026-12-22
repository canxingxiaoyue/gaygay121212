export interface StoryRow {
  id: string;
  raw: string;
  pinyin: string;
  meaning: string;
  edited: string;
  qt: string;
  beta: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface Character {
  id: string;
  nameChinese: string;
  nameVietnamese: string;
  otherNames: string[];
  description: string;
  thirdPerson: string;
  relationships: string;
  notes: string;
  createdAt: number;
}

export interface Pronoun {
  id: string;
  a: string;
  b: string;
  aToB: string;
  bToA: string;
  condition: string;
  notes: string;
  createdAt: number;
}

export interface TerminologyEntry {
  id: string;
  nameChinese: string;
  nameVietnamese: string;
  type: string;
  priority: number;
  notes: string;
  createdAt: number;
}

export interface ReplaceOperation {
  id: string;
  rowId: string;
  columnName: string;
  before: string;
  after: string;
  timestamp: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  action: string;
  description: string;
  rowCount: number;
  characterCount: number;
}

export interface Project {
  id: string;
  title: string;
  alternativeNames: string;
  chineseName: string;
  author: string;
  source: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  theme: 'light' | 'dark';
  font: string;
  lineHeight: number;
  fontSize: number;
  autoSaveInterval: number;
}

export interface EditorState {
  rows: StoryRow[];
  characters: Character[];
  pronouns: Pronoun[];
  terminology: TerminologyEntry[];
  project: Project;
  history: HistoryEntry[];
  selectedRowId: string | null;
  autoReplaceEnabled: boolean;
}
