<?php
/**
 * Complete REST API for MARK DEVICE on BigRock cPanel (PHP + MySQL + Local Image Uploads).
 * Matches every endpoint of the FastAPI backend verbatim.
 */

declare(strict_types=1);

function md_json_response(int $status, $data): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function md_read_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        md_json_response(400, ['detail' => 'Invalid JSON request body.']);
    }
    return $data;
}

function md_decode_json_list($raw): array {
    if (is_array($raw)) {
        return $raw;
    }
    if (!is_string($raw) || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function md_format_category(array $row): array {
    return [
        'id'        => (string)$row['id'],
        'name'      => (string)$row['name'],
        'shortName' => (string)$row['short_name'],
        'tagline'   => (string)$row['tagline'],
        'image'     => (string)$row['image_url'],
    ];
}

function md_format_machine(array $row): array {
    return [
        'id'          => (string)$row['id'],
        'model'       => (string)$row['model'],
        'name'        => (string)$row['name'],
        'category'    => (string)$row['category_id'],
        'image'       => (string)$row['image_url'],
        'featured'    => (bool)$row['featured'],
        'isHidden'    => (bool)$row['is_hidden'],
        'isLatest'    => (bool)$row['is_latest'],
        'variants'    => $row['variants'] !== null ? (int)$row['variants'] : null,
        'speedNum'    => $row['speed_num'] !== null ? (float)$row['speed_num'] : null,
        'speedLabel'  => (string)$row['speed_label'],
        'powerNum'    => $row['power_num'] !== null ? (float)$row['power_num'] : null,
        'powerLabel'  => (string)$row['power_label'],
        'weightLabel' => (string)$row['weight_label'],
        'powerSupply' => (string)$row['power_supply'],
        'pouchType'   => (string)$row['pouch_type'],
        'summary'     => (string)$row['summary'],
        'features'    => md_decode_json_list($row['features'] ?? '[]'),
        'tags'        => md_decode_json_list($row['tags'] ?? '[]'),
        'specHeaders' => md_decode_json_list($row['spec_headers'] ?? '[]'),
        'specs'       => md_decode_json_list($row['specs'] ?? '[]'),
    ];
}

function md_format_quote(array $row): array {
    return [
        'id'               => (int)$row['id'],
        'name'             => (string)$row['name'],
        'company'          => (string)$row['company'],
        'phone'            => (string)$row['phone'],
        'email'            => (string)$row['email'],
        'machine_interest' => (string)$row['machine_interest'],
        'machine'          => (string)$row['machine_interest'],
        'notes'            => (string)$row['notes'],
        'status'           => (string)$row['status'],
        'created_at'       => date('c', strtotime((string)$row['created_at'])),
    ];
}

$configPath = __DIR__ . '/config.php';
$config = is_file($configPath) ? require $configPath : [];
if (!is_array($config)) {
    $config = [];
}

// Optional CORS headers for cross-origin testing
$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
$allowedOrigins = array_filter(array_map('trim', explode(',', (string)($config['CORS_ORIGINS'] ?? ''))));
if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Authorization, Content-Type');
}

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if (!is_file($configPath)) {
    md_json_response(503, [
        'detail' => 'Server not configured yet. Copy api/config.example.php to api/config.php in BigRock cPanel File Manager.'
    ]);
}

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

// Normalize request path relative to /api
$uriPath = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?? '/');
$path = preg_replace('#^/api/?#', '', $uriPath);
$path = trim((string)$path, '/');
$segments = $path === '' ? [] : array_map('rawurldecode', explode('/', $path));

$pdo = md_get_db($config);

// ------------------------------------------------------------------ HEALTH
if ($method === 'GET' && ($path === '' || $path === 'health')) {
    $count = (int)$pdo->query("SELECT COUNT(*) FROM machines")->fetchColumn();
    md_json_response(200, [
        'status'     => 'ok',
        'service'    => 'Mark Device API (BigRock PHP + MySQL)',
        'catalogRef' => (string)($config['CATALOG_REF'] ?? 'E202405'),
        'database'   => 'connected',
        'machines'   => $count,
        'storage'    => 'local-disk',
    ]);
}

