# CutBloom Studio

A free, open-source editor for cutting designs. Start with 55 built-in shapes and 19 freely licensed fonts, turn a picture into a cut path, or use a local AI assistant to edit the canvas. Export layered SVG, cut SVG or PNG.

**Windows 10 and 11 (64-bit)** — download `CutBloom-Studio-Setup.exe` from [Releases](https://github.com/rfinnbogason/cutbloom-studio/releases/latest). Run the installer and open CutBloom Studio from Start. The installer is unsigned and uses Microsoft Edge WebView2. All editor features and assets are free. External AI services may have their own terms or charges.

## From source

Run `npm ci`, `npm run build`, and `npm start` with Node.js 22. Open http://127.0.0.1:47314. See the [Windows build guide](windows/README.md) to rebuild the installer.
## Your first cut

1. Choose File → Save project copy to keep an editable JSON snapshot. The current canvas autosaves in canvas.json. Undo history lasts until the local server restarts.
2. Choose File → New blank mat. Set the square mat size before designing. Resizing scales the artwork.
3. Drop or paste a picture. Choose Trace image and move the threshold until the silhouette looks right. Invert for light artwork on a dark background. Undo restores the photo. Imported SVG files also become pictures.
4. Choose Text, type a word and pick a style. Drag an object to move it or drag its lower right handle to resize. The toolbar sets dimensions in inches and rotation in degrees. Select a layer to duplicate, delete or reorder it. Ctrl+Z undoes edits.
5. Export → Cut SVG traces the visible design at 1800 pixels across and merges each color into one path. It clips to the mat and removes covered areas. Check small details and seams. Layered SVG keeps overlaps and outlines text. PNG produces a transparent 3000 × 3000 image.
6. Import your SVG in your cutting software. Verify dimensions, color separation and cut preview before using material. No direct cutter control is included.

## AI access

For ChatGPT or another chat app, select Connect AI → ChatGPT or another chat app. Copy the instructions into chat with your picture or description. Paste the JSON reply, preview the design, then add it or replace the canvas. This mode requires no public server.

Claude Desktop is configured on this PC. Quit and reopen Claude to load CutBloom. For other local clients open Connect AI → Local MCP setup and copy the configuration into your local MCP client's server settings. If the settings already contain mcpServers, merge just the CutBloom entry into that object. Restart the client and keep the local server running.

Place PNG, JPEG, WebP or SVG files in the picture inbox. Open it from the Windows menu or use the Inbox folder in the source checkout. Try asking the connected assistant “List my inbox, import the flower, center it and show me the preview.” The assistant can also supply base64 image data, paths, shapes and text. Actual attachment access depends on the client.

The local connector starts the editor server automatically. The stdio entry point is node server.mjs --stdio. Streamable HTTP is available at http://127.0.0.1:47314/mcp with Authorization set to Bearer followed by a space and the contents of connector.key. Keep that file private. Tools include canvas, preview, inbox, import_picture, add, edit, remove, trace, cut_svg and svg. Coordinates run from 0 to 1000 across the mat, measured from the top left. Paths use a local 0 to 100 coordinate system.

Connected clients can read and change the entire active design and import Inbox files. Only connect trusted clients. Cloud-hosted clients such as ChatGPT cannot use this local address directly. A separately hosted HTTPS MCP gateway with compatible authentication is required. No gateway or public sharing is enabled. Do not forward the editor port publicly.

## Development

npm run build rebundles app.js. npm test runs a separate temporary server on port 47313 and tests Chrome and both MCP transports. Chrome must be installed. Use the desktop launcher after restarting Windows. To stop the server, end the Node process running this directory's server.mjs.





## Licensing

The original editor, built-in shapes, and Windows launcher are available under the [MIT License](LICENSE). The font packages retain their respective notices in the installed runtime. Node.js, WebView2, and bundled libraries retain their own terms.
