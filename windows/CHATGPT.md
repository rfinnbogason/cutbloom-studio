# Connect ChatGPT to CutBloom Studio

Use CutBloom Studio 1.1 or later. The Windows app and the connector share the same autosaved canvas. The connection uses OpenAI Secure MCP Tunnel and does not require an inbound port.

1. Create a tunnel in [OpenAI Platform tunnel settings](https://platform.openai.com/settings/organization/tunnels). Associate it with the ChatGPT workspace that will use it. You need permission to manage or use tunnels and add custom MCP servers in that workspace. See [OpenAI's Secure MCP Tunnel guide](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels).
2. Download and extract the Windows x64 ZIP from [OpenAI's tunnel-client releases](https://github.com/openai/tunnel-client/releases/latest). In PowerShell, open the folder containing `tunnel-client.exe`.
3. Initialize the profile with your tunnel ID. Keep the runtime key out of chat and out of the profile file.

```powershell
$runtime = Join-Path $env:LOCALAPPDATA 'Programs\CutBloom Studio\runtime'
$command = ('"' + (Join-Path $runtime 'node.exe') + '" "' + (Join-Path $runtime 'server.mjs') + '" --chatgpt').Replace('\','/')
.\tunnel-client.exe init --profile cutbloom --tunnel-id 'tunnel_YOUR_ID' --mcp-command $command
$env:CONTROL_PLANE_API_KEY = [Net.NetworkCredential]::new('', (Read-Host 'Tunnel runtime key' -AsSecureString)).Password
.\tunnel-client.exe run --profile cutbloom
```

4. Keep the client running. In ChatGPT, add a custom MCP server, choose **Tunnel**, and select the tunnel you just associated. Choose the CutBloom connector in a new chat.
5. Attach a PNG, JPEG, WebP, GIF or AVIF image under 12 MB. Ask “Import this picture into CutBloom, trace it, add the text Summer Club, and show me the preview.” Changes appear in the Windows app. Use Undo to reverse them.

## Claude Desktop

Choose **Set up Claude Desktop** in CutBloom Studio and restart Claude. In a Claude surface that supports local MCP, ask Claude to show the CutBloom canvas. For picture import, open **Picture inbox** in CutBloom, drop an image there, and ask Claude to import it by filename. Claude can then trace, move, resize or recolor the layer.

