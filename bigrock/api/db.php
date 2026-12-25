<?php
/**
 * MySQL PDO connection + automatic schema creation + one-time 95-machine seeding.
 */

function md_get_db(array $config): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host    = (string)($config['DB_HOST'] ?? 'localhost');
    $name    = (string)($config['DB_NAME'] ?? '');
    $user    = (string)($config['DB_USER'] ?? '');
    $pass    = (string)($config['DB_PASS'] ?? '');
    $charset = (string)($config['DB_CHARSET'] ?? 'utf8mb4');

    if ($name === '' || strpos($name, 'YOUR_CPANEL_') === 0) {
        md_json_response(503, [
            'detail' => 'Database is not configured yet. Copy api/config.example.php to api/config.php and enter your BigRock MySQL credentials.'
        ]);
    }

    $dsn = "mysql:host={$host};dbname={$name};charset={$charset}";
    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (Throwable $e) {
        md_json_response(503, ['detail' => 'Database connection failed: ' . $e->getMessage()]);
    }

    md_ensure_schema($pdo);
    if (!empty($config['AUTO_SEED'])) {
        md_seed_if_empty($pdo);
        md_sync_brochure_28_once($pdo);
    }

    return $pdo;
}

function md_ensure_schema(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS categories (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            short_name VARCHAR(80) NOT NULL,
            tagline VARCHAR(240) NOT NULL DEFAULT '',
            image_url TEXT NOT NULL,
            sort_order INT NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS machines (
            id VARCHAR(64) PRIMARY KEY,
            model VARCHAR(120) NOT NULL,
            name VARCHAR(180) NOT NULL,
            category_id VARCHAR(64) NOT NULL,
            image_url TEXT NOT NULL,
            featured TINYINT(1) NOT NULL DEFAULT 0,
            is_hidden TINYINT(1) NOT NULL DEFAULT 0,
            is_latest TINYINT(1) NOT NULL DEFAULT 0,
            variants INT NULL,
            speed_num DOUBLE NULL,
            speed_label VARCHAR(120) NOT NULL DEFAULT '',
            power_num DOUBLE NULL,
            power_label VARCHAR(120) NOT NULL DEFAULT '',
            weight_label VARCHAR(120) NOT NULL DEFAULT '',
            power_supply VARCHAR(120) NOT NULL DEFAULT '',
            pouch_type TEXT NOT NULL,
            summary TEXT NOT NULL,
            features LONGTEXT NOT NULL,
            tags LONGTEXT NOT NULL,
            spec_headers LONGTEXT NOT NULL,
            specs LONGTEXT NOT NULL,
            sort_order INT NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_machines_category (category_id),
            INDEX idx_machines_hidden (is_hidden),
            INDEX idx_machines_latest (is_latest),
            CONSTRAINT fk_machines_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS workflow_steps (
            step INT PRIMARY KEY,
            code VARCHAR(120) NOT NULL,
            title VARCHAR(140) NOT NULL,
            category_id VARCHAR(64) NOT NULL,
            image_url TEXT NOT NULL,
            description TEXT NOT NULL,
            specs LONGTEXT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS solutions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(140) NOT NULL UNIQUE,
            tag VARCHAR(80) NOT NULL,
            image_url TEXT NOT NULL,
            description TEXT NOT NULL,
            sort_order INT NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS optional_configs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL UNIQUE,
            image_url TEXT NOT NULL,
            sort_order INT NOT NULL DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS quote_requests (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            company VARCHAR(160) NOT NULL DEFAULT '',
            phone VARCHAR(60) NOT NULL,
            email VARCHAR(180) NOT NULL DEFAULT '',
            machine_interest VARCHAR(240) NOT NULL DEFAULT 'General Inquiry',
            notes TEXT NOT NULL,
            status VARCHAR(32) NOT NULL DEFAULT 'new',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_quotes_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS catalog_migrations (
            id VARCHAR(120) PRIMARY KEY
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

function md_seed_if_empty(PDO $pdo): void {
    $count = (int)$pdo->query("SELECT COUNT(*) FROM machines")->fetchColumn();
    if ($count > 0) {
        return;
    }

    $seedPath = __DIR__ . '/catalog_seed.json';
    if (!is_file($seedPath)) {
        return;
    }

    $raw = file_get_contents($seedPath);
    if ($raw === false) {
        return;
    }
    // Strip UTF-8 BOM if present
    $raw = preg_replace('/^\xEF\xBB\xBF/', '', $raw);
    $payload = json_decode($raw, true);
    if (!is_array($payload)) {
        return;
    }

    $pdo->beginTransaction();
    try {
        $catStmt = $pdo->prepare("
            INSERT IGNORE INTO categories (id, name, short_name, tagline, image_url, sort_order)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        foreach (($payload['categories'] ?? []) as $i => $c) {
            $catStmt->execute([
                (string)$c['id'],
                (string)$c['name'],
                (string)($c['shortName'] ?? $c['name']),
                (string)($c['tagline'] ?? ''),
                (string)($c['image'] ?? ''),
                (int)$i,
            ]);
        }

        $mStmt = $pdo->prepare("
            INSERT IGNORE INTO machines (
                id, model, name, category_id, image_url, featured, is_hidden, is_latest,
                variants, speed_num, speed_label, power_num, power_label, weight_label,
                power_supply, pouch_type, summary, features, tags, spec_headers, specs, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        foreach (($payload['machines'] ?? []) as $i => $m) {
            $id = (string)$m['id'];
            $isLatest = ($id === 'SZ-580') ? 1 : 0;
            $mStmt->execute([
                $id,
                (string)$m['model'],
                (string)$m['name'],
                (string)$m['category'],
                (string)($m['image'] ?? ''),
                !empty($m['featured']) ? 1 : 0,
                0,
                $isLatest,
                isset($m['variants']) && $m['variants'] !== null ? (int)$m['variants'] : null,
                isset($m['speedNum']) && $m['speedNum'] !== null ? (float)$m['speedNum'] : null,
                (string)($m['speedLabel'] ?? ''),
                isset($m['powerNum']) && $m['powerNum'] !== null ? (float)$m['powerNum'] : null,
                (string)($m['powerLabel'] ?? ''),
                (string)($m['weightLabel'] ?? ''),
                (string)($m['powerSupply'] ?? ''),
                (string)($m['pouchType'] ?? ''),
                (string)($m['summary'] ?? ''),
                json_encode($m['features'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($m['tags'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($m['specHeaders'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($m['specs'] ?? [], JSON_UNESCAPED_UNICODE),
                (int)$i,
            ]);
        }

        $wStmt = $pdo->prepare("
            INSERT IGNORE INTO workflow_steps (step, code, title, category_id, image_url, description, specs)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        foreach (($payload['workflow'] ?? []) as $w) {
            $wStmt->execute([
                (int)$w['step'],
                (string)$w['code'],
                (string)$w['title'],
                (string)$w['category'],
                (string)$w['image'],
                (string)$w['desc'],
                json_encode($w['specs'] ?? [], JSON_UNESCAPED_UNICODE),
            ]);
        }

        $sStmt = $pdo->prepare("
            INSERT IGNORE INTO solutions (title, tag, image_url, description, sort_order)
            VALUES (?, ?, ?, ?, ?)
        ");
        foreach (($payload['solutions'] ?? []) as $i => $s) {
            $sStmt->execute([
                (string)$s['title'],
                (string)$s['tag'],
                (string)$s['image'],
                (string)$s['desc'],
                (int)$i,
            ]);
        }

        $oStmt = $pdo->prepare("
            INSERT IGNORE INTO optional_configs (name, image_url, sort_order)
            VALUES (?, ?, ?)
        ");
        foreach (($payload['optionalConfigs'] ?? []) as $i => $o) {
            $oStmt->execute([
                (string)$o['name'],
                (string)$o['image'],
                (int)$i,
            ]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        md_json_response(500, ['detail' => 'Seed failed: ' . $e->getMessage()]);
    }
}

/**
 * Insert-only one-time migration appending the 28 brochure machines (95 -> 123) at the end.
 * Never modifies or deletes any existing machines, admin edits, is_hidden, or is_latest flags.
 */
function md_sync_brochure_28_once(PDO $pdo): void {
    $migrationKey = 'mark-device-brochure-28-append';
    $check = $pdo->prepare("SELECT 1 FROM catalog_migrations WHERE id = ?");
    $check->execute([$migrationKey]);
    if ($check->fetchColumn()) {
        return;
    }

    $seedPath = __DIR__ . '/catalog_seed.json';
    if (!is_file($seedPath)) {
        return;
    }

    $raw = file_get_contents($seedPath);
    if ($raw === false) {
        return;
    }
    $raw = preg_replace('/^\xEF\xBB\xBF/', '', $raw);
    $payload = json_decode($raw, true);
    if (!is_array($payload) || empty($payload['machines'])) {
        return;
    }

    $maxOrder = (int)$pdo->query("SELECT COALESCE(MAX(sort_order), -1) FROM machines")->fetchColumn();
    $nextOrder = $maxOrder + 1;

    $pdo->beginTransaction();
    try {
        $existsStmt = $pdo->prepare("SELECT 1 FROM machines WHERE id = ?");
        $insStmt = $pdo->prepare("
            INSERT IGNORE INTO machines (
                id, model, name, category_id, image_url, featured, is_hidden, is_latest,
                variants, speed_num, speed_label, power_num, power_label, weight_label,
                power_supply, pouch_type, summary, features, tags, spec_headers, specs, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        foreach ($payload['machines'] as $m) {
            $id = (string)$m['id'];
            $existsStmt->execute([$id]);
            if ($existsStmt->fetchColumn()) {
                continue;
            }
            $insStmt->execute([
                $id,
                (string)$m['model'],
                (string)$m['name'],
                (string)$m['category'],
                (string)($m['image'] ?? ''),
                !empty($m['featured']) ? 1 : 0,
                0,
                0,
                isset($m['variants']) && $m['variants'] !== null ? (int)$m['variants'] : null,
                isset($m['speedNum']) && $m['speedNum'] !== null ? (float)$m['speedNum'] : null,
                (string)($m['speedLabel'] ?? ''),
                isset($m['powerNum']) && $m['powerNum'] !== null ? (float)$m['powerNum'] : null,
                (string)($m['powerLabel'] ?? ''),
                (string)($m['weightLabel'] ?? ''),
                (string)($m['powerSupply'] ?? ''),
                (string)($m['pouchType'] ?? ''),
                (string)($m['summary'] ?? ''),
                json_encode($m['features'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($m['tags'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($m['specHeaders'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($m['specs'] ?? [], JSON_UNESCAPED_UNICODE),
                $nextOrder,
            ]);
            $nextOrder++;
        }

        $mark = $pdo->prepare("INSERT IGNORE INTO catalog_migrations (id) VALUES (?)");
        $mark->execute([$migrationKey]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        // Do not block API requests if migration fails transiently
        error_log('[markdevice] md_sync_brochure_28_once failed: ' . $e->getMessage());
    }
}
