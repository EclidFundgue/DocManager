pub mod config;
pub mod documents;
pub mod errors;
pub mod file_ops;
pub mod projects;
pub mod tags;
pub mod tree;
pub mod typora;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .setup(|app| {
            // Log startup
            let _window = app.get_webview_window("main").unwrap();
            #[cfg(debug_assertions)]
            {
                _window.open_devtools();
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            config::load_config_command,
            config::save_config_command,
            config::get_config_dir,
            documents::scan_documents_command,
            documents::create_document_command,
            file_ops::rename_document,
            file_ops::delete_document,
            file_ops::copy_path_to_clipboard,
            file_ops::reveal_in_explorer,
            file_ops::copy_document,
            file_ops::move_document,
            file_ops::create_folder,
            typora::open_in_typora,
            typora::validate_typora_path,
            tree::get_directory_tree_command,
            tags::get_all_tags_command,
            tags::set_tags_command,
            projects::scan_projects_command,
            projects::create_project_command,
            projects::rename_project_command,
            projects::get_project_tags_command,
            projects::set_project_tags_command,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Document Manager");
}
