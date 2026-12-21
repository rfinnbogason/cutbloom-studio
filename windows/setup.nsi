Unicode true
!include "MUI2.nsh"
Name "CutBloom Studio"
OutFile "CutBloom-Studio-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\CutBloom Studio"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "stage\flower.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\CutBloom.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 IfFileExists "$INSTDIR\runtime\node.exe" 0 +2
 ExecWait '"$INSTDIR\runtime\node.exe" "$INSTDIR\runtime\server.mjs" --stop'
 File /r "stage\*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 SetOutPath "$INSTDIR"
 CreateShortcut "$SMPROGRAMS\CutBloom Studio.lnk" "$INSTDIR\CutBloom.exe"
 CreateShortcut "$DESKTOP\CutBloom Studio.lnk" "$INSTDIR\CutBloom.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CutBloomStudio" "DisplayName" "CutBloom Studio"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CutBloomStudio" "DisplayVersion" "1.1.0"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CutBloomStudio" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CutBloomStudio" "DisplayIcon" "$INSTDIR\CutBloom.exe"
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 IfFileExists "$INSTDIR\runtime\node.exe" 0 +2
 ExecWait '"$INSTDIR\runtime\node.exe" "$INSTDIR\runtime\server.mjs" --stop'
 ExecWait '"$INSTDIR\runtime\node.exe" "$INSTDIR\runtime\claude.cjs" --remove'
 Delete "$SMPROGRAMS\CutBloom Studio.lnk"
 Delete "$DESKTOP\CutBloom Studio.lnk"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CutBloomStudio"
 RMDir /r /REBOOTOK "$INSTDIR\runtime"
 RMDir /r "$INSTDIR\licenses"
 Delete "$INSTDIR\CutBloom.exe"
 Delete "$INSTDIR\flower.ico"
 Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
 Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
 Delete "$INSTDIR\WebView2Loader.dll"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd

