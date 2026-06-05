use crate::documents::{parse_frontmatter, Frontmatter};
use crate::errors::AppError;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::Path;

/// Helper: build a serde_yaml::Value sequence from a list of tag strings
fn build_tags_value(tags: &[String]) -> serde_yaml::Value {
    serde_yaml::Value::Sequence(
        tags.iter()
            .map(|t| serde_yaml::Value::String(t.clone()))
            .collect(),
    )
}

/// Replace the tags field in a markdown file's YAML frontmatter.
/// Preserves all other frontmatter fields by round-tripping through serde_yaml::Value.
pub fn set_tags_in_file(path: &Path, new_tags: &[String]) -> Result<(), AppError> {
    let content = std::fs::read_to_string(path)?;
    let tags_value = build_tags_value(new_tags);

    // Extract YAML block and body — handles \n and \r\n line endings
    let (yaml_str, body): (String, String) = if let Some(rest) = content.strip_prefix("---\n") {
        match rest.find("\n---") {
            Some(pos) => (rest[..pos].to_string(), rest[pos + 4..].to_string()),
            None => (String::new(), format!("\n{}", content)),
        }
    } else if let Some(rest) = content.strip_prefix("---\r\n") {
        match rest.find("\n---") {
            Some(pos) => (rest[..pos].to_string(), rest[pos + 4..].to_string()),
            None => (String::new(), format!("\n{}", content)),
        }
    } else {
        (String::new(), format!("\n{}", content))
    };

    // Build the YAML mapping — reuse existing frontmatter if present, else start fresh
    let mut value = if yaml_str.is_empty() {
        serde_yaml::Value::Mapping(serde_yaml::Mapping::new())
    } else {
        serde_yaml::from_str(&yaml_str)?
    };

    // Insert or replace the tags key — ensure we're working with a Mapping
    if let serde_yaml::Value::Mapping(ref mut map) = value {
        map.insert(
            serde_yaml::Value::String("tags".to_string()),
            tags_value,
        );
    }

    let modified_yaml = serde_yaml::to_string(&value)?
        .replace("tags: []\n", "tags:\n");
    // modified_yaml ends with \n, which serves as the newline before closing ---
    let new_content = format!("---\n{}---{}", modified_yaml, body);
    std::fs::write(path, new_content)?;

    Ok(())
}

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

// Tauri commands

#[tauri::command]
pub fn get_all_tags_command(path: String) -> Result<Vec<TagCount>, AppError> {
    let root = Path::new(&path);
    if !root.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }
    get_all_tags(root)
}

#[tauri::command]
pub fn set_tags_command(path: String, tags: Vec<String>) -> Result<(), AppError> {
    let file_path = Path::new(&path);
    if !file_path.exists() {
        return Err(AppError::NotFound(format!("File not found: {}", path)));
    }
    set_tags_in_file(file_path, &tags)
}
