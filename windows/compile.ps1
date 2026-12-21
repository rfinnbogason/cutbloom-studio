$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$wv=$env:CUTBLOOM_WEBVIEW_SDK
Copy-Item "$wv\lib\net462\Microsoft.Web.WebView2.Core.dll","$wv\lib\net462\Microsoft.Web.WebView2.WinForms.dll","$wv\runtimes\win-x64\native\WebView2Loader.dll" stage
Copy-Item "$wv\LICENSE.txt" stage/licenses/WebView2.txt
Copy-Item "$wv\NOTICE.txt" stage/licenses/WebView2-Notice.txt
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /win32icon:stage/flower.ico /out:stage/CutBloom.exe /r:stage/Microsoft.Web.WebView2.Core.dll /r:stage/Microsoft.Web.WebView2.WinForms.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll Studio.cs
if($LASTEXITCODE){throw 'Compilation failed'}
