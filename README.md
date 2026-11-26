<<<<<<< HEAD
# Stillframe photo gallery

Stillframe is a responsive React photo gallery with a PHP 8 JSON API and a MySQL database. The interface borrows the calm, image-first feel of a modern Photos app and includes account registration/sign-in, private photo uploads, favorites, search, and albums.

## What is included

- React + Vite frontend with responsive gallery, photo preview, search, favorites, and album navigation
- PHP API with registration, login/logout, session and CSRF protection
- MySQL schema for users, albums, and photos
- Private image storage; uploaded files are served only to their owner
- JPEG, PNG, WebP, and GIF uploads (up to 8 images per request, 10 MB per image)
- Demo photos for the first visit; demo images are remote Unsplash image URLs and are not stored in your library

## Run locally on Windows

### 1. Install prerequisites

Install Node.js, PHP 8.1 or newer, and MySQL. The PHP CLI needs the `pdo_mysql`, `fileinfo`, and `mbstring` extensions enabled.

From PowerShell in this project folder:

```powershell
npm install
```

### 2. Create the database

Run the schema in MySQL. For example, from PowerShell:

```powershell
Get-Content .\backend\database\schema.sql | mysql -u root -p
```

If your MySQL account is not `root`, use the appropriate username.

### 3. Configure and start the PHP API

Set the database connection details in the PowerShell terminal that will run PHP. Defaults are `127.0.0.1:3306`, database `stillframe`, user `root`, and an empty password.

```powershell
$env:DB_HOST = "127.0.0.1"
$env:DB_PORT = "3306"
$env:DB_NAME = "stillframe"
$env:DB_USER = "root"
$env:DB_PASSWORD = "your-local-mysql-password"
npm run api
```

Keep this terminal open. The API creates `backend\storage` automatically when the first upload is made. The Vite proxy connects the frontend to this API. If the browser reports that the API is unavailable, confirm this terminal is still running and that PHP is available by running `php --version`.

### 4. Start the React app

Open a second PowerShell terminal in the project folder:

```powershell
npm run dev
```

Open the local address printed by Vite (usually `http://localhost:5173`). Create an account, upload photos, make an album, and favorite images. Photos and albums are scoped to the signed-in user.

### 5. Build the frontend

```powershell
npm run build
```

The production frontend is written to `dist`. Deploy the frontend and PHP API behind the same HTTPS origin, configure PHP to route `/api/*` and `/media/*` to `backend/public/index.php`, and use environment variables for database credentials.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/me` | Current account and CSRF token |
| POST | `/api/register` | Create an account |
| POST | `/api/login` | Sign in |
| POST | `/api/logout` | Sign out |
| GET / POST | `/api/photos` | List or upload photos |
| PATCH | `/api/photos/{id}/favorite` | Toggle a photo favorite |
| DELETE | `/api/photos/{id}` | Delete an owned photo |
| GET / POST | `/api/albums` | List or create albums |
| DELETE | `/api/albums/{id}` | Delete an owned album |
| GET | `/media/{file}` | Read an owned uploaded photo |

All state-changing requests require the `X-CSRF-Token` returned by `/api/me` (or by registration/sign-in). Uploaded files are stored outside the public web root under `backend/storage`; do not expose that folder directly from your web server.
=======
# PHOTO_GALLERY_APPLICATIONS
>>>>>>> 6e01a1bdf1b1a862ef3e6cbc6ab99f960f0e90e8
