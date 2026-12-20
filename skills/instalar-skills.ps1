# Installs the Sintetica skills for the current user (Claude Code), valid in every repository.
# Run from a clone of the sintetica repository:  powershell -ExecutionPolicy Bypass -File skills\instalar-skills.ps1
$dest = Join-Path $HOME ".claude\skills"
New-Item -ItemType Directory -Force $dest | Out-Null
foreach ($skill in Get-ChildItem -Directory $PSScriptRoot) {
    Copy-Item -Recurse -Force $skill.FullName $dest
    Write-Output "instalada: $($skill.Name)"
}
