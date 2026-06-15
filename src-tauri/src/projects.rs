use crate::errors::AppError;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProjectMeta {
    pub name: String,
    pub path: String,
    pub relative_path: String,
    pub folder_name: String,
    pub tags: Vec<String>,
    pub created: String,
    pub modified: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProjectTagCount {
    pub tag: String,
    pub count: usize,
}

#[derive(Debug, Serialize, Deserialize)]
struct ProjectConfig {
    pub name: String,
    #[serde(default)]
    pub tags: Vec<String>,
}

impl Default for ProjectConfig {
    fn default() -> Self {
        Self {
            name: String::new(),
            tags: vec![],
        }
    }
}

/// Read project.json from a project directory
fn read_project_config(project_dir: &Path) -> Result<ProjectConfig, AppError> {
    let config_path = project_dir.join("project.json");
    if !config_path.exists() {
        return Err(AppError::NotFound(format!(
            "project.json not found in {}",
            project_dir.display()
        )));
    }
    let content = fs::read_to_string(&config_path)?;
    let config: ProjectConfig = serde_json::from_str(&content)?;
    Ok(config)
}

/// Write project.json to a project directory
fn write_project_config(project_dir: &Path, config: &ProjectConfig) -> Result<(), AppError> {
    let config_path = project_dir.join("project.json");
    let content = serde_json::to_string_pretty(config)?;
    fs::write(&config_path, content)?;
    Ok(())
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

fn is_hidden(entry: &fs::DirEntry) -> bool {
    entry
        .file_name()
        .to_str()
        .map(|s| s.starts_with('.'))
        .unwrap_or(false)
}

fn is_skipped_dir(name: &str) -> bool {
    matches!(name, "node_modules" | ".git" | "target")
}

fn is_project_dir(dir_path: &Path) -> bool {
    dir_path.join("project.json").exists() && dir_path.join("README.md").exists()
}

/// Scan one level deep for project directories.
/// A project is identified by a folder containing both project.json and README.md.
/// Does NOT recurse into recognized project directories.
pub fn scan_projects(root_path: &Path) -> Result<Vec<ProjectMeta>, AppError> {
    let mut projects: Vec<ProjectMeta> = Vec::new();

    let entries = match fs::read_dir(root_path) {
        Ok(entries) => entries,
        Err(_) => return Ok(projects),
    };

    for entry in entries {
        let entry = match entry {
            Ok(e) => e,
            Err(_) => continue,
        };

        // Skip hidden entries
        if is_hidden(&entry) {
            continue;
        }

        let path = entry.path();

        // Only process directories
        if !path.is_dir() {
            continue;
        }

        // Skip common non-content directories
        if let Some(name) = path.file_name().and_then(|n| n.to_str()) {
            if is_skipped_dir(name) {
                continue;
            }
        }

        // Check if this directory is a project
        if !is_project_dir(&path) {
            continue;
        }

        // Read project config
        let config = read_project_config(&path)?;

        // Get filesystem metadata
        let metadata = fs::metadata(&path).ok();
        let created = metadata.as_ref().and_then(|m| m.created().ok());
        let modified = metadata.as_ref().and_then(|m| m.modified().ok());

        let folder_name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default();

        let relative_path = root_path
            .to_string_lossy()
            .len()
            .checked_add(1) // for the separator
            .map(|prefix_len| {
                path.to_string_lossy()[prefix_len.min(path.to_string_lossy().len())..].to_string()
            })
            .unwrap_or_else(|| folder_name.clone());

        let created_str = format_time(created);
        let modified_str = format_time(modified);

        projects.push(ProjectMeta {
            name: config.name,
            path: path.to_string_lossy().to_string(),
            relative_path,
            folder_name,
            tags: config.tags,
            created: created_str,
            modified: modified_str,
        });
    }

    // Sort by project name
    projects.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));

    Ok(projects)
}

/// Create a new project directory with project.json and README.md
pub fn create_project(parent_dir: &Path, name: &str) -> Result<PathBuf, AppError> {
    let project_dir = parent_dir.join(name);

    if project_dir.exists() {
        return Err(AppError::Io(format!(
            "Directory already exists: {}",
            project_dir.display()
        )));
    }

    fs::create_dir(&project_dir)?;

    // Create project.json
    let config = ProjectConfig {
        name: name.to_string(),
        tags: vec![],
    };
    write_project_config(&project_dir, &config)?;

    // Create README.md
    let readme_path = project_dir.join("README.md");
    let readme_content = format!("# {}\n\n", name);
    fs::write(&readme_path, readme_content)?;

    Ok(project_dir)
}

/// Rename a project by modifying only the name field in project.json.
/// Does NOT rename the folder.
pub fn rename_project(project_path: &Path, new_name: &str) -> Result<(), AppError> {
    if !project_path.is_dir() {
        return Err(AppError::NotFound(format!(
            "Project directory not found: {}",
            project_path.display()
        )));
    }

    let mut config = read_project_config(project_path)?;
    config.name = new_name.to_string();
    write_project_config(project_path, &config)?;

    Ok(())
}

/// Set (replace) the tags in a project's project.json
pub fn set_project_tags(project_path: &Path, new_tags: Vec<String>) -> Result<(), AppError> {
    if !project_path.is_dir() {
        return Err(AppError::NotFound(format!(
            "Project directory not found: {}",
            project_path.display()
        )));
    }

    let mut config = read_project_config(project_path)?;
    config.tags = new_tags;
    write_project_config(project_path, &config)?;

    Ok(())
}

/// Aggregate tags from all projects in the given root directory.
/// Returns tag counts sorted by count descending, then alphabetically.
pub fn get_project_tags(root_path: &Path) -> Result<Vec<ProjectTagCount>, AppError> {
    let projects = scan_projects(root_path)?;
    let mut tag_counts: std::collections::HashMap<String, usize> = std::collections::HashMap::new();

    for project in &projects {
        for tag in &project.tags {
            *tag_counts.entry(tag.to_lowercase()).or_insert(0) += 1;
        }
    }

    let mut counts: Vec<ProjectTagCount> = tag_counts
        .into_iter()
        .map(|(tag, count)| ProjectTagCount { tag, count })
        .collect();

    counts.sort_by(|a, b| {
        b.count
            .cmp(&a.count)
            .then_with(|| a.tag.to_lowercase().cmp(&b.tag.to_lowercase()))
    });

    Ok(counts)
}

// Tauri commands

#[tauri::command]
pub fn scan_projects_command(path: String) -> Result<Vec<ProjectMeta>, AppError> {
    let root = PathBuf::from(&path);
    if !root.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }
    scan_projects(&root)
}

#[tauri::command]
pub fn create_project_command(parent_dir: String, name: String) -> Result<String, AppError> {
    let dir = PathBuf::from(&parent_dir);
    let path = create_project(&dir, &name)?;
    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
pub fn rename_project_command(project_path: String, new_name: String) -> Result<(), AppError> {
    let path = PathBuf::from(&project_path);
    rename_project(&path, &new_name)
}

#[tauri::command]
pub fn get_project_tags_command(path: String) -> Result<Vec<ProjectTagCount>, AppError> {
    let root = PathBuf::from(&path);
    if !root.exists() {
        return Err(AppError::NotFound(format!("Path not found: {}", path)));
    }
    get_project_tags(&root)
}

#[tauri::command]
pub fn set_project_tags_command(
    project_path: String,
    tags: Vec<String>,
) -> Result<(), AppError> {
    let path = PathBuf::from(&project_path);
    set_project_tags(&path, tags)
}
