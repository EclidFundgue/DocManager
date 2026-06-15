use crate::errors::AppError;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct WindowBounds {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AppConfig {
    pub version: String,
    pub library_path: Option<String>,
    pub project_path: Option<String>,
    pub typora_path: Option<String>,
    pub window_bounds: Option<WindowBounds>,
    pub show_hidden_files: bool,
    pub recent_files: Vec<String>,
    pub last_active_dir: Option<String>,
    pub expanded_dirs: Vec<String>,
    pub theme: String,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            version: "1".to_string(),
            library_path: None,
            project_path: None,
            typora_path: None,
            window_bounds: Some(WindowBounds {
                x: 100,
                y: 100,
                width: 1280,
                height: 860,
            }),
            show_hidden_files: false,
            recent_files: vec![],
            last_active_dir: None,
            expanded_dirs: vec![],
            theme: "dark".to_string(),
        }
    }
}

impl AppConfig {
    pub fn is_configured(&self) -> bool {
        self.library_path.is_some() && self.typora_path.is_some()
    }
}

/// Get the configuration directory.
/// Priority:
/// 1. DM_CONFIG_DIR environment variable
/// 2. config/ folder next to the executable (portable mode)
pub fn config_dir() -> PathBuf {
    // Check environment variable first
    if let Ok(dir) = std::env::var("DM_CONFIG_DIR") {
        let path = PathBuf::from(dir);
        if path.exists() || path.parent().is_some() {
            return path;
        }
    }

    // Default: config/ folder next to the executable
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(exe_dir) = exe_path.parent() {
            return exe_dir.join("config");
        }
    }

    // Fallback
    PathBuf::from("config")
}

fn config_file_path() -> PathBuf {
    config_dir().join("config.json")
}

/// Load configuration from disk
pub fn load_config() -> Result<AppConfig, AppError> {
    let path = config_file_path();
    if !path.exists() {
        return Ok(AppConfig::default());
    }
    let content = std::fs::read_to_string(&path)?;
    let config: AppConfig = serde_json::from_str(&content)?;
    Ok(config)
}

/// Save configuration to disk
pub fn save_config(config: &AppConfig) -> Result<(), AppError> {
    let dir = config_dir();
    std::fs::create_dir_all(&dir)?;
    let path = config_file_path();
    let content = serde_json::to_string_pretty(config)?;
    std::fs::write(&path, content)?;
    Ok(())
}

// Tauri commands

#[tauri::command]
pub fn load_config_command() -> Result<AppConfig, AppError> {
    load_config()
}

#[tauri::command]
pub fn save_config_command(config: AppConfig) -> Result<(), AppError> {
    save_config(&config)
}

#[tauri::command]
pub fn get_config_dir() -> String {
    config_dir().to_string_lossy().to_string()
}
