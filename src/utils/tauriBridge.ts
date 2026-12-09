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

/**
 * Reads whether OS launch-on-startup is currently enabled in Tauri desktop.
 * Returns null when running in standard web browsers.
 */
export async function getNativeAutostartEnabled(): Promise<boolean | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  try {
    return await invoke<boolean>('get_autostart_enabled');
  } catch {
    return null;
  }
}

/**
 * Enables or disables OS launch-on-startup via the Rust Tauri autostart plugin.
 * Returns the resulting OS state inside Tauri desktop, or null in standard browsers.
 */
export async function setNativeAutostartEnabled(enabled: boolean): Promise<boolean | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  return invoke<boolean>('set_autostart_enabled', { enabled });
}
