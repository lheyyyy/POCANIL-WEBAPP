
$userDir = "src/app/(user)"
$adminDir = "src/app/(admin)"

# Create dirs if they dont exist
if (-not (Test-Path $userDir)) { New-Item -ItemType Directory -Path $userDir }
if (-not (Test-Path $adminDir)) { New-Item -ItemType Directory -Path $adminDir }

$itemsToMove = @(
    "src/app/page.tsx",
    "src/app/layout.tsx",
    "src/app/auth",
    "src/app/rooms",
    "src/app/amenities",
    "src/app/events",
    "src/app/contact",
    "src/app/reservation"
)

foreach ($item in $itemsToMove) {
    if (Test-Path $item) {
        $dest = Join-Path $userDir (Split-Path $item -Leaf)
        if (Test-Path $dest) { Remove-Item -Path $dest -Recurse -Force }
        Move-Item -Path $item -Destination $userDir -Force
        Write-Host "Moved $item to $userDir"
    }
}
