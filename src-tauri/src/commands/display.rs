use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct MonitorInfo {
    pub name: String,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub scale_factor: f64,
    pub is_primary: bool,
}

#[tauri::command]
pub async fn list_monitors(app: tauri::AppHandle) -> Result<Vec<MonitorInfo>, String> {
    let monitors = app.available_monitors().map_err(|e| e.to_string())?;
    let primary = app.primary_monitor().map_err(|e| e.to_string())?;

    let result: Vec<MonitorInfo> = monitors
        .iter()
        .map(|m| {
            let is_primary = primary
                .as_ref()
                .map_or(false, |p| p.name() == m.name());
            MonitorInfo {
                name: m.name().map_or("Unknown".to_string(), |n| n.to_string()),
                x: m.position().x,
                y: m.position().y,
                width: m.size().width,
                height: m.size().height,
                scale_factor: m.scale_factor(),
                is_primary,
            }
        })
        .collect();

    Ok(result)
}
