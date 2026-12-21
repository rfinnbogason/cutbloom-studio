# Windows build

Use 64-bit Windows with Node.js 22 and Microsoft Edge WebView2. Run:

```powershell
npm ci
npm run build:windows
```

The build fetches the pinned WebView2 SDK and installer compiler when missing. The output is `windows/CutBloom-Studio-Setup.exe`. The installer is per-user and uses Microsoft's free WebView2 Runtime, which is already installed on most Windows 10 and 11 PCs. It bundles Node.js so users can launch from the Start menu without a terminal. Uninstalling preserves the autosave and picture inbox under `%LOCALAPPDATA%\CutBloomStudio`.

The desktop build uses its own project folder. To bring over a design from the browser edition, use **File → Save project copy**, then open the JSON file in the desktop app. To switch an existing Claude connector, use **Set up Claude Desktop** in the desktop menu and restart Claude.
