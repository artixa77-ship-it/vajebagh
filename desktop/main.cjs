const {app, BrowserWindow, Menu} = require('electron');
const path = require('node:path');
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    title: 'واژه‌باغ', width: 510, height: 875, minWidth: 340, minHeight: 530,
    backgroundColor: '#103953', webPreferences: {
      sandbox: true, contextIsolation: true, nodeIntegration: false,
      autoplayPolicy: 'no-user-gesture-required'
    }
  });
  win.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  win.webContents.on('will-navigate', event => event.preventDefault());
  await win.loadFile(path.join(__dirname,'index.html'));
});
app.on('window-all-closed', () => app.quit());
