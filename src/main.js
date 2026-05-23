const { app, BrowserWindow, Tray, Menu, Notification, nativeImage, ipcMain } = require('electron')
const path = require('path')

let mainWindow
let tray
let isQuitting = false

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 560,
    resizable: false,
    maximizable: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
    titleBarStyle: 'hiddenInset',
    transparent: true,
    frame: false,
    roundedCorners: true,
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })
}

function createTray() {
  // Generate a simple 16x16 red PNG data URI for tray
  // We'll use a base64 encoded minimal PNG (1x1 red pixel scaled)
  // Actually let's just create an empty NativeImage and tint it
  const icon = nativeImage.createEmpty()
  // Can't easily tint empty. Let's use a 1x1 data URI.
  const redPngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAABmJLR0QAAAAAAAD5Q7t/AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAB3RJTUUH5gUUCig0HNaoiQAAAB1pVFh0Q29tbWVudAAAAAAAQ3JlYXRlZCB3aXRoIEdJTVBkLmUHAAAAjklEQVQ4y62Tyw2AMBBE30wByZqoBEm0QAdUQj90QAdUQjmU4IiCZ2F5sx/bsmb5SMqV1AFrYK1jDByBOzADh8qUgQmwNHEGVsAs0gLWwKHKlIEHcKsyZeAB3Kv8MnCAxyrPDLzgscoTAy94rPLEwAseqzwx8ILHKk8MvOCxyhMDL3is8sTACx6rPDHwgscqT/ya8A1nk0uS+AQ5SQAAAABJRU5ErkJggg=='
  const trayIcon = nativeImage.createFromBuffer(Buffer.from(redPngBase64, 'base64'))
  tray = new Tray(trayIcon.resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          if (mainWindow.isMinimized()) mainWindow.restore()
          mainWindow.focus()
        }
      },
    },
    {
      label: '退出',
      click: () => {
        isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setToolTip('番茄钟')
  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })
}

ipcMain.handle('notify', async (_event, title, body) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show()
  }
})

app.whenReady().then(() => {
  createWindow()
  createTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
    else if (mainWindow) mainWindow.show()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Do nothing; keep app running via tray on Windows/Linux
  }
})

app.on('before-quit', () => {
  isQuitting = true
})
