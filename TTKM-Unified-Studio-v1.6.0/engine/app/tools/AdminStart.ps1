param([ValidateSet('Reclaim','CheckOnly')][string]$Policy='Reclaim',[switch]$Elevated)
$ErrorActionPreference = 'Stop'
try {
    $principal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        if ($Elevated) { throw 'Administrator rights were not granted.' }
        Write-Host 'Requesting administrator rights for TTKM...'
        $arguments = '-NoProfile -ExecutionPolicy Bypass -File "' + $PSCommandPath + '" -Policy ' + $Policy + ' -Elevated'
        $child = Start-Process -FilePath "$PSHOME\powershell.exe" -ArgumentList $arguments -Verb RunAs -Wait -PassThru
        exit $child.ExitCode
    }
    $root = Split-Path -Parent $PSScriptRoot
    Set-Location -LiteralPath $root
    $node = (Get-Command node.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
    $portText = & $node (Join-Path $root 'core\server-settings.cjs')
    if ($LASTEXITCODE -ne 0) { throw 'Check conf/settings.json and the Node.js installation.' }
    $port = [int]$portText
    if ($port -lt 1 -or $port -gt 65535) { throw 'Invalid server port.' }
    function Get-TtkmListener {
        Get-NetTCPConnection -State Listen -ErrorAction Stop |
            Where-Object { $_.LocalPort -eq $port -and $_.LocalAddress -in @('127.0.0.1','0.0.0.0','::','::ffff:127.0.0.1') } |
            Select-Object -ExpandProperty OwningProcess -Unique
    }
    function Test-TtkmPortFree {
        $socket = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$port)
        try { $socket.ExclusiveAddressUse = $true; $socket.Start(); return $true }
        catch [Net.Sockets.SocketException] {
            if ($_.Exception.GetBaseException().SocketErrorCode -notin @([Net.Sockets.SocketError]::AddressAlreadyInUse,[Net.Sockets.SocketError]::AccessDenied)) { throw }
            return $false
        } finally { $socket.Stop() }
    }
    Write-Host "TTKM Admin | 127.0.0.1:$port | $Policy"
    if (-not (Test-TtkmPortFree)) {
        $owners = @(Get-TtkmListener)
        if ($owners.Count -ne 1) { throw 'Cannot identify a single listener. No process stopped.' }
        $ownerId = [int]$owners[0]
        if ($ownerId -le 4 -or $ownerId -eq $PID) { throw 'Protected process. No process stopped.' }
        $app = Get-Process -Id $ownerId -ErrorAction Stop
        $null = $app.Handle
        if ($app.HasExited -or $app.SessionId -eq 0) { throw 'Process exited or runs as a Windows service. No process stopped.' }
        Write-Host "Port $port belongs to $($app.ProcessName), PID $ownerId"
        Write-Host $app.Path
        if ($Policy -ne 'Reclaim') { throw 'CheckOnly: port already occupied.' }
        $dir = Join-Path $env:LOCALAPPDATA 'TTKM\Run'
        $marker = Join-Path $dir "server-$port-$ownerId.json"
        if ($app.ProcessName -eq 'node' -and (Test-Path -LiteralPath $marker)) {
            $info = Get-Content -LiteralPath $marker -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($info.root -eq $root -and $info.nonce -match '^[0-9a-f-]{36}$') {
                Write-Host 'Asking the previous TTKM server to close its databases...'
                $flag = Join-Path $dir ($info.nonce+'.stop')
                New-Item -ItemType File -Path $flag -ErrorAction Stop | Out-Null
                if (-not $app.WaitForExit(15000)) {
                    Remove-Item -LiteralPath $flag -ErrorAction SilentlyContinue
                    throw 'TTKM is still shutting down. Wait for it to close before retrying.'
                }
            }
        }
        if (-not $app.HasExited) {
            if ($app.SessionId -eq 0 -or $app.ProcessName -in @('System','csrss','wininit','winlogon','lsass','services','svchost','smss','explorer','dwm')) {
                throw 'Windows system or service process. No process stopped.'
            }
            $reply = Read-Host "Stopping this application may lose unsaved data. Type $ownerId to stop it, or Enter to cancel"
            if ($reply -cne [string]$ownerId) { throw 'Cancelled. No process stopped.' }
            $again = @(Get-TtkmListener)
            if ($again.Count -ne 1 -or $again[0] -ne $ownerId -or $app.HasExited) { throw 'Listener changed. Please retry.' }
            $app.Kill()
            if (-not $app.WaitForExit(10000)) { throw 'Process did not exit.' }
        }
        if (-not (Test-TtkmPortFree)) { throw 'Port is still occupied. No fallback port will be used.' }
    }
    & $node (Join-Path $root 'server.cjs')
    exit $LASTEXITCODE
} catch {
    Write-Host ("TTKM: " + $_.Exception.Message) -ForegroundColor Red
    if ($Elevated) { $null = Read-Host 'Press Enter to close' }
    exit 1
}
