use crate::errors::AppError;
use serde::{Deserialize, Serialize};
use std::path::Path;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct TreeNode {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub children: Vec<TreeNode>,
    pub doc_count: Option<usize>,
}

/// Build a recursive directory tree.
/// When `show_all_files` is true, all files are included (not just markdown).
pub fn get_directory_tree(root_path: &Path, show_all_files: bool) -> Result<TreeNode, AppError> {
    let name = root_path
        .file_name()
        .unwrap_or_default()
        .to_string_lossy()
        .to_string();

    let mut node = TreeNode {
        name,
        path: root_path.to_string_lossy().to_string(),
        is_dir: true,
        children: Vec::new(),
        doc_count: Some(0),
    };

    build_tree(root_path, &mut node, show_all_files)?;
    Ok(node)
}

fn build_tree(
    parent_path: &Path,
    parent_node: &mut TreeNode,
    show_all_files: bool,
) -> Result<(), AppError> {
    let entries = match std::fs::read_dir(parent_path) {
        Ok(entries) => entries,
        Err(_) => return Ok(()),
    };

    let mut dirs = Vec::new();
    let mut files = Vec::new();
    let mut md_count = 0usize;

    for entry in entries {
        let entry = match entry {
            Ok(e) => e,
            Err(_) => continue,
        };
        let path = entry.path();
        let metadata = match entry.metadata() {
            Ok(m) => m,
            Err(_) => continue,
        };

        let name = path
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
            .to_string();

        // Skip hidden
        if name.starts_with('.') {
            continue;
        }

        if metadata.is_dir() {
            if name == "node_modules" || name == ".git" || name == "target" {
                continue;
            }
            let mut child = TreeNode {
                name: name.clone(),
                path: path.to_string_lossy().to_string(),
                is_dir: true,
                children: Vec::new(),
                doc_count: Some(0),
            };
            build_tree(&path, &mut child, show_all_files)?;
            if let Some(ref dc) = child.doc_count {
                md_count += dc;
            }
            dirs.push(child);
        } else if show_all_files || is_markdown(&path) {
            md_count += 1;
            files.push(TreeNode {
                name,
                path: path.to_string_lossy().to_string(),
                is_dir: false,
                children: Vec::new(),
                doc_count: None,
            });
        }
    }

    // Sort: directories first (alphabetical), then files (alphabetical)
    dirs.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    files.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));

    parent_node.children = dirs;
    parent_node.children.append(&mut files);
    parent_node.doc_count = Some(md_count);

    Ok(())
}

fn is_markdown(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|e| e.eq_ignore_ascii_case("md") || e.eq_ignore_ascii_case("markdown"))
        .unwrap_or(false)
}

#[tauri::command]
pub fn get_directory_tree_command(
    path: String,
    show_all_files: Option<bool>,
) -> Result<TreeNode, AppError> {
    let root = Path::new(&path);
    if !root.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }
    get_directory_tree(root, show_all_files.unwrap_or(false))
}
