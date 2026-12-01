; Script generated for Safe Exam Browser Installer
#define MyAppName "Safe Exam Browser"
#define MyAppVersion "3.8.0"
#define MyAppPublisher "ETH Zürich"
#define MyAppURL "https://safeexambrowser.org"
#define MyAppExeName "SafeExamBrowser.exe"

[Setup]
AppId={{D8C9A310-9118-4720-A22C-58EBE2C20822}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\SafeExamBrowser
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
OutputDir=..\installer_output
OutputBaseFilename=SafeExamBrowser_Setup
SetupIconFile=..\src\SafeExamBrowser.Runtime\SafeExamBrowser.ico
WizardImageFile=wizard_large.bmp
WizardSmallImageFile=wizard_small.bmp
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64compatible
DisableProgramGroupPage=yes

; Full Windows Executable Metadata
VersionInfoVersion=3.8.0.0
VersionInfoCompany={#MyAppPublisher}
VersionInfoDescription=Safe Exam Browser Setup (Windows 64-Bit)
VersionInfoCopyright=Copyright (C) 2025 ETH Zürich, IT Services. Licensed under MPL 2.0.
VersionInfoProductName={#MyAppName}
VersionInfoProductVersion=3.8.0.0

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\FeraExam_Release\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; IconFilename: "{app}\SafeExamBrowser.ico"
Name: "{group}\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; IconFilename: "{app}\SafeExamBrowser.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#MyAppName}}"; Flags: nowait postinstall skipifsilent
