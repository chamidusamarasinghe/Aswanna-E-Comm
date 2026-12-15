# Adds demo data to Aswanna through the API (it never deletes anything).
#
# Run it only when the backend is running:
#   cd D:\Aswanna
#   powershell -ExecutionPolicy Bypass -File .\demo-data.ps1
#
# Each run adds NEW farmers, buyers, harvests and contracts. The emails get a
# timestamp so a second run does not clash with the first one.
#
# Every demo account gets the password: demo123
# Accounts are made with /auth/register; the other calls use the API key.

param(
    [string]$BaseUrl = "http://localhost:8081/api/v1",
    [string]$ApiKey  = "aswanna-secret-key-2026"
)

$ErrorActionPreference = "Stop"
$headers = @{ "X-API-KEY" = $ApiKey }
$stamp   = Get-Date -Format "MMddHHmmss"

function Send($method, $path, $body) {
    $json = $body | ConvertTo-Json
    return Invoke-RestMethod -Method $method -Uri "$BaseUrl$path" -Headers $headers `
        -ContentType "application/json" -Body $json
}

# Creates an account with the demo password and returns the party
function NewAccount() {
    $body.password = "demo123"
    return (Send POST "/auth/register" $body).party
}

# Harvest dates must be in the future
function DaysFromNow($days) { (Get-Date).AddDays($days).ToString("yyyy-MM-dd") }

Write-Host "Checking the backend at $BaseUrl ..."
Invoke-RestMethod "$BaseUrl/parties" | Out-Null

# ---------- Farmers ----------
$nimal = NewAccount @{ name = "Nimal Bandara"; email = "nimal.$stamp@demo.lk"; phone = "0711111111"; role = "FARMER"; districtHub = "Dambulla" }
$kamala = NewAccount @{ name = "Kamala Herath"; email = "kamala.$stamp@demo.lk"; phone = "0722222222"; role = "FARMER"; districtHub = "Nuwara Eliya" }
$sunil = NewAccount @{ name = "Sunil Jayasinghe"; email = "sunilj.$stamp@demo.lk"; phone = "0733333333"; role = "FARMER"; districtHub = "Anuradhapura" }
Write-Host "Farmers: $($nimal.id), $($kamala.id), $($sunil.id)"

# ---------- Buyers ----------
$hotel = NewAccount @{ name = "Kandy Hills Hotel"; email = "kitchen.$stamp@demo.lk"; phone = "0812222222"; role = "HORECA_BUYER"; districtHub = "Kandy" }
$cafe = NewAccount @{ name = "Colombo Garden Cafe"; email = "cafe.$stamp@demo.lk"; phone = "0113333333"; role = "HORECA_BUYER"; districtHub = "Colombo" }
Write-Host "Buyers: $($hotel.id), $($cafe.id)"

# ---------- Harvest batches ----------
$tomato = Send POST "/batches" @{ cropName = "Tomato"; variety = "Thilina"; qualityGrade = "GRADE_A"; estimatedYieldKg = 800; pricePerKg = 240; expectedHarvestDate = (DaysFromNow 20); districtHub = "Dambulla"; farmerId = $nimal.id }
$beans = Send POST "/batches" @{ cropName = "Beans"; variety = "Green Bush"; qualityGrade = "GRADE_B"; estimatedYieldKg = 400; pricePerKg = 310; expectedHarvestDate = (DaysFromNow 35); districtHub = "Dambulla"; farmerId = $nimal.id }
$carrot = Send POST "/batches" @{ cropName = "Carrot"; variety = "Nantes"; qualityGrade = "GRADE_A"; estimatedYieldKg = 1000; pricePerKg = 190; expectedHarvestDate = (DaysFromNow 25); districtHub = "Nuwara Eliya"; farmerId = $kamala.id }
$leeks = Send POST "/batches" @{ cropName = "Leeks"; variety = "Local"; qualityGrade = "GRADE_A"; estimatedYieldKg = 300; pricePerKg = 280; expectedHarvestDate = (DaysFromNow 60); districtHub = "Nuwara Eliya"; farmerId = $kamala.id }
$onion = Send POST "/batches" @{ cropName = "Big Onion"; variety = "Hybrid 62"; qualityGrade = "GRADE_B"; estimatedYieldKg = 1500; pricePerKg = 150; expectedHarvestDate = (DaysFromNow 45); districtHub = "Anuradhapura"; farmerId = $sunil.id }
Write-Host "Harvests: $($tomato.id), $($beans.id), $($carrot.id), $($leeks.id), $($onion.id)"

# ---------- Contracts in different stages ----------
# 1) Delivered and rated 5 stars
$c1 = Send POST "/contracts" @{ batchId = $tomato.id; buyerId = $hotel.id; contractedKg = 150 }
Send PATCH "/contracts/$($c1.id)/payment" @{ paymentStatus = "DEPOSIT_PAID" } | Out-Null
Send PATCH "/contracts/$($c1.id)/status" @{ contractStatus = "CONFIRMED" } | Out-Null
Send PATCH "/contracts/$($c1.id)/status" @{ contractStatus = "DELIVERED" } | Out-Null
Send POST "/contracts/$($c1.id)/rating" @{ stars = 5; comment = "Fresh tomatoes, delivered on time." } | Out-Null

# 2) Delivered and rated 4 stars
$c2 = Send POST "/contracts" @{ batchId = $carrot.id; buyerId = $cafe.id; contractedKg = 200 }
Send PATCH "/contracts/$($c2.id)/payment" @{ paymentStatus = "DEPOSIT_PAID" } | Out-Null
Send PATCH "/contracts/$($c2.id)/status" @{ contractStatus = "CONFIRMED" } | Out-Null
Send PATCH "/contracts/$($c2.id)/status" @{ contractStatus = "DELIVERED" } | Out-Null
Send POST "/contracts/$($c2.id)/rating" @{ stars = 4; comment = "Good quality, a little late." } | Out-Null

# 3) Confirmed, deposit in escrow
$c3 = Send POST "/contracts" @{ batchId = $carrot.id; buyerId = $hotel.id; contractedKg = 300 }
Send PATCH "/contracts/$($c3.id)/payment" @{ paymentStatus = "DEPOSIT_PAID" } | Out-Null
Send PATCH "/contracts/$($c3.id)/status" @{ contractStatus = "CONFIRMED" } | Out-Null

# 4) Just pre-ordered, deposit not paid yet
$c4 = Send POST "/contracts" @{ batchId = $onion.id; buyerId = $cafe.id; contractedKg = 500 }

# 5) Cancelled after paying, so the deposit is refunded
$c5 = Send POST "/contracts" @{ batchId = $beans.id; buyerId = $cafe.id; contractedKg = 50 }
Send PATCH "/contracts/$($c5.id)/payment" @{ paymentStatus = "DEPOSIT_PAID" } | Out-Null
Send PATCH "/contracts/$($c5.id)/status" @{ contractStatus = "CANCELLED" } | Out-Null

Write-Host "Contracts: $($c1.id), $($c2.id), $($c3.id), $($c4.id), $($c5.id)"
Write-Host ""
Write-Host "Done. Log in with any of these emails and the password demo123:"
foreach ($p in @($nimal, $kamala, $sunil, $hotel, $cafe)) { Write-Host "  $($p.email)  ($($p.role))" }
