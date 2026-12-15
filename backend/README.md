# Aswanna

Aswanna is a Sri Lankan B2B marketplace API for agricultural forward contracts. Farmers list expected harvests and HoReCa buyers reserve quantities at a locked price. Amounts are in Sri Lankan rupees (LKR).

## Run locally

Install Java 17 or 21, Maven, and MySQL. Start MySQL on port 3306. The default MySQL user is `root` and the default password is empty. Set your credentials before starting if they differ. MySQL must allow the configured user to create `aswanna_db` on first startup, or you can create it yourself and grant access.

PowerShell example:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your-mysql-password"
mvn spring-boot:run
```

The API runs at `http://localhost:8080/api/v1`. Run `mvn test` to execute the MockMvc tests. The tests mock the batch service and run independently of MySQL. Build an executable JAR with `mvn clean package`.

## Swagger UI

With the backend running, open `http://localhost:8081/swagger-ui.html` (use your port) to see every endpoint and try them in the browser. The raw OpenAPI description is at `/v3/api-docs`.

## Login and who may change what

The app logs in with an email and password and gets a token (JWT, valid 7 days). It sends the token on every request as `Authorization: Bearer <token>`. Passwords are stored as BCrypt hashes, never as plain text.

| Method and path after baseUrl | What it does |
| --- | --- |
| `POST /auth/register` | Creates an account with a password (same fields as `POST /parties` plus `password`, 6 to 72 characters). Returns 201 with `{ token, party }`. No API key needed. |
| `POST /auth/login` | Body `{ "email": "...", "password": "..." }`. Returns 200 with `{ token, party }`, or 401 for a wrong email or password. No API key needed. |
| `PUT /parties/{id}` | Edit name, phone and district hub (email and role stay the same). |
| `PATCH /parties/{id}/password` | Body `{ "currentPassword": "...", "newPassword": "..." }`. Returns 204, or 400 if the current password is wrong. |

**Accounts made before passwords existed** (or with `POST /parties`) have no password yet. The first time such an account logs in, the password typed is saved as its password. From then on it is checked normally.

With a token, the backend checks ownership and returns 403 otherwise:

- A farmer can create batches only for themselves, and edit or delete only their own batches.
- A buyer can create contracts only as themselves, and pay the deposit or rate only their own contracts.
- Only the farmer who owns the harvest can confirm or deliver a contract. The farmer or the buyer can cancel it.

The `X-API-KEY` header still works for Postman, scripts and admin use, without the ownership checks. A write request with neither a token nor the API key gets 401. Set `ASWANNA_JWT_SECRET` (at least 32 characters) before startup to replace the local demo signing secret.

## Notifications

The backend saves an in-app notification when:

- a contract is created (to the farmer)
- it is confirmed, delivered or cancelled (to the buyer; the farmer also hears about cancellations and released deposits)
- the deposit is paid, or the farmer is rated (to the farmer)

These endpoints need the party's own token (or the API key):

| Method and path after baseUrl | What it does |
| --- | --- |
| `GET /parties/{id}/notifications` | The newest 100 notifications |
| `GET /parties/{id}/notifications/unread-count` | `{ "unread": 3 }` |
| `PATCH /notifications/{id}/read` | Mark one as read |
| `PATCH /parties/{id}/notifications/read-all` | Mark all as read (204) |

## Demo data

`demo-data.ps1` adds 3 farmers, 2 buyers, 5 harvests and 5 contracts in different stages through the API. It never deletes anything. Every demo account has the password `demo123`. Run it while the backend is running:

```powershell
powershell -ExecutionPolicy Bypass -File .\demo-data.ps1
```

## Try the API in Postman

Import `Aswanna.postman_collection.json` (its `baseUrl` is `http://localhost:8081`). Run **0. Login → Login** (or Register) first. The collection saves the returned token and party id, and the **Notifications** folder and the profile requests use them.

The examples below write paths after `{{baseUrl}}` as `http://localhost:8081/api/v1`. Without a login token, add `X-API-KEY: aswanna-secret-key-2026` to POST, PUT, PATCH and DELETE requests. Add `Content-Type: application/json` when sending a JSON body. GET requests need no API key or body. Set `ASWANNA_API_KEY` before startup to override the local demo key. The key is shared at the application level and does not establish individual ownership.

### Parties

Send each example separately to `POST {{baseUrl}}/parties`. Each returns `201 Created`. Save the returned IDs as `farmerId` and `buyerId`.

```json
{
  "name": "Dambulla Fresh Harvest",
  "email": "farmer@example.com",
  "phone": "+94771234567",
  "role": "FARMER",
  "districtHub": "Dambulla"
}
```

```json
{
  "name": "Colombo Garden Cafe",
  "email": "buyer@example.com",
  "phone": "+94777654321",
  "role": "HORECA_BUYER",
  "districtHub": "Colombo"
}
```

| Method and path after baseUrl | Expected result |
| --- | --- |
| `GET /parties` | 200 with all parties |
| `GET /parties?role=FARMER` | 200 with farmers |
| `GET /parties/{{farmerId}}` | 200 with one party, or 404 |

### Harvest batches

Send this body to `POST {{baseUrl}}/batches`. Replace the example farmer ID with your farmer's ID and use a future date in `YYYY-MM-DD` format. Save the returned ID as `batchId`. The new batch returns `201 Created` with `availableKg` equal to `estimatedYieldKg`.

