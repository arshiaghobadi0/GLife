use serde::Serialize;
use std::fs;
use std::path::Path;
use tauri::Manager;

#[cfg(desktop)]
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub name: String,
    pub version: String,
    pub platform: String,
    pub arch: String,
}

fn sanitize_backup_filename(raw: &str) -> String {
    let base = Path::new(raw)
        .file_name()
        .and_then(|name| name.to_str())
        .unwrap_or("");

    let cleaned: String = base
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.'))
        .collect();

    let trimmed = cleaned.trim_start_matches('.');
    if trimmed.is_empty() {
        return "glife-backup.json".to_string();
    }

    if trimmed.ends_with(".json") {
        trimmed.to_string()
    } else {
        format!("{trimmed}.json")
    }
}

#[tauri::command]
fn get_app_info() -> AppInfo {
    AppInfo {
        name: "GLife".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        platform: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}

#[tauri::command]
fn get_autostart_enabled(app: tauri::AppHandle) -> Result<bool, String> {
    #[cfg(desktop)]
    {
        app.autolaunch()
            .is_enabled()
            .map_err(|err| format!("Failed to read autostart status: {err}"))
    }
    #[cfg(not(desktop))]
    {
        let _ = app;
        Ok(false)
    }
}

#[tauri::command]
fn set_autostart_enabled(app: tauri::AppHandle, enabled: bool) -> Result<bool, String> {
    #[cfg(desktop)]
    {
        let autolaunch = app.autolaunch();
        if enabled {
            autolaunch
                .enable()
                .map_err(|err| format!("Failed to enable autostart: {err}"))?;
        } else {
            autolaunch
                .disable()
                .map_err(|err| format!("Failed to disable autostart: {err}"))?;
        }
        autolaunch
            .is_enabled()
            .map_err(|err| format!("Failed to verify autostart status: {err}"))
    }
    #[cfg(not(desktop))]
    {
        let _ = (app, enabled);
        Ok(false)
    }
}

#[tauri::command]
fn save_backup_to_app_data(
    app: tauri::AppHandle,
    filename: String,
    payload: String,
) -> Result<String, String> {
    serde_json::from_str::<serde_json::Value>(&payload)
        .map_err(|err| format!("Invalid JSON backup payload: {err}"))?;

    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|err| format!("Failed to resolve app data directory: {err}"))?;

    let backups_dir = app_data_dir.join("backups");
    fs::create_dir_all(&backups_dir)
        .map_err(|err| format!("Failed to create backups directory: {err}"))?;

    let safe_name = sanitize_backup_filename(&filename);
    let destination = backups_dir.join(safe_name);

    fs::write(&destination, payload.as_bytes())
        .map_err(|err| format!("Failed to write backup file: {err}"))?;

    Ok(destination.to_string_lossy().into_owned())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_opener::init());

    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_autostart::init(
        MacosLauncher::LaunchAgent,
        None,
    ));

    builder
        .invoke_handler(tauri::generate_handler![
            get_app_info,
            get_autostart_enabled,
            set_autostart_enabled,
            save_backup_to_app_data
        ])
        .run(tauri::generate_context!())
        .expect("error while running GLife Tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sanitize_prevents_path_traversal() {
        assert_eq!(sanitize_backup_filename("../../etc/passwd"), "passwd.json");
        assert_eq!(sanitize_backup_filename(".."), "glife-backup.json");
        assert_eq!(sanitize_backup_filename(""), "glife-backup.json");
    }

    #[test]
    fn sanitize_preserves_valid_backup_name() {
        assert_eq!(
            sanitize_backup_filename("glife-backup-2026-12-08.json"),
            "glife-backup-2026-12-08.json"
        );
    }

    #[test]
    fn app_info_reports_glife_version() {
        let info = get_app_info();
        assert_eq!(info.name, "GLife");
        assert_eq!(info.version, env!("CARGO_PKG_VERSION"));
        assert!(!info.platform.is_empty());
    }
}
