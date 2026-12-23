# SND FINSERV platform

`legacy-site/` is your current build, unchanged. A widget script is added to its pages as they are served.

**Not built yet:** stamped live analytics reports, banner and FAQ editing, real SMS/WhatsApp/KYC/AA/bureau providers.

## Windows 10/11 (PowerShell)
    winget install OpenJS.NodeJS.LTS
    winget install Python.Python.3.11
    winget install PostgreSQL.PostgreSQL.16
    winget install Memurai.MemuraiDeveloper

Reopen PowerShell in the project folder. Skip any step you have already done.

    & "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres snd_los
    copy backend-los\.env.example backend-los\.env
    copy frontend\.env.example frontend\.env.local

In `backend-los\.env` set `DATABASE_URL` (your postgres password) and a long `APP_SECRET`; keep `MOCK_MODE=true`.

    npm install
    py -3.11 -m venv ai-chatbot\.venv
    ai-chatbot\.venv\Scripts\python -m pip install -r ai-chatbot\requirements.txt
    npm run db:migrate -w backend-los -- --name dsa_commission
    npm run build -w backend-los
    npm run seed -w backend-los
    cd backend-los; node --env-file=.env dist/create-admin.js 9000000001 "Demo Admin"; cd ..   # seed already created demo DSA 9000000002
    npm run dev

### Test
- Site and widgets: http://localhost:3000
- Borrower: http://localhost:3000/apply, PIN `700114`. Open the link printed in the terminal and enter its OTP.
- Admin: http://localhost:3000/admin, mobile `9000000001`, OTP from the terminal. Contact enquiries are under Enquiries.
- Chat: "Documents Required", or "track application" followed by the ID from the offers page address.
- Docket: in Admin, open Applications, pick the lead and download the ZIP (run `npm install` first).
- DSA: http://localhost:3000/dsa, mobile `9000000002`. Submit a lead with PIN `700114`, verify it from the printed link, select a lender, then set the commission in Admin, Applications.
- Offers: opens automatically after verification.
- More partners, in `backend-los`: `node --env-file=.env dist/create-dsa.js <mobile> "Name"`

## GoDaddy Ubuntu 24.04 VPS
**The API cannot run live yet.** With `MOCK_MODE=false` it stops at startup because no real providers exist, and
`MOCK_MODE=true` sends no SMS. Use a staging domain with test data, and keep the live site as it is.

    sudo apt update && sudo apt install -y git nginx postgresql redis-server python3-venv certbot python3-certbot-nginx
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash - && sudo apt install -y nodejs && sudo npm i -g pm2
    sudo -u postgres createuser -P snd && sudo -u postgres createdb -O snd snd_los
    sudo git clone -b sp-prod <your-repository-url> /var/www/snd && sudo chown -R $USER /var/www/snd && cd /var/www/snd

Ubuntu 24.04 provides Python 3.12. Commit `backend-los/prisma/migrations` from Windows first. Create
`backend-los/.env` (with `MOCK_MODE=true` for staging), `frontend/.env.local` and `ai-chatbot/.env`, using your
`https://` staging address for every origin and public URL.

    npm install
    python3 -m venv ai-chatbot/.venv && ai-chatbot/.venv/bin/pip install -r ai-chatbot/requirements.txt
    (cd backend-los && npx prisma migrate deploy)   # MOCK_MODE=false stops the API at startup
    npm run build -w backend-los && npm run seed -w backend-los && npm run build -w frontend
    pm2 start ecosystem.config.js && pm2 save && pm2 startup
    sudo cp deploy/nginx.conf /etc/nginx/sites-available/snd    # edit server_name to the staging domain
    sudo ln -s /etc/nginx/sites-available/snd /etc/nginx/sites-enabled/
    sudo nginx -t && sudo systemctl reload nginx && sudo certbot --nginx

Before opening it, restrict the whole staging server to your own IP (`allow YOUR.IP; deny all;` inside `server`).
