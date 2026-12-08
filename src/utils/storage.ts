import { createInitialState, getLocalIsoDate } from '../data/seedData';
import { AppState } from '../types/glife';
import { applyNewDayRollover, isValidAppState } from './gameEngine';

export const STORAGE_KEY = 'glife_local_state_v1';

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
    return applyNewDayRollover(parsed, todayIso);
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
