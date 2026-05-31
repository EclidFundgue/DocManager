use crate::errors::AppError;
use std::path::PathBuf;

#[tauri::command]
pub fn rename_document(old_path: String, new_name: String) -> Result<String, AppError> {
    let old = PathBuf::from(&old_path);
    if !old.exists() {
        return Err(AppError::NotFound(format!("File not found: {}", old_path)));
    }

    let parent = old
        .parent()
        .ok_or_else(|| AppError::Io("Cannot determine parent directory".to_string()))?;

    let new_path = parent.join(&new_name);

    if new_path.exists() {
        return Err(AppError::Io(format!(
            "Target already exists: {}",
            new_path.display()
        )));
    }

    std::fs::rename(&old, &new_path)?;
    Ok(new_path.to_string_lossy().to_string())
}

#[tauri::command]
pub fn delete_document(path: String) -> Result<(), AppError> {
    let file_path = PathBuf::from(&path);
    if !file_path.exists() {
        return Err(AppError::NotFound(format!("File not found: {}", path)));
    }

    // Move to recycle bin (Windows) or trash (macOS/Linux)
    trash::delete(&file_path).map_err(|e| AppError::Trash(e.to_string()))?;
    Ok(())
}

#[tauri::command]
pub fn copy_path_to_clipboard(path: String) -> Result<(), AppError> {
    let mut clipboard = arboard::Clipboard::new()
        .map_err(|e| AppError::Clipboard(e.to_string()))?;
    clipboard
        .set_text(path)
        .map_err(|e| AppError::Clipboard(e.to_string()))?;
    Ok(())
}

#[tauri::command]
pub fn reveal_in_explorer(path: String) -> Result<(), AppError> {
    let file_path = PathBuf::from(&path);
    if !file_path.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }

    // On Windows, use explorer /select to highlight the file
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg("/select,")
            .arg(&path)
            .spawn()?;
    }

    // On other platforms, open the parent directory
    #[cfg(not(target_os = "windows"))]
    {
        if let Some(parent) = file_path.parent() {
            opener::open(parent)?;
        } else {
            opener::open(&file_path)?;
        }
    }

    Ok(())
}

#[tauri::command]
pub fn copy_document(source: String, dest_dir: String) -> Result<String, AppError> {
    let src = PathBuf::from(&source);
    if !src.exists() {
        return Err(AppError::NotFound(format!("Source not found: {}", source)));
    }

    let dest = PathBuf::from(&dest_dir);
    if !dest.exists() {
        std::fs::create_dir_all(&dest)?;
    }

    let file_name = src
        .file_name()
        .ok_or_else(|| AppError::Io("Cannot determine file name".to_string()))?;

    let dest_path = dest.join(file_name);
    std::fs::copy(&src, &dest_path)?;

    Ok(dest_path.to_string_lossy().to_string())
}

#[tauri::command]
pub fn move_document(source: String, dest_dir: String) -> Result<String, AppError> {
    let src = PathBuf::from(&source);
    if !src.exists() {
        return Err(AppError::NotFound(format!("Source not found: {}", source)));
    }

    let dest = PathBuf::from(&dest_dir);
    if !dest.exists() {
        std::fs::create_dir_all(&dest)?;
    }

    let file_name = src
        .file_name()
        .ok_or_else(|| AppError::Io("Cannot determine file name".to_string()))?;

    let dest_path = dest.join(file_name);

    // Try rename first (same filesystem), fall back to copy + delete
    match std::fs::rename(&src, &dest_path) {
        Ok(_) => Ok(dest_path.to_string_lossy().to_string()),
        Err(_) => {
            // Cross-device move: copy then delete
            std::fs::copy(&src, &dest_path)?;
            trash::delete(&src).map_err(|e| AppError::Trash(e.to_string()))?;
            Ok(dest_path.to_string_lossy().to_string())
        }
    }
}

#[tauri::command]
pub fn create_folder(parent_dir: String, name: String) -> Result<String, AppError> {
    let parent = PathBuf::from(&parent_dir);
    if !parent.exists() {
        return Err(AppError::NotFound(format!(
            "Parent directory not found: {}",
            parent_dir
        )));
    }

    let new_dir = parent.join(&name);
    std::fs::create_dir(&new_dir)?;
    Ok(new_dir.to_string_lossy().to_string())
}
