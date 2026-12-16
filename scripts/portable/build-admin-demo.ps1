param(
  [Parameter(Mandatory)][string]$OutputZip,
  [string]$MariaDB = 'C:\xampp\mysql'
)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path "$PSScriptRoot/../..").Path
$zip = [IO.Path]::GetFullPath($OutputZip)
if (Test-Path -LiteralPath $zip) { throw 'Elegí un ZIP nuevo.' }
$stage = Join-Path ([IO.Path]::GetTempPath()) ('carsmotion-zip-' + [guid]::NewGuid())
$app = Join-Path $stage 'CarsMotion'
New-Item -ItemType Directory -Path "$app/backend/node_modules","$app/admin","$app/mariadb/bin","$app/mariadb/share" -Force | Out-Null
Copy-Item "$repo/backend/dist","$repo/backend/migrations","$repo/backend/package.json" "$app/backend" -Recurse
$dependencies = & node -e "const p=require(process.argv[1]).packages;console.log(JSON.stringify(Object.entries(p).filter(([name,info])=>name && !info.dev).map(([name,info])=>({name,optional:!!info.optional}))))" "$repo/backend/package-lock.json"
if ($LASTEXITCODE) { throw 'No se pudieron identificar las dependencias.' }
foreach ($dependency in ($dependencies | ConvertFrom-Json)) {
  $name = $dependency.name
  $source = Join-Path "$repo/backend" $name
  $destination = Join-Path "$app/backend" $name
  if (!(Test-Path -LiteralPath $source)) {
    if ($dependency.optional) { continue }
    throw "Falta la dependencia $name."
  }
  if (Test-Path -LiteralPath $destination) { continue }
  New-Item -ItemType Directory -Path (Split-Path $destination) -Force | Out-Null
  Copy-Item -LiteralPath $source -Destination $destination -Recurse
}
Copy-Item "$repo/admin/dist" "$app/admin" -Recurse
Copy-Item "$repo/dist","$repo/licencias" $app -Recurse
New-Item -ItemType Directory -Path "$app/shared/configurators" -Force | Out-Null
Copy-Item -Path "$repo/shared/configurators/*.json" -Destination "$app/shared/configurators"
$node = (Get-Command node.exe).Source
Copy-Item -LiteralPath $node -Destination "$app/node.exe"
$license = Join-Path (Split-Path $node) 'LICENSE'
if ((Test-Path -LiteralPath $license -PathType Leaf) -and (Get-Content -LiteralPath $license -TotalCount 1) -match '^Node\.js is licensed') {
  Copy-Item -LiteralPath $license -Destination "$app/licencias/Node-LICENSE.txt"
} else {
  $version = & "$app/node.exe" --version
  Invoke-WebRequest "https://raw.githubusercontent.com/nodejs/node/$version/LICENSE" -OutFile "$app/licencias/Node-LICENSE.txt"
}
Copy-Item "$MariaDB/bin/*.dll","$MariaDB/bin/mysql_install_db.exe","$MariaDB/bin/mysqld.exe" "$app/mariadb/bin"
Copy-Item "$MariaDB/share/*" "$app/mariadb/share" -Recurse
Copy-Item "$MariaDB/scripts","$MariaDB/COPYING","$MariaDB/THIRDPARTY","$MariaDB/CREDITS" "$app/mariadb" -Recurse
Copy-Item "$PSScriptRoot/admin-demo.mjs","$PSScriptRoot/seed-catalog.mjs","$repo/src/reference-vehicles.js","$repo/src/specs-europe.js","$repo/src/specs-other.js" "$app/backend"
Copy-Item "$PSScriptRoot/admin-demo.cmd" "$app/Abrir CarsMotion.cmd"
Copy-Item "$PSScriptRoot/admin-demo.cmd" "$app/Abrir Panel de Administracion.cmd"
Copy-Item "$PSScriptRoot/admin-demo.txt" "$app/LEEME.txt"
@'
MariaDB 10.4.32 (GPL v2)
Código fuente correspondiente:
https://archive.mariadb.org/mariadb-10.4.32/source/mariadb-10.4.32.tar.gz
'@ | Set-Content "$app/mariadb/CODIGO-FUENTE.txt" -Encoding utf8
tar.exe -a -cf $zip -C $stage CarsMotion
if ($LASTEXITCODE) { throw 'Error al crear el ZIP.' }
Write-Output $zip
