import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'electron-updater';
const { autoUpdater } = pkg;
import { logError } from './error-log.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;

let mainWindow = null;

function sendToRenderer(channel, payload) {
  mainWindow?.webContents.send(channel, payload);
}

autoUpdater.on('update-available', (info) => {
  sendToRenderer('update:available', { version: info.version });
});

autoUpdater.on('update-downloaded', (info) => {
  sendToRenderer('update:downloaded', { version: info.version });
});

autoUpdater.on('error', (err) => {
  sendToRenderer('update:error', err?.message || 'Update check failed');
});

ipcMain.on('log:error', (_event, entry) => {
  logError(entry?.source ?? 'renderer', { message: entry?.message, stack: entry?.stack });
});

process.on('uncaughtException', (err) => logError('main:uncaughtException', err));
process.on('unhandledRejection', (reason) => logError('main:unhandledRejection', reason));

ipcMain.handle('update:download', () => {
  return autoUpdater.downloadUpdate();
});

ipcMain.handle('update:install', () => {
  autoUpdater.quitAndInstall();
});

const UPDATE_CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000;

function checkForUpdates() {
  autoUpdater.checkForUpdates().catch((err) => {
    sendToRenderer('update:error', err?.message || 'Update check failed');
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    title: `Primacy Stability Monitor v${app.getVersion()}`,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    width: 1920,
    height: 1080,
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  // Keep the version in the title bar — don't let the page's <title> overwrite it
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
  });

  // Load your React app
  if (app.isPackaged) {
    // If packaged, load the built index.html from dist
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    // If in development, load from the Vite dev server
    mainWindow.loadURL("http://localhost:5173");
  }

  // The app menu is hidden in installed builds, which also removes the usual
  // DevTools shortcuts. Keep F12 / Ctrl+Shift+I working for troubleshooting.
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const key = input.key.toLowerCase();
    const devtools = key === 'f12' || ((input.control || input.meta) && input.shift && key === 'i');
    if (devtools) {
      mainWindow.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('did-fail-load', (_event, code, description, url) => {
    logError('did-fail-load', new Error(`${code} ${description} ${url}`));
  });

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    logError('render-process-gone', new Error(`reason: ${details.reason}, exitCode: ${details.exitCode}`));
    if (details.reason !== 'clean-exit') mainWindow?.reload();
  });

  mainWindow.maximize();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', () => {
  // Default File/Edit/View/Window/Help menu bar is only useful during
  // development (DevTools shortcuts etc.) — hide it from real users.
  if (app.isPackaged) {
    Menu.setApplicationMenu(null);
  }

  createWindow();

  if (app.isPackaged) {
    checkForUpdates();
    setInterval(checkForUpdates, UPDATE_CHECK_INTERVAL_MS);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});