# Deploying MARK DEVICE 100% on BigRock cPanel

This package runs **100% inside your BigRock Single Domain Linux Hosting** — no Vercel, no Render, and no Supabase needed.

## What You Get
- Full **Fluid Smoked-Glass** 3D website with interactive WebGL fluid-smoke background
- All **95 machines**, **8 categories**, **7 workflow steps**, **8 solutions**, **10 optional configs**, and **118 HD PDF photos**
- **`/admin`** portal (Email + Password login only) with Add, Edit, Delete, **Hide/Show**, **Latest Hero**, **Image Upload** (saved directly to `public_html/uploads/machines/`), and **Quote Requests** (saved directly in BigRock MySQL)

---

## Step 1: Download the Ready-to-Upload ZIP
1. Open your GitHub repository: `https://github.com/alanalbin/Mark-Device`
2. Click the **Actions** tab → open the latest **Build BigRock cPanel Package** run.
3. Scroll to **Artifacts** and download **`markdevice-bigrock`** (contains `markdevice-bigrock.zip`).

---

## Step 2: Create a MySQL Database in BigRock cPanel
1. In **BigRock Dashboard**, click the **cPanel** icon next to **Single Domain Linux Hosting (`markdevice.com`)**.
2. Go to **MySQL® Databases**:
   - Create a new database (e.g., `markdevice`).
   - Create a new MySQL user with a strong password.
   - Scroll to **Add User To Database** → select the user & database → check **ALL PRIVILEGES** → save.
   - Note down the **exact** full database name, full username (usually prefixed like `cpuser_markdevice`), and password.

---

## Step 3: Upload & Extract into `public_html`
1. In cPanel, open **File Manager** → open **`public_html`**.
2. *(Tip)* If old files exist in `public_html`, move them into a backup folder first so nothing conflicts.
3. Click **Upload** → upload `markdevice-bigrock.zip`.
4. Return to `public_html`, right-click `markdevice-bigrock.zip` → **Extract** → extract right into `/public_html`.
5. Make sure hidden files (`.htaccess`, `api/.htaccess`, `uploads/.htaccess`) are extracted (enable **Show Hidden Files** in File Manager → Settings if needed).
6. Delete `markdevice-bigrock.zip` after extracting to keep disk space clean.

---

## Step 4: Configure `api/config.php`
1. Inside `public_html/api/`, copy **`config.example.php`** to **`config.php`**.
2. Edit **`config.php`** and fill in:
   - `DB_NAME`, `DB_USER`, `DB_PASS` (from Step 2)
   - `ADMIN_EMAIL` (e.g., `markknr@gmail.com`)
   - `ADMIN_PASSWORD` (your chosen strong password)
   - `TOKEN_SECRET` (any long random string, e.g., 40–64 random characters)
3. Save the file.

*(Security note: `api/.htaccess` automatically blocks public access to `config.php`, `db.php`, `auth.php`, and `catalog_seed.json`, and `uploads/.htaccess` disables script execution inside uploaded image folders.)*

---

## Step 5: Verify & Go Live!
1. Visit **`https://markdevice.com/api/health`**
   - On the very first visit, PHP automatically creates all MySQL tables and seeds all **95 machines, 8 categories, 8 solutions, 7 workflow steps, and 10 optional configs**!
   - You should see:
     ```json
     {"status":"ok","database":"connected","machines":95,"storage":"local-disk"}
     ```
2. Visit **`https://markdevice.com/`** — you should see **`Live Catalog Connected`** and all 95 machines + fluid smoke background.
3. Visit **`https://markdevice.com/admin`** — sign in with your `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and test Hide/Show, Edit Photo, Upload Image, Latest Hero, and Delete.

---

## Step 6: DNS & SSL Check (Only If Pointed Elsewhere)
- If `markdevice.com` DNS is still pointing to BigRock's hosting IP (default), it works immediately!
- In cPanel, go to **SSL/TLS Status** → click **Run AutoSSL** to ensure `https://markdevice.com` has a free valid SSL certificate.
- Once verified working, you can safely stop/delete your Render & Vercel projects (and keep GitHub as your safe source backup).

---

## Troubleshooting
- **500 Error on `/api/health`**: Check `DB_NAME`, `DB_USER`, `DB_PASS` in `api/config.php` and confirm PHP version in cPanel **Select PHP Version** is **8.0+** (or 7.4+) with `pdo_mysql` and `json` enabled.
- **401 Unauthorized on `/admin` actions**: Confirm `api/.htaccess` and root `.htaccess` were extracted (both contain the `HTTP_AUTHORIZATION` rewrite rule for Apache/FastCGI).
- **Image upload fails**: Check `public_html/uploads/machines/` permissions are `755` (writable by PHP).
