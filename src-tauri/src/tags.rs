use crate::documents::{parse_frontmatter, Frontmatter};
use crate::errors::AppError;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::Path;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct TagCount {
    pub tag: String,
    pub count: usize,
}

/// Scan all markdown files and aggregate tag counts
pub fn get_all_tags(root_path: &Path) -> Result<Vec<TagCount>, AppError> {
    let mut tag_counts: HashMap<String, usize> = HashMap::new();
    collect_tags(root_path, root_path, &mut tag_counts)?;

    let mut tags: Vec<TagCount> = tag_counts
        .into_iter()
        .map(|(tag, count)| TagCount { tag, count })
        .collect();

    // Sort by count descending, then alphabetically
    tags.sort_by(|a, b| b.count.cmp(&a.count).then_with(|| a.tag.cmp(&b.tag)));

    Ok(tags)
}

fn collect_tags(
    root_path: &Path,
    current_dir: &Path,
    tag_counts: &mut HashMap<String, usize>,
) -> Result<(), AppError> {
    let entries = std::fs::read_dir(current_dir)?;

    for entry in entries {
        let entry = entry?;
        let path = entry.path();
        let metadata = entry.metadata()?;

        let name = path
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
            .to_string();

        if name.starts_with('.') {
            continue;
        }

        if metadata.is_dir() {
            if name != "node_modules" && name != ".git" && name != "target" {
                collect_tags(root_path, &path, tag_counts)?;
            }
        } else if path
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.eq_ignore_ascii_case("md"))
            .unwrap_or(false)
        {
            if let Ok(Frontmatter { tags, .. }) = parse_frontmatter(&path) {
                for tag in tags {
                    *tag_counts.entry(tag).or_insert(0) += 1;
                }
            }
        }
    }

    Ok(())
}

// Tauri command

#[tauri::command]
pub fn get_all_tags_command(path: String) -> Result<Vec<TagCount>, AppError> {
    let root = Path::new(&path);
    if !root.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }
    get_all_tags(root)
}
