import { invoke } from '@tauri-apps/api/core';

export interface NativeAppInfo {
  name: string;
  version: string;
  platform: string;
  arch: string;
}

/**
 * Returns true only when running inside a native Tauri desktop/mobile shell.
 * Safely returns false in standard web browsers.
 */
export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/**
 * Queries native runtime metadata from the Rust Tauri backend.
 * Returns null when running on the web.
 */
export async function getNativeAppInfo(): Promise<NativeAppInfo | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  try {
    return await invoke<NativeAppInfo>('get_app_info');
  } catch {
    return null;
  }
}

/**
 * Saves a validated JSON backup into the native OS app data directory via Rust.
 * Returns the written file path inside Tauri, or null in standard browsers.
 */
export async function saveNativeBackup(
  filename: string,
  payload: string,
): Promise<string | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  return invoke<string>('save_backup_to_app_data', { filename, payload });
}
