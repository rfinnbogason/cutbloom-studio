$ErrorActionPreference='Stop'
Push-Location (Split-Path $PSScriptRoot)
try {
 npm.cmd ci --prefix windows/tools --ignore-scripts
 if($LASTEXITCODE){throw 'Installer tools setup failed'}
 npm.cmd run build
 if($LASTEXITCODE){throw 'Web build failed'}
 node windows/stage.cjs
 if($LASTEXITCODE){throw 'Staging failed'}
 $nodeVersion=node -p process.version
 Invoke-WebRequest "https://raw.githubusercontent.com/nodejs/node/$nodeVersion/LICENSE" -OutFile windows/stage/licenses/Node.txt
 Get-ChildItem node_modules/lucide,node_modules/opentype.js -Filter '*LICENSE*' | ForEach-Object {Copy-Item $_.FullName "windows/stage/licenses/$($_.Directory.Name).txt"}
 $version='1.0.4370.26'
 $env:CUTBLOOM_WEBVIEW_SDK="$env:USERPROFILE\.nuget\packages\microsoft.web.webview2\$version"
 if(-not (Test-Path "$env:CUTBLOOM_WEBVIEW_SDK\lib\net462\Microsoft.Web.WebView2.Core.dll")){
  $env:CUTBLOOM_WEBVIEW_SDK="$PSScriptRoot\tools\webview2"
  if(-not (Test-Path "$env:CUTBLOOM_WEBVIEW_SDK\lib\net462\Microsoft.Web.WebView2.Core.dll")){
   Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile windows/tools/webview2.zip
   Expand-Archive windows/tools/webview2.zip $env:CUTBLOOM_WEBVIEW_SDK -Force
  }
 }
 $env:NSISDIR=(Resolve-Path windows/tools/node_modules/@nsis-u/makensis).Path
 Set-Location $PSScriptRoot
 & "$PSScriptRoot\compile.ps1"
 & "$env:NSISDIR\makensis.exe" /V2 setup.nsi
 if($LASTEXITCODE){throw 'Installer build failed'}
} finally { Pop-Location }
