# Build installable Android APK for Expense Tracker
# Usage:
#   .\scripts\build-apk.ps1           # local Gradle (needs JDK + Android SDK)
#   .\scripts\build-apk.ps1 -Cloud    # EAS cloud build (needs: npx eas login)

param(
    [switch]$Cloud,
    [ValidateSet("debug", "release")]
    [string]$Variant = "release"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$env:PATH = "C:\Program Files\nodejs;$env:PATH"

if ($Cloud) {
    Write-Host "Starting EAS cloud APK build (preview profile)..." -ForegroundColor Cyan
    npx eas-cli build --platform android --profile preview
    exit $LASTEXITCODE
}

# --- Local build ---
$javaPaths = @(
    "C:\Program Files\Microsoft\jdk-17*\bin\java.exe",
    "C:\Program Files\Android\Android Studio\jbr\bin\java.exe",
    "C:\Program Files\Eclipse Adoptium\jdk-17*\bin\java.exe"
)
$java = $null
foreach ($p in $javaPaths) {
    $found = Get-Item $p -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) { $java = $found.FullName; break }
}
if (-not $java) {
    Write-Host "Java JDK 17 not found. Install one of:" -ForegroundColor Yellow
    Write-Host "  winget install Microsoft.OpenJDK.17"
    Write-Host "  Or install Android Studio (includes JDK)"
    Write-Host ""
    Write-Host "Or use cloud build: .\scripts\build-apk.ps1 -Cloud" -ForegroundColor Cyan
    exit 1
}
$env:JAVA_HOME = Split-Path (Split-Path $java -Parent) -Parent
Write-Host "Using JAVA_HOME=$env:JAVA_HOME"

$sdk = $env:ANDROID_HOME
if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
if (-not $sdk) { $sdk = "$env:LOCALAPPDATA\Android\Sdk" }
if (-not (Test-Path $sdk)) {
    Write-Host "Android SDK not found at $sdk" -ForegroundColor Yellow
    Write-Host "Install Android Studio and SDK, or set ANDROID_HOME."
    Write-Host "Or use cloud build: .\scripts\build-apk.ps1 -Cloud" -ForegroundColor Cyan
    exit 1
}
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
Write-Host "Using ANDROID_HOME=$sdk"

if (-not (Test-Path "android\gradlew.bat")) {
    if (Test-Path "android") {
        Write-Host "Android project incomplete; running expo prebuild..."
    } else {
        Write-Host "Running expo prebuild..."
    }
    npx expo prebuild --platform android --no-install
}

Set-Location android
$task = if ($Variant -eq "debug") { "assembleDebug" } else { "assembleRelease" }
Write-Host "Gradle: $task" -ForegroundColor Cyan
.\gradlew.bat $task

if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$apkDir = "app\build\outputs\apk\$Variant"
$apk = Get-ChildItem $apkDir -Filter "*.apk" | Select-Object -First 1
if ($apk) {
    $dest = Join-Path $root "expense-tracker-$Variant.apk"
    Copy-Item $apk.FullName $dest -Force
    Write-Host ""
    Write-Host "APK ready: $dest" -ForegroundColor Green
} else {
    Write-Host "Build finished but APK not found in $apkDir" -ForegroundColor Yellow
}
