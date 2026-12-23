<#
.SYNOPSIS
  Cho điện thoại cùng Wi-Fi mở web và quét mã QR của lô.
.DESCRIPTION
  Mã QR chứa địa chỉ web. Mặc định là localhost nên điện thoại không mở được.
  Script lấy địa chỉ Wi-Fi của máy này, đặt làm APP_BASE_URL rồi tạo lại backend và frontend.
  Không sửa .env, không đụng dữ liệu. Chỉ cổng web được mở; API, database và Mailpit vẫn chỉ máy này dùng.
  Đổi Wi-Fi thì địa chỉ đổi: chạy lại script và lấy mã QR mới.
  Chỉ dùng trên mạng tin cậy: tài khoản mẫu có mật khẩu ghi trong mã nguồn.
.PARAMETER Address
  Chỉ định địa chỉ IPv4 khi máy có nhiều mạng (mặc định: mạng đang ra Internet).
.PARAMETER Off
  Trở về chế độ chỉ máy này mở được.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\wifi.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\wifi.ps1 -Off
#>
[CmdletBinding()]
param([string]$Address, [switch]$Off)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

$port = $env:FRONTEND_PORT
if (-not $port -and (Test-Path .env)) {
    $line = Get-Content .env | Where-Object { $_ -match '^\s*FRONTEND_PORT\s*=\s*\d+' } | Select-Object -Last 1
    if ($line) { $port = [regex]::Match($line, '\d+').Value }
}
if (-not $port) { $port = '5173' }

# Biến môi trường được Compose ưu tiên hơn .env; trả lại giá trị cũ khi xong.
$oldUrl = $env:APP_BASE_URL
$oldBind = $env:FRONTEND_BIND
try {
    if ($Off) {
        $env:APP_BASE_URL = $null
        $env:FRONTEND_BIND = '127.0.0.1'
        $url = "http://localhost:$port"
    } else {
        if (-not $Address) {
            $Address = Get-NetIPConfiguration |
                Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' } |
                Sort-Object { $_.NetIPv4Interface.InterfaceMetric } |
                ForEach-Object { $_.IPv4Address.IPAddress } | Select-Object -First 1
        }
        if (-not $Address) { throw 'Không tìm thấy địa chỉ mạng. Hãy nối Wi-Fi rồi chạy lại, hoặc dùng -Address.' }
        $url = "http://${Address}:$port"
        $env:APP_BASE_URL = $url
        $env:FRONTEND_BIND = '0.0.0.0'
    }

    # Docker ghi tiến trình ra stderr; Windows PowerShell 5.1 coi đó là lỗi khi ErrorActionPreference=Stop.
    $ErrorActionPreference = 'Continue'
    docker compose up -d --wait backend frontend 2>&1 | ForEach-Object { Write-Host "$_" }
    $code = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($code -ne 0) { throw "docker compose thất bại (mã $code)." }
} finally {
    $env:APP_BASE_URL = $oldUrl
    $env:FRONTEND_BIND = $oldBind
}

Write-Host ''
if ($Off) {
    Write-Host "Đã tắt truy cập qua Wi-Fi. Web: $url"
    return
}
Write-Host "Mở web bằng địa chỉ này trên cả máy tính và điện thoại: $url"
Write-Host 'Mã QR lấy từ bây giờ trỏ tới địa chỉ trên; mã đã in trước đó cần lấy lại.'
$allowed = Get-NetFirewallPortFilter -Protocol TCP -ErrorAction SilentlyContinue |
    Where-Object { $_.LocalPort -contains $port } | Get-NetFirewallRule |
    Where-Object { $_.Direction -eq 'Inbound' -and $_.Action -eq 'Allow' -and $_.Enabled -eq 'True' }
if (-not $allowed) {
    Write-Host ''
    Write-Host "Chưa thấy luật tường lửa cho cổng $port. Nếu điện thoại không mở được, chạy một lần trong PowerShell (Run as administrator):"
    Write-Host "New-NetFirewallRule -DisplayName 'vCraft web $port' -Direction Inbound -Action Allow -Protocol TCP -LocalPort $port -RemoteAddress LocalSubnet"
}
