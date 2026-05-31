use crate::errors::AppError;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DocumentMeta {
    pub name: String,
    pub path: String,
    pub relative_path: String,
    pub extension: String,
    pub is_directory: bool,
    pub size: u64,
    pub created: String,
    pub modified: String,
    pub tags: Vec<String>,
    pub title: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Frontmatter {
    pub tags: Vec<String>,
    pub title: Option<String>,
}

/// Parse YAML frontmatter from a markdown file.
/// Expects:
/// ```markdown
/// ---
/// title: My Document
/// tags:
///   - tag1
///   - tag2
/// ---
/// ```
pub fn parse_frontmatter(path: &Path) -> Result<Frontmatter, AppError> {
    let content = std::fs::read_to_string(path)?;

    // Check if file starts with "---\n" or "---\r\n"
    let rest = if let Some(rest) = content.strip_prefix("---\n") {
        rest
    } else if let Some(rest) = content.strip_prefix("---\r\n") {
        rest
    } else {
        return Ok(Frontmatter {
            tags: vec![],
            title: None,
        });
    };

    // Find the closing "---"
    let end_marker = if let Some(pos) = rest.find("\n---") {
        pos
    } else {
        return Ok(Frontmatter {
            tags: vec![],
            title: None,
        });
    };

    let yaml_str = &rest[..end_marker];

    // Parse YAML
    let value: serde_yaml::Value = serde_yaml::from_str(yaml_str)?;

    let tags = extract_tags(&value);
    let title = value
        .get("title")
        .and_then(|v| v.as_str())
        .map(|s| s.to_string());

    Ok(Frontmatter { tags, title })
}

fn extract_tags(value: &serde_yaml::Value) -> Vec<String> {
    match value.get("tags") {
        Some(serde_yaml::Value::Sequence(seq)) => seq
            .iter()
            .filter_map(|v| v.as_str())
            .map(|s| s.to_string())
            .collect(),
        Some(serde_yaml::Value::String(s)) => vec![s.to_string()],
        _ => vec![],
    }
}

/// Scan a directory recursively for markdown (.md) files.
pub fn scan_documents(
    root_path: &Path,
    tag_filter: Option<Vec<String>>,
) -> Result<Vec<DocumentMeta>, AppError> {
    let mut documents = Vec::new();
    scan_dir(root_path, root_path, &mut documents)?;

    // Apply tag filter if specified
    if let Some(filter_tags) = tag_filter {
        if !filter_tags.is_empty() {
            documents.retain(|doc| {
                filter_tags
                    .iter()
                    .any(|ft| doc.tags.iter().any(|t| t.eq_ignore_ascii_case(ft)))
            });
        }
    }

    // Sort by modification time descending
    documents.sort_by(|a, b| b.modified.cmp(&a.modified));

    Ok(documents)
}

fn scan_dir(
    root_path: &Path,
    current_dir: &Path,
    documents: &mut Vec<DocumentMeta>,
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

        // Skip hidden files/folders (starting with .)
        if name.starts_with('.') {
            continue;
        }

        // Skip common non-content directories
        if metadata.is_dir() && (name == "node_modules" || name == ".git" || name == "target") {
            continue;
        }

        if metadata.is_dir() {
            scan_dir(root_path, &path, documents)?;
        } else if is_markdown_file(&path) {
            let relative_path = path
                .strip_prefix(root_path)
                .unwrap_or(&path)
                .to_string_lossy()
                .to_string();

            let fm = parse_frontmatter(&path).unwrap_or(Frontmatter {
                tags: vec![],
                title: None,
            });

            let created = format_time(metadata.created().ok());
            let modified = format_time(metadata.modified().ok());

            documents.push(DocumentMeta {
                name,
                path: path.to_string_lossy().to_string(),
                relative_path,
                extension: "md".to_string(),
                is_directory: false,
                size: metadata.len(),
                created,
                modified,
                tags: fm.tags,
                title: fm.title,
            });
        }
    }

    Ok(())
}

fn is_markdown_file(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|e| e.eq_ignore_ascii_case("md") || e.eq_ignore_ascii_case("markdown"))
        .unwrap_or(false)
}

fn format_time(time: Option<std::time::SystemTime>) -> String {
    time.and_then(|t| {
        chrono::DateTime::<chrono::Local>::from(t)
            .format("%Y-%m-%dT%H:%M:%S")
            .to_string()
            .into()
    })
    .unwrap_or_default()
}

/// Create a new markdown document with default frontmatter template
pub fn create_document(parent_dir: &Path, name: &str) -> Result<PathBuf, AppError> {
    let file_name = if name.ends_with(".md") {
        name.to_string()
    } else {
        format!("{}.md", name)
    };

    let file_path = parent_dir.join(&file_name);

    if file_path.exists() {
        return Err(AppError::Io(format!(
            "File already exists: {}",
            file_path.display()
        )));
    }

    let today = chrono::Local::now().format("%Y-%m-%d").to_string();
    let title = name.trim_end_matches(".md").to_string();

    let template = format!(
        "---\ntitle: {}\ntags: []\ncreated: {}\n---\n\n# {}\n\n",
        title, today, title
    );

    std::fs::write(&file_path, template)?;
    Ok(file_path)
}

// Tauri commands

#[tauri::command]
pub fn scan_documents_command(
    path: String,
    tag_filter: Option<Vec<String>>,
) -> Result<Vec<DocumentMeta>, AppError> {
    let root = PathBuf::from(&path);
    if !root.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }
    scan_documents(&root, tag_filter)
}

#[tauri::command]
pub fn create_document_command(
    parent_dir: String,
    name: String,
) -> Result<String, AppError> {
    let dir = PathBuf::from(&parent_dir);
    if !dir.exists() {
        std::fs::create_dir_all(&dir)?;
    }
    let path = create_document(&dir, &name)?;
    Ok(path.to_string_lossy().to_string())
}