```json
{
  "cropName": "Tomato",
  "variety": "Thilina",
  "qualityGrade": "GRADE_A",
  "estimatedYieldKg": 100.0,
  "pricePerKg": 250.00,
  "expectedHarvestDate": "2027-06-15",
  "districtHub": "Dambulla",
  "farmerId": 1
}
```

Send a full update to `PUT {{baseUrl}}/batches/{{batchId}}`. It returns `200 OK`. Existing reservations count against the new estimated yield, and the farmer association stays fixed.

```json
{
  "cropName": "Tomato",
  "variety": "Thilina",
  "qualityGrade": "GRADE_A",
  "estimatedYieldKg": 120.0,
  "pricePerKg": 275.00,
  "expectedHarvestDate": "2027-06-20",
  "districtHub": "Dambulla"
}
```

| Method and path after baseUrl | Expected result |
| --- | --- |
| `GET /batches` | 200 with all batches |
| `GET /batches?crop=Tomato&hub=Dambulla&maxPrice=300` | 200 with matching batches |
| `GET /batches?hub=Dambulla&fromDate=2027-01-01&toDate=2027-03-31` | 200 with batches harvesting in that date range, or 400 if `fromDate` is after `toDate` |
| `GET /batches/{{batchId}}` | 200 with one batch, or 404 |
| `DELETE /batches/{{batchId}}` | 204 for a batch without contract history, 400 if it has contract history, or 404 |

Crop and hub filters match whole values case-insensitively. Maximum price is inclusive. `fromDate` and `toDate` filter by expected harvest date, use `YYYY-MM-DD`, are inclusive, and can be used alone or together. Results are sorted by expected harvest date. For a successful DELETE after trying the contract endpoints, create a spare batch and delete that batch.

### Forward contracts

Send this body to `POST {{baseUrl}}/contracts`. Replace the example IDs with your batch and buyer IDs. Save the returned ID as `contractId`. At LKR 275.00/kg, this request returns `201 Created` with a total of LKR 11,000.00 and a deposit of LKR 3,300.00.

```json
{
  "batchId": 1,
  "buyerId": 2,
  "contractedKg": 40.0
}
```

| Method and path after baseUrl | Expected result |
| --- | --- |
| `GET /contracts` | 200 with all contracts |
| `GET /contracts?buyerId={{buyerId}}` | 200 with contracts for this buyer |
| `GET /contracts?farmerId={{farmerId}}` | 200 with contracts on this farmer's harvests |
| `GET /contracts/{{contractId}}` | 200 with one contract, or 404 |

Each contract also includes:

- the crop, variety, hub and harvest date
- both parties' names and contacts
- `balanceOnDelivery` (total minus deposit)
- the timeline dates `depositPaidAt`, `confirmedAt`, `deliveredAt`, `cancelledAt` and `ratedAt`. Each is null until that step happens, and contracts made before this change have no dates for their earlier steps.

Send this body to `PATCH {{baseUrl}}/contracts/{{contractId}}/status`. It returns `200 OK`.

```json
{
  "contractStatus": "CONFIRMED"
}
```

A contract starts at `PRE_ORDERED`. From there you can confirm or cancel it. Once confirmed, you can deliver or cancel it. Delivery and cancellation are final. Repeating a successful status update returns the current contract, so repeating cancellation restores stock only once.

### Escrow payment status

Every contract has a `paymentStatus`. New contracts start at `DEPOSIT_PENDING`. When the buyer pays the advance deposit, send this body to `PATCH {{baseUrl}}/contracts/{{contractId}}/payment`. It returns `200 OK` for a pre-ordered or confirmed contract.

```json
{
  "paymentStatus": "DEPOSIT_PAID"
}
```

The rest happens automatically. A paid deposit becomes `RELEASED` (to the farmer) when the contract is delivered and `REFUNDED` (to the buyer) when it is cancelled. Setting `RELEASED` or `REFUNDED` by hand returns 400. Contracts created before this field existed are reported as `DEPOSIT_PENDING`.

### Rating the farmer

After a contract is `DELIVERED`, the buyer can rate the farmer once with `POST {{baseUrl}}/contracts/{{contractId}}/rating`. It returns `201 Created`. `stars` must be 1 to 5 and `comment` is optional (max 500 characters). Rating a contract that is not delivered, or rating it twice, returns 400.

```json
{
  "stars": 5,
  "comment": "Fresh carrots, delivered on time."
}
```

Farmers in `GET /parties` and `GET /parties/{id}` include `averageRating` (rounded to one decimal, `null` when there are no ratings) and `ratingCount`.

## Code walkthrough

- Controllers handle URLs, validation and HTTP status codes. Request and response DTOs define the JSON.
- Services check roles, manage availability and calculate the deposit. Quantities support up to three decimal places. Monetary values are rounded to two decimal places using HALF_UP. A batch price update only affects new contracts.
- Repositories load entities and lock the batch row during stock changes. Contract creation and stock deduction commit in one transaction.
- The global exception handler returns JSON field errors or a message.
- The auth filter (`ApiKeyAuthFilter`) reads the JWT or API key and returns 401 before an unauthorised write reaches its controller. It records who is calling in `RequestActor`, which the services use for the ownership checks (403).
- `NotificationService` stores notifications, and `ForwardContractService` creates them on each contract event.
