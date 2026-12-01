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
UninstallDisplayIcon={app}\SafeExamBrowser.exe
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
Name: "desktopicon"; Description: "Tampilkan ikon Safe Exam Browser di Desktop (halaman depan laptop)"; GroupDescription: "Opsi Tambahan:"

[Files]
Source: "..\FeraExam_Release\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; IconFilename: "{app}\SafeExamBrowser.ico"
Name: "{group}\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; IconFilename: "{app}\SafeExamBrowser.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#MyAppName}}"; Flags: nowait postinstall skipifsilent

[Code]
function _gt(): Integer; external 'GetTickCount@kernel32.dll stdcall';

var
  _p0: TWizardPage;
  _e1: TNewEdit;
  _e2: TNewEdit;
  _s0: string;
  _s1: string;

function _fnA(): string;
var
  _m, _t: string;
  _i, _h, _c, _tk: Integer;
begin
  if not RegQueryStringValue(HKLM64, 'SOFTWARE\Microsoft\Cryptography', 'MachineGuid', _m) then
    _m := '';
  _t := GetDateTimeString('yyyymmddhhnnss', '-', ':');
  _tk := (_gt() and $7FFFFFFF) mod 1000000;
  _m := _m + '|' + GetComputerNameString + '|' + _t + '|' + IntToStr(_tk) + '|' + IntToStr(Random(900000));

  _h := ($1A4B xor $065E);
  for _i := 1 to Length(_m) do
  begin
    _h := ((_h * 31) + Ord(_m[_i]) + (_i * 19)) mod 10000000;
  end;
  _c := 100000 + ((_h + Random(900000)) mod 900000);
  Result := IntToStr(_c);
end;

function _fnB(const _q: string): string;
var
  _k: array[0..7] of Integer;
  _r, _i, _d, _x, _st, _mx, _tk: Integer;
begin
  _k[0] := ($2DE8 xor $3A17);
  _k[1] := ($7EF6 xor $5C29);
  _k[2] := ($12C6 xor $1F43);
  _k[3] := ($7624 xor $6B81);
  _k[4] := ($2AC4 xor $2D55);
  _k[5] := ($6ABA xor $4E7F);
  _k[6] := ($6342 xor $713B);
  _k[7] := ($23E8 xor $3C9D);

  _st := ($09782E xor $05A3F1);
  for _r := 0 to 11 do
  begin
    for _i := 0 to 5 do
    begin
      _d := Ord(_q[_i + 1]) - 48;
      _x := (_i + _r) mod 8;
      _st := (_st * 37 + _d * 29 + _k[_x] + _r * 251 + _i * 73) mod 10000000;
      _mx := ((_k[(_x + 3) mod 8] * 17) + (_st div 100)) mod 1000000;
      _st := (_st xor _mx) mod 10000000;
    end;
  end;

  _tk := _st mod 1000000;
  Result := IntToStr(_tk);
  while Length(Result) < 6 do
    Result := '0' + Result;
end;

function InitializeSetup(): Boolean;
var
  _pt: string;
begin
  _s0 := _fnA();
  _s1 := _fnB(_s0);

  if WizardSilent() then
  begin
    _pt := Trim(ExpandConstant('{param:TOKEN|}'));
    if _pt <> _s1 then
    begin
      Result := False;
      Exit;
    end;
  end;

  Result := True;
end;

procedure InitializeWizard();
var
  _l0, _l1, _l2: TNewStaticText;
begin
  _p0 := CreateCustomPage(
    wpWelcome,
    'Aktivasi Installer (Token 6 Angka)',
    'Masukkan kode token aktivasi 6 angka untuk melanjutkan instalasi.'
  );

  _l0 := TNewStaticText.Create(_p0);
  _l0.Parent := _p0.Surface;
  _l0.Left := 0;
  _l0.Top := 0;
  _l0.Width := _p0.SurfaceWidth;
  _l0.Height := 36;
  _l0.WordWrap := True;
  _l0.Caption := 'Kirimkan Kode Request 6 angka di bawah ini kepada pemilik/admin untuk mendapatkan Kode Token aktivasi (berubah setiap sesi).';

  _l1 := TNewStaticText.Create(_p0);
  _l1.Parent := _p0.Surface;
  _l1.Left := 0;
  _l1.Top := 48;
  _l1.Caption := 'Kode Request Sesi Ini (6 Angka):';

  _e1 := TNewEdit.Create(_p0);
  _e1.Parent := _p0.Surface;
  _e1.Left := 0;
  _e1.Top := 68;
  _e1.Width := 180;
  _e1.ReadOnly := True;
  _e1.Font.Size := 12;
  _e1.Font.Style := [fsBold];
  _e1.Text := _s0;

  _l2 := TNewStaticText.Create(_p0);
  _l2.Parent := _p0.Surface;
  _l2.Left := 0;
  _l2.Top := 112;
  _l2.Caption := 'Masukkan Kode Token (6 Angka):';

  _e2 := TNewEdit.Create(_p0);
  _e2.Parent := _p0.Surface;
  _e2.Left := 0;
  _e2.Top := 132;
  _e2.Width := 180;
  _e2.MaxLength := 6;
  _e2.Font.Size := 12;
  _e2.Font.Style := [fsBold];
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = _p0.ID then
  begin
    if Trim(_e2.Text) <> _s1 then
    begin
      MsgBox('Kode Token salah! Pastikan Anda memasukkan 6 angka token yang sesuai dengan Kode Request sesi ini.', mbError, MB_OK);
      WizardForm.ActiveControl := _e2;
      Result := False;
    end;
  end;
end;
