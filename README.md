# SND FINSERV LOS

`frontend/` Next.js (:3000), `backend-los/` NestJS (:4000), `ai-chatbot/` FastAPI (:8000).

## Status: not ready for real customers
Not built: real SMS/WhatsApp/KYC/bureau/AA providers, `/apply` and `/offers` screens, DSA portal,
`/admin/applications`, Digital Docket generator, contact enquiry endpoint, parts of the CMS.
The code has not been installed, built or run by its author.

## Windows 10/11 setup (PowerShell)
1. Install, then reopen PowerShell:

       winget install OpenJS.NodeJS.LTS
       winget install Python.Python.3.11
       winget install PostgreSQL.PostgreSQL.16
       winget install Memurai.MemuraiDeveloper

   Set the `postgres` password when the installer asks (or in pgAdmin). Memurai runs as a service on 6379.
2. Create the database: `& "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres snd_los`
3. In the project folder:

       npm install
       copy backend-los\.env.example backend-los\.env
       copy frontend\.env.example frontend\.env.local

4. In `backend-los\.env` set `DATABASE_URL=postgresql://postgres:<password>@localhost:5432/snd_los`
   and a long random `APP_SECRET`. Keep `MOCK_MODE=true`.
5. Migrate, build and seed:

       npm run db:migrate -w backend-los -- --name init
       npm run build -w backend-los
       npm run seed -w backend-los
       cd backend-los
       node --env-file=.env dist/create-admin.js 9000000001 "Demo Admin"
       cd ..

6. Start each in its own window:

       npm run dev:api
       npm run dev:web

       cd ai-chatbot
       py -3.11 -m venv .venv
       .venv\Scripts\python -m pip install -r requirements.txt
       copy .env.example .env
       .venv\Scripts\python -m uvicorn app.main:app --port 8000 --env-file .env

Admin sign-in: http://localhost:3000/admin with 9000000001. There is no password; the OTP prints in the API window.

For an LLM, set `LLM_PROVIDER` (`gemini` or `openai`), `LLM_API_KEY` and `LLM_MODEL` (a current model name from the provider).
Chat messages then go to that provider, so cover this in your privacy policy.

## Test a lead
Submit the home page form with PIN 700114. Copy the OTP and the token (end of the link) from the API window, then:

    $body = @{token="<token>"; otp="<otp>"; acceptDataPullAndSharing=$true} | ConvertTo-Json
    $r = Invoke-RestMethod http://localhost:4000/api/v1/los/apply/verify -Method Post -ContentType application/json -Body $body
    "http://localhost:4000/api/v1/los/offers/$($r.appId)/stream?key=$($r.key)"

Open the printed address to watch offers. Use `$r.appId` with "track application" in the chat.
