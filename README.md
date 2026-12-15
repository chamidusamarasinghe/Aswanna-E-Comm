# Aswanna (අස්වැන්න)

A B2B forward-contract marketplace that connects Sri Lankan farmers with hotels, restaurants and caterers (HoReCa). Farmers list expected harvests; buyers pre-order at a locked price with a 30% deposit held in escrow.

| Folder | What it is |
| --- | --- |
| `backend/` | Spring Boot 3.5 REST API (Java 17+, MySQL, JWT login, Swagger UI) |
| `mobile/` | React Native app (Expo SDK 58, Expo Router, plain JavaScript) |

## Run it

1. **MySQL** on port 3306 (user `root`, empty password by default; set `DB_USERNAME` / `DB_PASSWORD` otherwise). The database `aswanna_db` is created on first start.
2. **Backend** (port 8081):
   ```powershell
   cd backend
   mvn "-Dmaven.compiler.proc=full" clean spring-boot:run "-Dspring-boot.run.arguments=--server.port=8081"
   ```
   Swagger UI: http://localhost:8081/swagger-ui.html
3. **Mobile app** (Metro on port 8082):
   ```powershell
   cd mobile
   copy .env.example .env   # then put your PC's IPv4 address (ipconfig) in .env
   npm install
   npx expo start --port 8082 --clear
   ```
   Open Expo Go on a phone on the same Wi-Fi and scan the QR code.
4. Optional demo data (backend running): `powershell -ExecutionPolicy Bypass -File backend\demo-data.ps1`. Every demo account uses the password `demo123`.

## Configuration

The backend has local-development defaults in `backend/src/main/resources/application.properties`. Override them with environment variables outside local development:

| Variable | Used for |
| --- | --- |
| `DB_USERNAME`, `DB_PASSWORD` | MySQL login |
| `ASWANNA_API_KEY` | API key for Postman / scripts (`X-API-KEY` header) |
| `ASWANNA_JWT_SECRET` | Secret for signing login tokens (at least 32 characters) |

More detail: [backend/README.md](backend/README.md) and [mobile/README.md](mobile/README.md).
"# Aswanna-E-Comm" 
