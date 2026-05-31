use crate::config::load_config;
use crate::errors::AppError;
use std::path::PathBuf;

/// Validate that the Typora executable path exists
fn get_typora_path() -> Result<PathBuf, AppError> {
    let config = load_config()?;
    let path = config
        .typora_path
        .ok_or_else(|| AppError::Config("Typora path not configured".to_string()))?;

    let exe_path = PathBuf::from(&path);
    if !exe_path.exists() {
        return Err(AppError::NotFound(format!(
            "Typora executable not found at: {}",
            path
        )));
    }

    Ok(exe_path)
}

#[tauri::command]
pub fn open_in_typora(path: String) -> Result<(), AppError> {
    let typora_path = get_typora_path()?;

    std::process::Command::new(&typora_path)
        .arg(&path)
        .spawn()
        .map_err(|e| AppError::Io(format!("Failed to launch Typora: {}", e)))?;

    Ok(())
}

#[tauri::command]
pub fn validate_typora_path(path: String) -> Result<bool, AppError> {
    let exe_path = PathBuf::from(&path);
    Ok(exe_path.exists() && exe_path.is_file())
}
