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

[Code]
var
  TokenPage: TWizardPage;
  RequestEdit: TNewEdit;
  TokenEdit: TNewEdit;
  GeneratedRequestCode: string;
  ExpectedTokenCode: string;

function ComputeMachineRequestCode(): string;
var
  MachineId: string;
  I, H, Code: Integer;
begin
  if not RegQueryStringValue(HKLM64, 'SOFTWARE\Microsoft\Cryptography', 'MachineGuid', MachineId) then
    MachineId := '';
  if MachineId = '' then
    MachineId := GetComputerNameString + '|' + GetUserNameString;

  H := 7193;
  for I := 1 to Length(MachineId) do
  begin
    H := ((H * 31) + Ord(MachineId[I]) + (I * 19)) mod 10000000;
  end;
  Code := 100000 + (H mod 900000);
  Result := IntToStr(Code);
end;

function ComputeTokenFromRequest(const ReqCode: string): string;
var
  S: array[0..5] of Integer;
  R, I, D, State, Mix, TokenNum: Integer;
begin
  S[0] := 7391;
  S[1] := 4823;
  S[2] := 9157;
  S[3] := 2649;
  S[4] := 8317;
  S[5] := 5923;

  State := 538191;
  for R := 0 to 7 do
  begin
    for I := 0 to 5 do
    begin
      D := Ord(ReqCode[I + 1]) - Ord('0');
      State := (State * 33 + D * 17 + S[I] + R * 137) mod 10000000;
      Mix := (S[(I + R) mod 6] * 13) mod 1000000;
      State := (State xor Mix) mod 10000000;
    end;
  end;

  TokenNum := State mod 1000000;
  Result := IntToStr(TokenNum);
  while Length(Result) < 6 do
    Result := '0' + Result;
end;

function InitializeSetup(): Boolean;
var
  ParamToken: string;
begin
  GeneratedRequestCode := ComputeMachineRequestCode();
  ExpectedTokenCode := ComputeTokenFromRequest(GeneratedRequestCode);

  if WizardSilent() then
  begin
    ParamToken := Trim(ExpandConstant('{param:TOKEN|}'));
    if ParamToken <> ExpectedTokenCode then
    begin
      Result := False;
      Exit;
    end;
  end;

  Result := True;
end;

procedure InitializeWizard();
var
  InfoLabel, ReqLabel, TokLabel: TNewStaticText;
begin
  TokenPage := CreateCustomPage(
    wpWelcome,
    'Aktivasi Installer (Token 6 Angka)',
    'Masukkan kode token aktivasi 6 angka untuk melanjutkan instalasi.'
  );

  InfoLabel := TNewStaticText.Create(TokenPage);
  InfoLabel.Parent := TokenPage.Surface;
  InfoLabel.Left := 0;
  InfoLabel.Top := 0;
  InfoLabel.Width := TokenPage.SurfaceWidth;
  InfoLabel.Height := 36;
  InfoLabel.WordWrap := True;
  InfoLabel.Caption := 'Kirimkan Kode Request 6 angka di bawah ini kepada pemilik/admin untuk mendapatkan Kode Token aktivasi.';

  ReqLabel := TNewStaticText.Create(TokenPage);
  ReqLabel.Parent := TokenPage.Surface;
  ReqLabel.Left := 0;
  ReqLabel.Top := 48;
  ReqLabel.Caption := 'Kode Request Anda (6 Angka):';

  RequestEdit := TNewEdit.Create(TokenPage);
  RequestEdit.Parent := TokenPage.Surface;
  RequestEdit.Left := 0;
  RequestEdit.Top := 68;
  RequestEdit.Width := 180;
  RequestEdit.ReadOnly := True;
  RequestEdit.Font.Size := 12;
  RequestEdit.Font.Style := [fsBold];
  RequestEdit.Text := GeneratedRequestCode;

  TokLabel := TNewStaticText.Create(TokenPage);
  TokLabel.Parent := TokenPage.Surface;
  TokLabel.Left := 0;
  TokLabel.Top := 112;
  TokLabel.Caption := 'Masukkan Kode Token (6 Angka):';

  TokenEdit := TNewEdit.Create(TokenPage);
  TokenEdit.Parent := TokenPage.Surface;
  TokenEdit.Left := 0;
  TokenEdit.Top := 132;
  TokenEdit.Width := 180;
  TokenEdit.MaxLength := 6;
  TokenEdit.Font.Size := 12;
  TokenEdit.Font.Style := [fsBold];
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = TokenPage.ID then
  begin
    if Trim(TokenEdit.Text) <> ExpectedTokenCode then
    begin
      MsgBox('Kode Token salah! Pastikan Anda memasukkan 6 angka token yang sesuai dengan Kode Request Anda.', mbError, MB_OK);
      WizardForm.ActiveControl := TokenEdit;
      Result := False;
    end;
  end;
end;
