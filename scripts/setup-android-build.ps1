# Install JDK 17 + Android SDK command-line tools and set user PATH
$ErrorActionPreference = "Stop"

$DevRoot = "C:\dev\android-build"
$JdkDir = "$DevRoot\jdk-17"
$SdkDir = "$DevRoot\android-sdk"
$ZipDir = "$DevRoot\downloads"

New-Item -ItemType Directory -Force -Path $DevRoot, $ZipDir | Out-Null

function Download-File($Url, $OutPath) {
    if (Test-Path $OutPath) { Write-Host "Exists: $OutPath"; return }
    Write-Host "Downloading $Url ..."
    Invoke-WebRequest -Uri $Url -OutFile $OutPath -UseBasicParsing
}

# --- JDK 17 (Microsoft OpenJDK zip) ---
$JdkZip = "$ZipDir\microsoft-jdk-17.zip"
if (-not (Test-Path "$JdkDir\bin\java.exe")) {
    Download-File "https://aka.ms/download-jdk/microsoft-jdk-17.0.19-windows-x64.zip" $JdkZip
    Write-Host "Extracting JDK..."
    Expand-Archive -Path $JdkZip -DestinationPath "$DevRoot\jdk-extract" -Force
    $extracted = Get-ChildItem "$DevRoot\jdk-extract" -Directory | Select-Object -First 1
    if (Test-Path $JdkDir) { Remove-Item $JdkDir -Recurse -Force }
    Move-Item $extracted.FullName $JdkDir
    Remove-Item "$DevRoot\jdk-extract" -Recurse -Force -ErrorAction SilentlyContinue
}

# --- Android command-line tools ---
$CmdlineZip = "$ZipDir\cmdline-tools.zip"
$CmdlineRoot = "$SdkDir\cmdline-tools\latest"
if (-not (Test-Path "$CmdlineRoot\bin\sdkmanager.bat")) {
    Download-File "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip" $CmdlineZip
    New-Item -ItemType Directory -Force -Path "$SdkDir\cmdline-tools" | Out-Null
    Expand-Archive -Path $CmdlineZip -DestinationPath "$SdkDir\cmdline-tools-tmp" -Force
  $inner = Get-ChildItem "$SdkDir\cmdline-tools-tmp" -Directory | Select-Object -First 1
    if (Test-Path $CmdlineRoot) { Remove-Item $CmdlineRoot -Recurse -Force }
    Move-Item $inner.FullName $CmdlineRoot
    Remove-Item "$SdkDir\cmdline-tools-tmp" -Recurse -Force -ErrorAction SilentlyContinue
}

$env:JAVA_HOME = $JdkDir
$env:ANDROID_HOME = $SdkDir
$env:ANDROID_SDK_ROOT = $SdkDir
$env:PATH = "$JdkDir\bin;$CmdlineRoot\bin;$SdkDir\platform-tools;$env:PATH"

Write-Host "Installing Android SDK packages (may take several minutes)..."
$packages = @(
    "platform-tools",
    "platforms;android-35",
    "build-tools;35.0.0",
    "ndk;26.1.10909125"
)
foreach ($pkg in $packages) {
    Write-Host "  -> $pkg"
    echo y | & "$CmdlineRoot\bin\sdkmanager.bat" $pkg 2>&1
}

# --- Persist user environment variables ---
$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
$pathsToAdd = @(
    "$env:SystemRoot\System32",
    "C:\Program Files\nodejs",
    "$JdkDir\bin",
    "$CmdlineRoot\bin",
    "$SdkDir\platform-tools"
)
foreach ($p in $pathsToAdd) {
    if ($UserPath -notlike "*$p*") {
        $UserPath = if ($UserPath) { "$UserPath;$p" } else { $p }
    }
}
[Environment]::SetEnvironmentVariable("Path", $UserPath, "User")
[Environment]::SetEnvironmentVariable("JAVA_HOME", $JdkDir, "User")
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $SdkDir, "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $SdkDir, "User")
[Environment]::SetEnvironmentVariable("GRADLE_USER_HOME", "C:\dev\gradle-home", "User")

# local.properties for Gradle
$LocalProps = "c:\cursor projects\expence tracker\apps\mobile\android\local.properties"
"sdk.dir=$($SdkDir -replace '\\','\\')" | Set-Content -Path $LocalProps -Encoding ASCII

Write-Host ""
Write-Host "Done." -ForegroundColor Green
Write-Host "JAVA_HOME=$JdkDir"
Write-Host "ANDROID_HOME=$SdkDir"
Write-Host "Restart terminal (or Cursor) for PATH changes to apply everywhere."
