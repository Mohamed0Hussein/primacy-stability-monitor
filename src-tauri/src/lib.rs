//! Desktop shell for Primacy Stability Monitor (replaces Electron's
//! src/electron-start.js, preload.js and error-log.js).
//!
//! The React app talks to this through src/platform/desktop.ts:
//!   commands: log_error, toggle_devtools, print_page, download_update, install_update
//!   events:   update:available, update:downloaded, update:error

mod error_log;

use std::sync::Mutex;
use std::time::Duration;

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};
use tauri_plugin_updater::{Update, UpdaterExt};

const UPDATE_CHECK_INTERVAL: Duration = Duration::from_secs(4 * 60 * 60);

#[derive(Clone, Serialize)]
struct UpdateInfo {
    version: String,
}

/// The update found by the last check, and its bytes once downloaded.
#[derive(Default)]
struct Updates {
    pending: Mutex<Option<Update>>,
    downloaded: Mutex<Option<Vec<u8>>>,
}

fn log(app: &AppHandle, source: &str, message: &str, stack: &str) {
    if let Ok(dir) = app.path().app_log_dir() {
        // Logging must never take the app down.
        let _ = error_log::append(&dir, source, message, stack);
    }
}

#[tauri::command]
fn log_error(app: AppHandle, source: String, message: String, stack: Option<String>) {
    log(&app, &source, &message, stack.as_deref().unwrap_or(""));
}

#[tauri::command]
fn toggle_devtools(window: WebviewWindow) {
    if window.is_devtools_open() {
        window.close_devtools();
    } else {
        window.open_devtools();
    }
}

/// window.print() isn't reliable in every system web view (notably WebKitGTK
/// on Linux), so printing goes through the native web view instead.
#[tauri::command]
fn print_page(window: WebviewWindow) -> Result<(), String> {
    window.print().map_err(|e| e.to_string())
}

/// Automatic check: tells the page when an update exists. Failures (offline,
/// .deb installs that can't self-update) are logged, not shown, so the user
/// isn't nagged every four hours.
async fn check_for_updates(app: AppHandle) {
    let result = async { Ok::<_, tauri_plugin_updater::Error>(app.updater()?.check().await?) }.await;
    match result {
        Ok(Some(update)) => {
            let info = UpdateInfo { version: update.version.clone() };
            *app.state::<Updates>().pending.lock().unwrap() = Some(update);
            let _ = app.emit("update:available", info);
        }
        Ok(None) => {}
        Err(e) => log(&app, "updater:check", &e.to_string(), ""),
    }
}

fn fail(app: &AppHandle, what: &str, e: impl ToString) -> String {
    let message = e.to_string();
    log(app, what, &message, "");
    let _ = app.emit("update:error", message.clone());
    message
}

#[tauri::command]
async fn download_update(app: AppHandle, updates: State<'_, Updates>) -> Result<(), String> {
    let update = updates.pending.lock().unwrap().clone();
    let Some(update) = update else {
        return Err(fail(&app, "updater:download", "No update to download"));
    };
    let bytes = update
        .download(|_, _| {}, || {})
        .await
        .map_err(|e| fail(&app, "updater:download", e))?;
    *updates.downloaded.lock().unwrap() = Some(bytes);
    let _ = app.emit("update:downloaded", UpdateInfo { version: update.version.clone() });
    Ok(())
}

#[tauri::command]
async fn install_update(app: AppHandle, updates: State<'_, Updates>) -> Result<(), String> {
    let update = updates.pending.lock().unwrap().clone();
    let bytes = updates.downloaded.lock().unwrap().take();
    let (Some(update), Some(bytes)) = (update, bytes) else {
        return Err(fail(&app, "updater:install", "Download the update first"));
    };
    // On Windows this hands over to the installer, which closes the app itself.
    update.install(bytes).map_err(|e| fail(&app, "updater:install", e))?;
    app.restart();
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Updates::default())
        .invoke_handler(tauri::generate_handler![
            log_error,
            toggle_devtools,
            print_page,
            download_update,
            install_update
        ])
        .setup(|app| {
            let handle = app.handle().clone();

            // Panics in the shell go to the same error log as page errors.
            if let Ok(dir) = handle.path().app_log_dir() {
                let default_hook = std::panic::take_hook();
                std::panic::set_hook(Box::new(move |info| {
                    let _ = error_log::append(&dir, "main:panic", &info.to_string(), "");
                    default_hook(info);
                }));
            }

            // Version in the title bar, as in the Electron app.
            if let Some(window) = app.get_webview_window("main") {
                let version = &app.package_info().version;
                let _ = window.set_title(&format!("Primacy Stability Monitor v{version}"));
            }

            // Installed builds only: check now and every 4 hours.
            if !cfg!(debug_assertions) {
                tauri::async_runtime::spawn(async move {
                    loop {
                        check_for_updates(handle.clone()).await;
                        tokio::time::sleep(UPDATE_CHECK_INTERVAL).await;
                    }
                });
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Primacy Stability Monitor");
}
