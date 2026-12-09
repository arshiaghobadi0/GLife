import { createInitialState, getLocalIsoDate } from '../data/seedData';
import { AppState, ThemeMode } from '../types/glife';
import { applyNewDayRollover, isValidAppState } from './gameEngine';

export const STORAGE_KEY = 'glife_local_state_v1';

export function normalizeTheme(theme: unknown): ThemeMode {
  if (theme === 'light' || theme === 'dark' || theme === 'amoled') {
    return theme;
  }
  return 'dark';
}

export function normalizeLaunchOnStartup(value: unknown): boolean {
  return typeof value === 'boolean' ? value : true;
}

export function loadLocalState(): AppState {
  const todayIso = getLocalIsoDate();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState(todayIso);
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAppState(parsed)) {
      return createInitialState(todayIso);
    }
    const sanitized: AppState = {
      ...parsed,
      theme: normalizeTheme(parsed.theme),
      launchOnStartup: normalizeLaunchOnStartup(parsed.launchOnStartup),
    };
    return applyNewDayRollover(sanitized, todayIso);
  } catch {
    return createInitialState(todayIso);
  }
}

export function saveLocalState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors silently in restricted storage environments
  }
}
