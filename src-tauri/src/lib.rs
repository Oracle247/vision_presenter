mod commands;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            commands::display::list_monitors,
            commands::media::import_media_file,
            commands::media::get_app_media_dir,
            commands::bible::read_text_file,
        ])
        .setup(|app| {
            // Ensure media directory exists
            let app_data = app.path().app_data_dir().expect("Failed to get app data dir");
            let media_dir = app_data.join("media");
            std::fs::create_dir_all(&media_dir).ok();
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Vision Presenter");
}
