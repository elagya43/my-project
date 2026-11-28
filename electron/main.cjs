const {app, BrowserWindow} = require("electron");
const path = require("path");
app.whenReady().then(() => {
  const w = new BrowserWindow({width: 480, height: 820, minWidth: 360, autoHideMenuBar: true, title: "Nakano AI"});
  w.loadFile(path.join(__dirname, "../public/index.html"));
});
app.on("window-all-closed", () => app.quit());