// ------------------------------------------------------------------ ADMIN LOGIN / ME
if ($method === 'POST' && $path === 'admin/login') {
    $emailCfg = trim((string)($config['ADMIN_EMAIL'] ?? ''));
    $passCfg  = (string)($config['ADMIN_PASSWORD'] ?? '');
    if ($emailCfg === '' || $passCfg === '' || strpos($passCfg, 'CHANGE_TO_') === 0) {
        md_json_response(503, [
            'detail' => 'Admin credentials are not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD inside api/config.php.'
        ]);
    }
    $body = md_read_json_body();
    $email = (string)($body['email'] ?? '');
    $password = (string)($body['password'] ?? '');
    if (!md_verify_credentials($config, $email, $password)) {
        md_json_response(401, ['detail' => 'Invalid email or password.']);
    }
    $tok = md_create_token($config, $email);
    md_json_response(200, [
        'token'     => $tok['token'],
        'email'     => strtolower(trim($email)),
        'expiresAt' => $tok['expiresAt'],
    ]);
}

if ($method === 'GET' && $path === 'admin/me') {
    $user = md_require_admin($config);
    md_json_response(200, [
        'email' => (string)($user['sub'] ?? 'admin'),
        'role'  => (string)($user['role'] ?? 'admin'),
    ]);
}

// ------------------------------------------------------------------ CATALOG
if ($method === 'GET' && $path === 'catalog') {
    $includeHidden = strtolower((string)($_GET['include_hidden'] ?? '')) === 'true';
    $allowHidden = $includeHidden && md_current_admin($config) !== null;

    $cats = $pdo->query("SELECT * FROM categories ORDER BY sort_order ASC")->fetchAll();
    if ($allowHidden) {
        $machines = $pdo->query("SELECT * FROM machines ORDER BY CASE WHEN sort_order < 0 THEN 0 ELSE 1 END ASC, is_latest DESC, featured DESC, sort_order ASC")->fetchAll();
    } else {
        $machines = $pdo->query("SELECT * FROM machines WHERE is_hidden = 0 ORDER BY CASE WHEN sort_order < 0 THEN 0 ELSE 1 END ASC, is_latest DESC, featured DESC, sort_order ASC")->fetchAll();
    }
    $workflow = $pdo->query("SELECT * FROM workflow_steps ORDER BY step ASC")->fetchAll();
    $solutions = $pdo->query("SELECT * FROM solutions ORDER BY sort_order ASC")->fetchAll();
    $optional = $pdo->query("SELECT * FROM optional_configs ORDER BY sort_order ASC")->fetchAll();

    md_json_response(200, [
        'catalogRef' => (string)($config['CATALOG_REF'] ?? 'E202405'),
        'categories' => array_map('md_format_category', $cats),
        'machines'   => array_map('md_format_machine', $machines),
        'workflow'   => array_map(fn($w) => [
            'step'     => (int)$w['step'],
            'code'     => (string)$w['code'],
            'title'    => (string)$w['title'],
            'category' => (string)$w['category_id'],
            'image'    => (string)$w['image_url'],
            'desc'     => (string)$w['description'],
            'specs'    => md_decode_json_list($w['specs'] ?? '[]'),
        ], $workflow),
        'solutions'  => array_map(fn($s) => [
            'title' => (string)$s['title'],
            'tag'   => (string)$s['tag'],
            'image' => (string)$s['image_url'],
            'desc'  => (string)$s['description'],
        ], $solutions),
        'optionalConfigs' => array_map(fn($o) => [
            'name'  => (string)$o['name'],
            'image' => (string)$o['image_url'],
        ], $optional),
    ]);
}

// ------------------------------------------------------------------ CATEGORIES
if ($method === 'GET' && $path === 'categories') {
    $cats = $pdo->query("SELECT * FROM categories ORDER BY sort_order ASC")->fetchAll();
    md_json_response(200, array_map('md_format_category', $cats));
}

