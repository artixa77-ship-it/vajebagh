/** Persistent save via localStorage (new v2 schema for the garden/bed game). */

export interface SaveProgress {
  level: number; // linear bed index
  found: string[];
  revealed: string[];
  bonus?: string[];
  errors?: number;
}

export interface Save {
  coins: number;
  unlocked: number; // number of unlocked beds (1-based count)
  sound: boolean;
  music: boolean;
  finished?: boolean;
  stars?: Record<number, number>;
  progress: SaveProgress | null;
}

const KEY = 'vazheBagh.v2';

export const DEFAULT_SAVE: Save = {
  coins: 100,
  unlocked: 1,
  sound: true,
  music: true,
  progress: null,
};

export function loadSave(): Save {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    const save = Object.assign({}, DEFAULT_SAVE, raw && typeof raw === 'object' ? raw : {});
    if (typeof raw?.music !== 'boolean') save.music = save.sound;
    return save;
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persist(save: Save): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* storage unavailable */
  }
}
