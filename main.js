const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let mainWin = null;

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1366,
    height: 840,
    minWidth: 1024,
    minHeight: 680,
    title: 'BioLab 3D — Phòng Thí Nghiệm Sinh Học 10',
    backgroundColor: '#0e1b18',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWin.loadFile(path.join(__dirname, 'index.html'));
}

function setupAutoUpdater() {
  // Chỉ kiểm tra cập nhật khi đang chạy bản .exe đã đóng gói
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => {
    console.log('Phát hiện bản cập nhật mới:', info.version);
  });

  autoUpdater.on('update-downloaded', (info) => {
    dialog
      .showMessageBox(mainWin, {
        type: 'info',
        title: 'BioLab 3D — Có bản cập nhật mới',
        message: `Đã tải xong phiên bản BioLab 3D ${info.version}.`,
        detail: 'Khởi động lại ứng dụng ngay bây giờ để áp dụng bản cập nhật?',
        buttons: ['Cập nhật ngay', 'Để sau'],
        defaultId: 0
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
  });

  autoUpdater.on('error', (err) => {
    console.error('Lỗi autoUpdater:', err);
  });

  autoUpdater.checkForUpdatesAndNotify();
}

app.whenReady().then(() => {
  createWindow();
  setupAutoUpdater();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});