use std::path::PathBuf;
use tauri::Manager;

#[tauri::command]
pub async fn import_media_file(
    app: tauri::AppHandle,
    source_path: String,
) -> Result<String, String> {
    let source = PathBuf::from(&source_path);

    let filename = source
        .file_name()
        .ok_or_else(|| "Invalid filename".to_string())?
        .to_string_lossy()
        .to_string();

    let media_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?
        .join("media");

    std::fs::create_dir_all(&media_dir).map_err(|e| e.to_string())?;

    // Generate unique filename to avoid collisions
    let dest = media_dir.join(&filename);
    let dest = if dest.exists() {
        let stem = source
            .file_stem()
            .unwrap_or_default()
            .to_string_lossy()
            .to_string();
        let ext = source
            .extension()
            .unwrap_or_default()
            .to_string_lossy()
            .to_string();
        let timestamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis();
        media_dir.join(format!("{}_{}.{}", stem, timestamp, ext))
    } else {
        dest
    };

    std::fs::copy(&source, &dest).map_err(|e| e.to_string())?;

    Ok(dest.to_string_lossy().to_string())
}

#[tauri::command]
pub async fn get_app_media_dir(app: tauri::AppHandle) -> Result<String, String> {
    let media_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| e.to_string())?
        .join("media");

    Ok(media_dir.to_string_lossy().to_string())
}
