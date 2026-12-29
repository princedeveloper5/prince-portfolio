# Mugisha Prince Portfolio

React + Vite portfolio with an Express/SQLite API and protected admin dashboard.

## Local development

Install dependencies, then run the frontend and API in two terminals from this folder:

```powershell
npm install
npm run server
```

In a second terminal:

```powershell
npm run dev
```

Open the local URL printed by Vite (normally <http://localhost:5173>). The API listens on port 5000, and Vite proxies `/api` and `/uploads` to it.

## Admin account

The server no longer creates or accepts a public demo login. Set a private administrator and signing secret in the server terminal before starting it:

```powershell
$env:ADMIN_EMAIL = 'you@example.com'
$env:ADMIN_PASSWORD = 'choose-a-private-password-of-12-or-more-characters'
$env:ADMIN_NAME = 'Portfolio Admin'
$env:JWT_SECRET = 'use-a-long-random-secret-and-keep-it-private'
$env:CORS_ORIGINS = 'https://your-portfolio.example.com'
npm run server
```

For an existing database, the server creates the configured user if that email is not already present. The legacy public demo account is automatically removed if it still has its original password. Keep these environment values private; use your hosting provider's secret manager in production.

For local development, if `JWT_SECRET` is omitted, the API creates and reuses an ignored `server/.dev-jwt-secret` file so restarting the server does not invalidate your login. Production startup requires `JWT_SECRET` to be supplied explicitly.

To reset the password for an existing admin, stop the API server and start it once with `ADMIN_EMAIL` set to that account, a new private `ADMIN_PASSWORD` (at least 12 characters), and `ADMIN_RESET_PASSWORD=true`. The server stores a fresh password hash; the login email stays the same.

## Password reset email

Password reset links are single-use and expire after 30 minutes. For Render Free, configure Resend's HTTPS API on the API server because outbound SMTP ports are blocked:

```text
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM=onboarding@resend.dev
```

The `onboarding@resend.dev` sender is for testing and Resend only delivers it to the email address on your Resend account. To send from other addresses, verify a domain you own in Resend and set `RESEND_FROM` to an address on that verified domain. The backend sends through Resend's email API over HTTPS.

For local development or a paid host that permits SMTP, SMTP remains available as a fallback:

```powershell
$env:SMTP_HOST = 'smtp.example.com'
$env:SMTP_PORT = '587'
$env:SMTP_SECURE = 'false'
$env:SMTP_USER = 'your-smtp-user'
$env:SMTP_PASS = 'your-smtp-password'
$env:SMTP_FROM = 'Portfolio Admin <you@example.com>'
$env:APP_URL = 'https://your-portfolio.example.com'
npm run server
```

`SMTP_FROM` defaults to `SMTP_USER`. Set `APP_URL` to the public site origin before sending reset links from a deployed site. If neither Resend nor SMTP is configured, the reset form reports that email delivery is not configured.

To email new contact form submissions, also set `$env:CONTACT_TO` to the inbox that should receive them. Messages are saved to the admin inbox even if SMTP is not configured or the notification email fails. Never commit SMTP credentials or JWT secrets.

## Managing portfolio content

Sign in at `/admin/login`. The dashboard links to each manager:

- **Home page** edits the hero text and profile photo, About preview and contact callout, and browser/search title and description.
- **Projects** creates, edits, publishes, drafts, and deletes portfolio projects.
- **Skills** manages the public skills list.
- **About** edits your biography, contact details, CV URL, and social profile URLs. Its contact and social links appear on the public About and Contact pages and in the footer.
- **Messages** shows contact form submissions and their read status.
- **Settings** changes the admin password, enables optional email-code two-factor sign-in, and lets you send a test notification. Email two-factor sign-in needs SMTP configured; once enabled, new sign-ins require a six-digit code sent to that account's email. Notification switches are local preferences only; push notifications need separate configuration.

Content is stored in `portfolio.db`. The public pages load it from the API without browser caching and refresh when revisited or focused. Only Published projects are returned to visitors; admin requests can also see drafts. Homepage stats and skill/project sections are based on database content. The dashboard visitor chart records one visit per browser session when the homepage is visited and groups visits by day.

## Production build

```bash
npm run build
npm run preview
```

Local development stores data in `portfolio.db` and uploaded images in `server/uploads`. The hosted setup below uses Turso and Supabase so data survives restarts on a free API host.

## Netlify frontend and persistent backend

Netlify builds the React site from `netlify.toml` and forwards `/api/*` and `/uploads/*` to the Express API on Render. The API stores data in Turso and uploaded images in Supabase Storage so it can survive Render restarts.

1. Create a Turso database and authentication token. Keep `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` handy.
2. Create a Supabase project. Keep its root project URL and server-only Secret API key handy. The API creates the public `portfolio-uploads` bucket for images.
3. In Render, create a Blueprint from this GitHub repository using `render.yaml`. Set the Turso and Supabase values, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters). Render generates `JWT_SECRET`. The API service URL is `https://prince-portfolio-api-t8d8.onrender.com`; update `netlify.toml` if Render gives it another URL.
4. In Netlify, import this repository. Netlify reads the build command and publish folder from `netlify.toml`. Deploy the site and note its `https://<site-name>.netlify.app` URL.
5. In the Render API environment, set both `APP_URL` and `CORS_ORIGINS` to the Netlify site URL. For a custom domain, add that exact origin to `CORS_ORIGINS` too. Redeploy the API after saving these values.
6. Wait for `https://<site-name>.netlify.app/api/health` to return `{"ok":true}`. To migrate the existing local content, copy `.env.example` to `.env`, fill in the same Turso and Supabase values, then run `npm run db:migrate:turso` once from the project root. Do not commit `.env`.
7. Sign in at `https://<site-name>.netlify.app/admin/login` with the configured administrator account.

The migration copies the current `portfolio.db` content and files in `server/uploads` to the hosted services. Keep the Turso and Supabase credentials and all admin secrets in provider environment settings, never in frontend variables or Git. Render's free web service may sleep when idle, so the first API request can take longer to respond.
