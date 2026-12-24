<?php
/**
 * BigRock cPanel configuration template for MARK DEVICE.
 *
 * COPY this file to `api/config.php` inside `public_html/api/`
 * and fill in your BigRock MySQL database details & admin login.
 * NEVER commit `config.php` to GitHub!
 */

return [
    // MySQL details from BigRock cPanel -> MySQL Databases
    'DB_HOST' => 'localhost',
    'DB_NAME' => 'YOUR_CPANEL_DB_NAME',
    'DB_USER' => 'YOUR_CPANEL_DB_USER',
    'DB_PASS' => 'YOUR_CPANEL_DB_PASSWORD',
    'DB_CHARSET' => 'utf8mb4',

    // Catalog reference label shown on site
    'CATALOG_REF' => 'E202405',

    // Admin login credentials (ONLY email + password login is enabled on /admin)
    'ADMIN_EMAIL' => 'markknr@gmail.com',
    'ADMIN_PASSWORD' => 'CHANGE_TO_YOUR_STRONG_PASSWORD',

    // Random secret key used to sign 24h admin Bearer tokens
    'TOKEN_SECRET' => 'CHANGE_TO_A_LONG_RANDOM_STRING_64_CHARS',

    // Optional comma-separated extra CORS origins (same-origin markdevice.com works automatically)
    'CORS_ORIGINS' => 'https://markdevice.com,https://www.markdevice.com',

    // Auto-create tables and seed all 95 machines on first API request
    'AUTO_SEED' => true,
];