// ------------------------------------------------------------------ MACHINES
if (($segments[0] ?? '') === 'machines') {
    $machineId = $segments[1] ?? null;
    $subAction = $segments[2] ?? null;

    // GET /api/machines
    if ($method === 'GET' && $machineId === null) {
        $rows = $pdo->query("SELECT * FROM machines WHERE is_hidden = 0 ORDER BY CASE WHEN sort_order < 0 THEN 0 ELSE 1 END ASC, is_latest DESC, featured DESC, sort_order ASC")->fetchAll();
        md_json_response(200, array_map('md_format_machine', $rows));
    }

    // GET /api/machines/{id}
    if ($method === 'GET' && $machineId !== null && $subAction === null) {
        $stmt = $pdo->prepare("SELECT * FROM machines WHERE id = ?");
        $stmt->execute([$machineId]);
        $row = $stmt->fetch();
        if (!$row) {
            md_json_response(404, ['detail' => "Machine '{$machineId}' not found."]);
        }
        md_json_response(200, md_format_machine($row));
    }

    // POST /api/machines
    if ($method === 'POST' && $machineId === null) {
        md_require_admin($config);
        $b = md_read_json_body();
        $id = trim((string)($b['id'] ?? ''));
        $model = trim((string)($b['model'] ?? ''));
        $name = trim((string)($b['name'] ?? ''));
        $category = trim((string)($b['category'] ?? ''));
        if ($id === '' || $model === '' || $name === '' || $category === '') {
            md_json_response(400, ['detail' => 'id, model, name, and category are required.']);
        }
        $chk = $pdo->prepare("SELECT 1 FROM machines WHERE id = ?");
        $chk->execute([$id]);
        if ($chk->fetch()) {
            md_json_response(409, ['detail' => "Machine '{$id}' already exists."]);
        }
        $catChk = $pdo->prepare("SELECT 1 FROM categories WHERE id = ?");
        $catChk->execute([$category]);
        if (!$catChk->fetch()) {
            md_json_response(400, ['detail' => "Unknown category '{$category}'."]);
        }
        $isLatest = !empty($b['isLatest']) ? 1 : 0;
        if ($isLatest) {
            $pdo->exec("UPDATE machines SET is_latest = 0");
        }
        // Place newly created admin machines at the very top of Browse (newest first)
        $minOrder = (int)$pdo->query("SELECT COALESCE(MIN(sort_order), 0) FROM machines")->fetchColumn();
        $topOrder = min($minOrder, 0) - 1;
        $stmt = $pdo->prepare("
            INSERT INTO machines (
                id, model, name, category_id, image_url, featured, is_hidden, is_latest,
                variants, speed_num, speed_label, power_num, power_label, weight_label,
                power_supply, pouch_type, summary, features, tags, spec_headers, specs, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $id, $model, $name, $category,
            (string)($b['image'] ?? ''),
            !empty($b['featured']) ? 1 : 0,
            !empty($b['isHidden']) ? 1 : 0,
            $isLatest,
            isset($b['variants']) && $b['variants'] !== null ? (int)$b['variants'] : null,
            isset($b['speedNum']) && $b['speedNum'] !== null ? (float)$b['speedNum'] : null,
            (string)($b['speedLabel'] ?? ''),
            isset($b['powerNum']) && $b['powerNum'] !== null ? (float)$b['powerNum'] : null,
            (string)($b['powerLabel'] ?? ''),
            (string)($b['weightLabel'] ?? ''),
            (string)($b['powerSupply'] ?? ''),
            (string)($b['pouchType'] ?? ''),
            (string)($b['summary'] ?? ''),
            json_encode($b['features'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($b['tags'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($b['specHeaders'] ?? [$model], JSON_UNESCAPED_UNICODE),
            json_encode($b['specs'] ?? [], JSON_UNESCAPED_UNICODE),
            $topOrder,
        ]);
        $get = $pdo->prepare("SELECT * FROM machines WHERE id = ?");
        $get->execute([$id]);
        md_json_response(201, md_format_machine($get->fetch()));
    }

    // PUT /api/machines/{id}
    if ($method === 'PUT' && $machineId !== null && $subAction === null) {
        md_require_admin($config);
        $b = md_read_json_body();
        $chk = $pdo->prepare("SELECT 1 FROM machines WHERE id = ?");
        $chk->execute([$machineId]);
        if (!$chk->fetch()) {
            md_json_response(404, ['detail' => "Machine '{$machineId}' not found."]);
        }
        $category = trim((string)($b['category'] ?? ''));
        $catChk = $pdo->prepare("SELECT 1 FROM categories WHERE id = ?");
        $catChk->execute([$category]);
        if (!$catChk->fetch()) {
            md_json_response(400, ['detail' => "Unknown category '{$category}'."]);
        }
        $isLatest = !empty($b['isLatest']) ? 1 : 0;
        if ($isLatest) {
            $clr = $pdo->prepare("UPDATE machines SET is_latest = 0 WHERE id <> ?");
            $clr->execute([$machineId]);
        }
        $stmt = $pdo->prepare("
            UPDATE machines SET
                model = ?, name = ?, category_id = ?, image_url = ?, featured = ?,
                is_hidden = ?, is_latest = ?, variants = ?, speed_num = ?, speed_label = ?,
                power_num = ?, power_label = ?, weight_label = ?, power_supply = ?,
                pouch_type = ?, summary = ?, features = ?, tags = ?, spec_headers = ?, specs = ?
            WHERE id = ?
        ");
        $stmt->execute([
            trim((string)($b['model'] ?? '')),
            trim((string)($b['name'] ?? '')),
            $category,
            (string)($b['image'] ?? ''),
            !empty($b['featured']) ? 1 : 0,
            !empty($b['isHidden']) ? 1 : 0,
            $isLatest,
            isset($b['variants']) && $b['variants'] !== null ? (int)$b['variants'] : null,
            isset($b['speedNum']) && $b['speedNum'] !== null ? (float)$b['speedNum'] : null,
            (string)($b['speedLabel'] ?? ''),
            isset($b['powerNum']) && $b['powerNum'] !== null ? (float)$b['powerNum'] : null,
            (string)($b['powerLabel'] ?? ''),
            (string)($b['weightLabel'] ?? ''),
            (string)($b['powerSupply'] ?? ''),
            (string)($b['pouchType'] ?? ''),
            (string)($b['summary'] ?? ''),
            json_encode($b['features'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($b['tags'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($b['specHeaders'] ?? [], JSON_UNESCAPED_UNICODE),
            json_encode($b['specs'] ?? [], JSON_UNESCAPED_UNICODE),
            $machineId,
        ]);
        $get = $pdo->prepare("SELECT * FROM machines WHERE id = ?");
        $get->execute([$machineId]);
        md_json_response(200, md_format_machine($get->fetch()));
    }

    // DELETE /api/machines/{id}
    if ($method === 'DELETE' && $machineId !== null && $subAction === null) {
        md_require_admin($config);
        $del = $pdo->prepare("DELETE FROM machines WHERE id = ?");
        $del->execute([$machineId]);
        if ($del->rowCount() === 0) {
            md_json_response(404, ['detail' => "Machine '{$machineId}' not found."]);
        }
        http_response_code(204);
        exit;
    }

    // PATCH /api/machines/{id}/visibility
    if ($method === 'PATCH' && $machineId !== null && $subAction === 'visibility') {
        md_require_admin($config);
        $b = md_read_json_body();
        $chk = $pdo->prepare("SELECT 1 FROM machines WHERE id = ?");
        $chk->execute([$machineId]);
        if (!$chk->fetch()) {
            md_json_response(404, ['detail' => "Machine '{$machineId}' not found."]);
        }
        $isHidden = !empty($b['isHidden']) ? 1 : 0;
        $upd = $pdo->prepare("UPDATE machines SET is_hidden = ? WHERE id = ?");
        $upd->execute([$isHidden, $machineId]);
        $get = $pdo->prepare("SELECT * FROM machines WHERE id = ?");
        $get->execute([$machineId]);
        md_json_response(200, md_format_machine($get->fetch()));
    }

    // PATCH /api/machines/{id}/latest
    if ($method === 'PATCH' && $machineId !== null && $subAction === 'latest') {
        md_require_admin($config);
        $b = md_read_json_body();
        $chk = $pdo->prepare("SELECT 1 FROM machines WHERE id = ?");
        $chk->execute([$machineId]);
        if (!$chk->fetch()) {
            md_json_response(404, ['detail' => "Machine '{$machineId}' not found."]);
        }
        $isLatest = !empty($b['isLatest']) ? 1 : 0;
        if ($isLatest) {
            $pdo->exec("UPDATE machines SET is_latest = 0");
        }
        $upd = $pdo->prepare("UPDATE machines SET is_latest = ? WHERE id = ?");
        $upd->execute([$isLatest, $machineId]);
        $get = $pdo->prepare("SELECT * FROM machines WHERE id = ?");
        $get->execute([$machineId]);
        md_json_response(200, md_format_machine($get->fetch()));
    }
}

// ------------------------------------------------------------------ QUOTES
if (($segments[0] ?? '') === 'quotes') {
    $quoteId = $segments[1] ?? null;

    if ($method === 'POST' && $quoteId === null) {
        $b = md_read_json_body();
        $name = trim((string)($b['name'] ?? ''));
        $phone = trim((string)($b['phone'] ?? ''));
        if ($name === '' || strlen($phone) < 4) {
            md_json_response(400, ['detail' => 'Name and valid phone number are required.']);
        }
        $stmt = $pdo->prepare("
            INSERT INTO quote_requests (name, company, phone, email, machine_interest, notes, status)
            VALUES (?, ?, ?, ?, ?, ?, 'new')
        ");
        $stmt->execute([
            mb_substr($name, 0, 120),
            mb_substr(trim((string)($b['company'] ?? '')), 0, 160),
            mb_substr($phone, 0, 60),
            mb_substr(trim((string)($b['email'] ?? '')), 0, 180),
            mb_substr(trim((string)($b['machine'] ?? 'General Inquiry / Complete Packaging Line')), 0, 240),
            mb_substr(trim((string)($b['notes'] ?? '')), 0, 2000),
        ]);
        $id = (int)$pdo->lastInsertId();
        $get = $pdo->prepare("SELECT * FROM quote_requests WHERE id = ?");
        $get->execute([$id]);
        md_json_response(201, md_format_quote($get->fetch()));
    }

    if ($method === 'GET' && $quoteId === null) {
        md_require_admin($config);
        $rows = $pdo->query("SELECT * FROM quote_requests ORDER BY created_at DESC, id DESC")->fetchAll();
        md_json_response(200, array_map('md_format_quote', $rows));
    }

    if ($method === 'PATCH' && $quoteId !== null && ctype_digit($quoteId)) {
        md_require_admin($config);
        $b = md_read_json_body();
        $status = (string)($b['status'] ?? '');
        if (!in_array($status, ['new', 'contacted', 'quoted', 'closed'], true)) {
            md_json_response(400, ['detail' => 'Invalid status. Must be new, contacted, quoted, or closed.']);
        }
        $upd = $pdo->prepare("UPDATE quote_requests SET status = ? WHERE id = ?");
        $upd->execute([$status, (int)$quoteId]);
        $get = $pdo->prepare("SELECT * FROM quote_requests WHERE id = ?");
        $get->execute([(int)$quoteId]);
        $row = $get->fetch();
        if (!$row) {
            md_json_response(404, ['detail' => 'Quote request not found.']);
        }
        md_json_response(200, md_format_quote($row));
    }
}

// ------------------------------------------------------------------ IMAGE UPLOAD (Local Disk on BigRock)
if ($method === 'POST' && $path === 'upload') {
    md_require_admin($config);
    if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
        md_json_response(400, ['detail' => 'No image file provided.']);
    }
    $file = $_FILES['file'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        md_json_response(400, ['detail' => 'Upload failed (code ' . (int)$file['error'] . ').']);
    }
    if ((int)($file['size'] ?? 0) > 10 * 1024 * 1024) {
        md_json_response(413, ['detail' => 'Image must be under 10 MB.']);
    }
    $tmp = (string)$file['tmp_name'];
    $imgInfo = @getimagesize($tmp);
    if ($imgInfo === false) {
        md_json_response(400, ['detail' => 'Uploaded file is not a valid image.']);
    }
    $mimeToExt = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif',
    ];
    $mime = (string)($imgInfo['mime'] ?? '');
    if (!isset($mimeToExt[$mime])) {
        md_json_response(400, ['detail' => 'Only JPEG, PNG, WebP, or GIF images are allowed.']);
    }
    $ext = $mimeToExt[$mime];

    $folder = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($_GET['folder'] ?? 'machines'));
    if ($folder === '') {
        $folder = 'machines';
    }
    $baseName = pathinfo(basename((string)($file['name'] ?? 'machine')), PATHINFO_FILENAME);
    $safeBase = preg_replace('/[^a-zA-Z0-9_-]/', '-', $baseName);
    $safeBase = trim((string)preg_replace('/-+/', '-', (string)$safeBase), '-');
    if ($safeBase === '') {
        $safeBase = 'machine';
    }
    $fileName = substr($safeBase, 0, 60) . '-' . bin2hex(random_bytes(4)) . '.' . $ext;

    $targetDir = dirname(__DIR__) . '/uploads/' . $folder;
    if (!is_dir($targetDir) && !@mkdir($targetDir, 0755, true)) {
        md_json_response(500, ['detail' => 'Could not create upload directory on server.']);
    }
    $dest = $targetDir . '/' . $fileName;
    if (!@move_uploaded_file($tmp, $dest)) {
        md_json_response(500, ['detail' => 'Failed to save uploaded image on server.']);
    }
    @chmod($dest, 0644);
    md_json_response(200, [
        'url'      => '/uploads/' . $folder . '/' . $fileName,
        'filename' => $fileName,
    ]);
}

md_json_response(404, ['detail' => "Endpoint '/api/{$path}' not found."]);
