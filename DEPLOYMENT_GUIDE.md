# GoDaddy deployment

**Do not replace the live site yet.** The API only runs with `MOCK_MODE=true`: no SMS is sent, OTPs are written
to logs, and data is simulated. It refuses `NODE_ENV=production`. Use these steps for a password-protected
staging site (`staging.sndfinserv.com`) with test data only.

## A. VPS (Ubuntu 24.04)
Point the DNS A record at the server, then:

    sudo apt update && sudo apt install -y nginx postgresql redis-server python3-venv certbot python3-certbot-nginx apache2-utils git
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash - && sudo apt install -y nodejs && sudo npm i -g pm2
    sudo -u postgres createuser -P snd && sudo -u postgres createdb -O snd snd_los
    sudo ufw allow OpenSSH && sudo ufw allow "Nginx Full" && sudo ufw enable

Copy the project to `/var/www/snd`, including `backend-los/prisma/migrations` created on Windows. Create the three
env files with server values: `WEB_ORIGIN`, `ALLOWED_ORIGIN`, `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_AI_URL`
are all `https://staging.sndfinserv.com`.

    cd /var/www/snd && npm install
    (cd backend-los && npx prisma migrate deploy)
    npm run build -w backend-los && npm run seed -w backend-los && npm run build -w frontend
    (cd backend-los && pm2 start dist/main.js --name los --node-args="--env-file=.env")
    pm2 start npm --name web -- run start -w frontend
    pm2 save && pm2 startup     # run the command it prints
    (cd ai-chatbot && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt)

`/etc/systemd/system/snd-ai.service` (one worker: tracking sessions live in memory):

    [Unit]
    After=network.target
    [Service]
    User=www-data
    WorkingDirectory=/var/www/snd/ai-chatbot
    ExecStart=/var/www/snd/ai-chatbot/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --env-file .env
    Restart=always
    [Install]
    WantedBy=multi-user.target

`/etc/nginx/sites-available/snd`:

    server {
      server_name staging.sndfinserv.com;
      auth_basic "Staging";
      auth_basic_user_file /etc/nginx/.snd;
      location /api/v1/ai/ { proxy_pass http://127.0.0.1:8000; include proxy_params; }
      # /api/v1/admin and /auth send their own Authorization header, which would clash with Basic auth
      location /api/ {
        auth_basic off; allow YOUR.PUBLIC.IP; deny all; proxy_pass http://127.0.0.1:4000; include proxy_params;
        proxy_http_version 1.1; proxy_buffering off; proxy_read_timeout 1h;
      }
      location / { proxy_pass http://127.0.0.1:3000; include proxy_params; }
    }

`/`, `/apply`, `/offers`, `/dsa` and `/admin` all go to Next.js. There is no `/ws`: live offers use SSE under `/api/v1/los`.
Replace `YOUR.PUBLIC.IP` with your own; `/api/` has no password, so the IP limit protects it.

    sudo htpasswd -c /etc/nginx/.snd tester
    sudo ln -s /etc/nginx/sites-available/snd /etc/nginx/sites-enabled/
    sudo systemctl enable --now snd-ai && sudo nginx -t && sudo systemctl reload nginx
    sudo certbot --nginx -d staging.sndfinserv.com

## B. Shared cPanel + VPS API
1. On a VPS, follow A for the two backends only, on `api.sndfinserv.com` (omit `location /` and Basic auth, keep the IP limit).
2. Set `WEB_ORIGIN` and `ALLOWED_ORIGIN` to the frontend's exact origin, and both `NEXT_PUBLIC_` URLs to
   `https://api.sndfinserv.com`.
3. Build the static site. PowerShell: `$env:STATIC_EXPORT="1"; npm run build -w frontend`
4. Upload the contents of `frontend/out/` to the staging subdomain's folder in cPanel. Back up the folder first.
5. Add `.htaccess` there, then enable AutoSSL in cPanel:

       RewriteEngine On
       RewriteCond %{HTTPS} off
       RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
       Options -Indexes
       ErrorDocument 404 /404.html

The `/apply/[token]` and `/offers/[appId]` screens, once built, will need changes to work as a static export.

## Verification checklist
- [ ] `npm run build` succeeds for both apps; `/health` answers on ports 4000 and 8000
- [ ] Home, About, Loans, each loan page, Contact, Privacy, Terms match the live site on phone and desktop; refresh works
- [ ] Apply buttons open the right Roopya link
- [ ] Eligibility form rejects a bad PAN, mobile and PIN, and an unticked consent
- [ ] Lead with PIN 700114: OTP in log, verify through the API (README, test a lead), offers arrive on the stream, consent rows exist with your real IP
- [ ] Wrong OTP, sixth attempt and reused link are all refused
- [ ] Admin: sign in, edit a phone number, add a lender, save a rule, upload a CSV; a non-admin token gets 403
- [ ] Chat: documents question; a 12-digit number is refused; "track application", ID, OTP shows status
- [ ] Contact form: **fails today** (endpoint missing)
- [ ] Database backup taken and restored once

## Before going live
Build the missing items in the README, connect real providers, remove mock mode, run a security test (VAPT)
and have a compliance lawyer review consent wording, data retention and Account Aggregator access.
