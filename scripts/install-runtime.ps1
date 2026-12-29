param(
    [string]$Destination = (Join-Path $env:USERPROFILE 'qq-bridge-call-test'),
    [switch]$Force
)

$ErrorActionPreference = 'Stop'
$repo = 'fangqiuci/dsh-feiyu-call-tools'
$headers = @{ 'User-Agent' = 'dsh-feiyu-call-tools-installer' }
Write-Host "Fetching latest Feiyu QQ call runtime release..."
$release = Invoke-RestMethod -Headers $headers -Uri "https://api.github.com/repos/$repo/releases/latest"
$zip = $release.assets | Where-Object { $_.name -match '^qq-bridge-call-test-.*\.zip$' } | Select-Object -First 1
$sha = $release.assets | Where-Object { $_.name -eq ($zip.name + '.sha256') } | Select-Object -First 1
if (-not $zip) { throw "No qq-bridge-call-test-*.zip asset in release $($release.tag_name)" }
if ((Test-Path $Destination) -and -not $Force) {
    throw "Destination already exists: $Destination. Pass -Force to replace it."
}
$tempDir = Join-Path $env:TEMP ("feiyu-call-install-" + [guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory -Path $tempDir | Out-Null
try {
    $zipPath = Join-Path $tempDir $zip.name
    Write-Host "Downloading $($zip.name) ($([math]::Round($zip.size / 1MB, 1)) MB)..."
    & curl.exe --fail --location --silent --show-error --output $zipPath $zip.browser_download_url
    if ($LASTEXITCODE -ne 0) { throw "download failed (curl exit $LASTEXITCODE)" }
    if ($sha) {
        $shaPath = Join-Path $tempDir $sha.name
        & curl.exe --fail --location --silent --show-error --output $shaPath $sha.browser_download_url
        if ($LASTEXITCODE -eq 0) {
            $expected = ((Get-Content $shaPath -Raw) -split '\s+')[0].ToLowerInvariant()
            $actual = (Get-FileHash -Algorithm SHA256 $zipPath).Hash.ToLowerInvariant()
            if ($expected -ne $actual) { throw "SHA-256 mismatch for $($zip.name)" }
        }
    }
    if ($Force -and (Test-Path $Destination)) { Remove-Item -Recurse -Force $Destination }
    New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    Expand-Archive -Path $zipPath -DestinationPath $Destination -Force
    Write-Host "Runtime extracted to: $Destination"
    Write-Host 'Next steps:'
    Write-Host "  1. In $Destination, run setup.cmd (first time only)."
    Write-Host '  2. Run start-test.cmd (or call-bridge\call-bridge.cmd watch).'
    Write-Host '  3. Open http://127.0.0.1:43110/console, add your caller avatar to the whitelist, then test a QQ call.'
} finally {
    Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue
}
