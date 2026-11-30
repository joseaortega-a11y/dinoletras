# DinoLetras: servidor local + ventana de Edge en modo app.
# Uso: powershell -ExecutionPolicy Bypass -File dinoletras.ps1 [-SoloServidor]
param([switch]$SoloServidor, [int]$Puerto = 41790)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
$web = Join-Path $raiz 'web'
$perfil = Join-Path $raiz 'edge-profile'
$url = "http://127.0.0.1:$Puerto/"

function Buscar-Edge {
  foreach ($p in @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe")) {
    if (Test-Path $p) { return $p }
  }
  return 'msedge.exe'
}

function Abrir-Ventana {
  $argumentos = @("--app=$url", "--user-data-dir=$perfil", '--no-first-run', '--no-default-browser-check',
    '--window-size=1280,860', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream')
  return Start-Process -FilePath (Buscar-Edge) -ArgumentList $argumentos -PassThru
}

$tipos = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8';
  '.svg' = 'image/svg+xml'; '.woff2' = 'font/woff2'; '.png' = 'image/png'; '.json' = 'application/json'; '.mp3' = 'audio/mpeg'; '.webm' = 'audio/webm' }

$oyente = New-Object System.Net.HttpListener
$oyente.Prefixes.Add($url)
try { $oyente.Start() }
catch {
  # Ya hay uno corriendo: solo abrimos otra ventana
  if (-not $SoloServidor) { Abrir-Ventana | Out-Null }
  exit
}

$edge = $null
if (-not $SoloServidor) { $edge = Abrir-Ventana }

$raizWeb = [System.IO.Path]::GetFullPath($web)
$pend = $oyente.BeginGetContext($null, $null)
while ($true) {
  if (-not $pend.AsyncWaitHandle.WaitOne(500)) {
    if ($edge -and $edge.HasExited) {
      # Edge puede delegar en otro proceso; seguimos mientras haya ventanas con nuestro perfil
      $vivos = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*$perfil*" }
      if (-not $vivos) { break }
      $edge = $null; $vigilar = $true
    }
    if ($vigilar) {
      $script:cuenta = ($script:cuenta + 1) % 10
      if ($script:cuenta -eq 0) {
        $vivos = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*$perfil*" }
        if (-not $vivos) { break }
      }
    }
    continue
  }
  $ctx = $oyente.EndGetContext($pend)
  $pend = $oyente.BeginGetContext($null, $null)
  try {
    $ruta = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($ruta -eq '') { $ruta = 'index.html' }
    $archivo = [System.IO.Path]::GetFullPath((Join-Path $raizWeb $ruta))
    $res = $ctx.Response
    $res.Headers.Add('Cache-Control', 'no-store')
    if ($archivo.StartsWith($raizWeb) -and (Test-Path $archivo -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($archivo).ToLower()
      $res.ContentType = if ($tipos[$ext]) { $tipos[$ext] } else { 'application/octet-stream' }
      $bytes = [System.IO.File]::ReadAllBytes($archivo)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
    }
    $res.Close()
  } catch { try { $ctx.Response.Abort() } catch {} }
}
$oyente.Stop()
