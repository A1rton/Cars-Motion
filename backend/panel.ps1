param(
    [ValidateSet('Preparar', 'Iniciar', 'CrearCuenta', 'Probar')]
    [string]$Accion = 'Iniciar'
)
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    function Invoke-Npm {
        & npm.cmd @args
        if ($LASTEXITCODE -ne 0) { throw "Falló npm $args" }
    }
    switch ($Accion) {
        'Preparar' {
            if (!(Test-Path .env)) { Copy-Item .env.example .env }
            Invoke-Npm ci
            Invoke-Npm run build
            Push-Location ../admin
            try {
                Invoke-Npm ci
                Invoke-Npm run build
            } finally { Pop-Location }
            Invoke-Npm run db:migrate
        }
        'Iniciar' { Invoke-Npm start }
        'CrearCuenta' { Invoke-Npm run admin:create }
        'Probar' {
            if (!$env:TEST_DATABASE_URL) { throw 'Configurá TEST_DATABASE_URL para una base exclusiva de pruebas.' }
            Invoke-Npm test
            Invoke-Npm exec -- playwright install chromium
            Invoke-Npm run test:browser
        }
    }
} finally { Pop-Location }
