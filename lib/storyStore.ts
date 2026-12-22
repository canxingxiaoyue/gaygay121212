// Lưu trữ: mỗi truyện = 1 file (key `storyFile:<tên truyện>`), chứa nhiều dự án con.
// Dự án con có 2 loại: 'info' (Thông tin truyện, tối đa 3, luôn đứng đầu) và 'chapter' (Chương).
// Dữ liệu cũ (translationData, storyMetadata) chỉ được ĐỌC để chuyển đổi, không bị xóa/ghi đè.

export interface RowData {
  id: string;
  raw: string;
  pinyin: string;
  meaning: string;
  translation: string;
  qt: string;
  edit: string;
}
export interface Character { cn: string; vi: string; called: string; desc: string; pronoun3: string; }
export interface Pronoun { a: string; b: string; ab: string; ba: string; note: string; }
export interface Term { orig: string; changed: string; }

export type ProjectType = 'info' | 'chapter';
export const MAX_INFO_PROJECTS = 3;
const FILE_PREFIX = 'storyFile:';
const INDEX_KEY = 'storyIndex';
const ACTIVE_KEY = 'activeStoryId';

export interface StoryProject {
  id: string;
  storyId: string; // liên kết truyện mẹ
  type: ProjectType;
  name: string;
  createdAt: number;
  rows?: RowData[]; // chapter
  characters?: Character[]; // info
  pronouns?: Pronoun[]; // info
  terms?: Term[]; // info
}

export interface StoryFile {
  version: 1;
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  projects: StoryProject[];
}

interface IndexEntry { id: string; key: string; }

export const uid = (p: string) => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
export const blankRow = (): RowData => ({ id: Date.now().toString() + Math.floor(Math.random() * 1000), raw: '', pinyin: '', meaning: '', translation: '', qt: '', edit: '' });

export function newInfoProject(storyId: string, name = 'Thông tin truyện', init?: Partial<StoryProject>): StoryProject {
  return { id: uid('info'), storyId, type: 'info', name, createdAt: Date.now(), characters: [], pronouns: [], terms: [], ...init };
}
export function newChapter(storyId: string, name: string, rows?: RowData[]): StoryProject {
  return { id: uid('chap'), storyId, type: 'chapter', name, createdAt: Date.now(), rows: rows ?? [blankRow()] };
}

// Info luôn ở đầu, chương bên dưới; giữ nguyên thứ tự tương đối trong từng nhóm.
export function normalizeStory(s: StoryFile): StoryFile {
  const projects = s.projects.map((p) => (p.storyId === s.id ? p : { ...p, storyId: s.id }));
  if (!projects.some((p) => p.type === 'info')) projects.push(newInfoProject(s.id));
  const info = projects.filter((p) => p.type === 'info');
  const chapters = projects.filter((p) => p.type === 'chapter');
  return { ...s, projects: [...info, ...chapters] };
}

export function createStory(title: string, info?: Partial<StoryProject>, rows?: RowData[]): StoryFile {
  const id = uid('story');
  return normalizeStory({
    version: 1, id, title, createdAt: Date.now(), updatedAt: Date.now(),
    projects: [newInfoProject(id, 'Thông tin truyện', info), newChapter(id, 'Chương 1', rows)],
  });
}

const keyFor = (title: string) => FILE_PREFIX + (title.trim() || 'Truyện không tên');

function readIndex(st: Storage): IndexEntry[] {
  try { const v = JSON.parse(st.getItem(INDEX_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}

// Ghi 1 truyện: ghi key mới trước, chỉ gỡ key cũ (của chính truyện này) sau khi ghi thành công.
export function saveStory(st: Storage, story: StoryFile): void {
  const index = readIndex(st);
  const cur = index.find((e) => e.id === story.id);
  let key = keyFor(story.title);
  if (cur && cur.key === key) {
    // giữ nguyên key
  } else {
    const taken = new Set(index.filter((e) => e.id !== story.id).map((e) => e.key));
    let n = 2; const base = key;
    while (taken.has(key)) key = `${base} (${n++})`;
  }
  st.setItem(key, JSON.stringify({ ...story, updatedAt: Date.now() }));
  if (cur && cur.key !== key) st.removeItem(cur.key);
  const next = cur ? index.map((e) => (e.id === story.id ? { id: story.id, key } : e)) : [...index, { id: story.id, key }];
  st.setItem(INDEX_KEY, JSON.stringify(next));
}

export function deleteStoryFile(st: Storage, id: string): void {
  const index = readIndex(st);
  const e = index.find((x) => x.id === id);
  if (e) st.removeItem(e.key);
  st.setItem(INDEX_KEY, JSON.stringify(index.filter((x) => x.id !== id)));
}

export function setActiveStoryId(st: Storage, id: string) { st.setItem(ACTIVE_KEY, id); }

// Tải tất cả truyện. Nếu chưa có file truyện nào -> chuyển đổi từ dữ liệu cũ (không xóa dữ liệu cũ).
export function loadAll(st: Storage, defaults: { title: string; characters: Character[]; pronouns: Pronoun[]; terms: Term[] }) {
  const stories: StoryFile[] = [];
  for (const e of readIndex(st)) {
    try {
      const raw = st.getItem(e.key);
      if (raw) stories.push(normalizeStory(JSON.parse(raw)));
    } catch { /* bỏ qua file hỏng, không xóa */ }
  }
  let migrated = false;
  if (stories.length === 0) {
    let rows: RowData[] | undefined; let meta: any = null;
    try { const r = JSON.parse(st.getItem('translationData') || 'null'); if (Array.isArray(r) && r.length) rows = r; } catch {}
    try { meta = JSON.parse(st.getItem('storyMetadata') || 'null'); } catch {}
    stories.push(createStory(
      meta?.title || defaults.title,
      { characters: meta?.characters ?? defaults.characters, pronouns: meta?.pronouns ?? defaults.pronouns, terms: meta?.terms ?? defaults.terms },
      rows,
    ));
    migrated = true;
  }
  const savedActive = st.getItem(ACTIVE_KEY);
  const activeId = stories.find((s) => s.id === savedActive)?.id ?? stories[0].id;
  return { stories, activeId, migrated };
}
