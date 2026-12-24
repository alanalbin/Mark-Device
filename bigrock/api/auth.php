<?php
/**
 * Stateless HMAC-SHA256 Bearer token auth for MARK DEVICE Admin (PHP 7.4+ / 8.x).
 */

function md_b64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function md_b64url_decode(string $data): string {
    $pad = strlen($data) % 4;
    if ($pad > 0) {
        $data .= str_repeat('=', 4 - $pad);
    }
    $decoded = base64_decode(strtr($data, '-_', '+/'), true);
    return $decoded === false ? '' : $decoded;
}

function md_signing_key(array $config): string {
    $secret = (string)($config['TOKEN_SECRET'] ?? '');
    if ($secret === '' || strpos($secret, 'CHANGE_TO_') === 0) {
        $secret = (string)($config['ADMIN_PASSWORD'] ?? 'markdevice-fallback-key');
    }
    return hash('sha256', 'md-admin-v1:' . $secret, true);
}

function md_verify_credentials(array $config, string $email, string $password): bool {
    $expectedEmail = strtolower(trim((string)($config['ADMIN_EMAIL'] ?? '')));
    $expectedPass  = (string)($config['ADMIN_PASSWORD'] ?? '');
    if ($expectedEmail === '' || $expectedPass === '') {
        return false;
    }

    $givenEmail = strtolower(trim($email));
    $emailOk = hash_equals($expectedEmail, $givenEmail);

    $expectedHash = hash('sha256', $expectedPass, true);
    $givenHash    = hash('sha256', $password, true);
    $passOk = hash_equals($expectedHash, $givenHash);

    return $emailOk && $passOk;
}

function md_create_token(array $config, string $email): array {
    $exp = time() + (60 * 60 * 24); // 24 hours
    $payload = [
        'sub'  => strtolower(trim($email)),
        'role' => 'admin',
        'exp'  => $exp,
    ];
    $body = md_b64url_encode(json_encode($payload, JSON_UNESCAPED_SLASHES));
    $sig  = md_b64url_encode(hash_hmac('sha256', $body, md_signing_key($config), true));
    return [
        'token'     => $body . '.' . $sig,
        'expiresAt' => $exp,
    ];
}

function md_get_authorization_header(): string {
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return trim((string)$_SERVER['HTTP_AUTHORIZATION']);
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return trim((string)$_SERVER['REDIRECT_HTTP_AUTHORIZATION']);
    }
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        foreach ($headers as $k => $v) {
            if (strtolower($k) === 'authorization') {
                return trim((string)$v);
            }
        }
    }
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower($k) === 'authorization') {
                return trim((string)$v);
            }
        }
    }
    return '';
}

function md_verify_token(array $config, string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$body, $sig] = $parts;
    $expectedSig = md_b64url_encode(hash_hmac('sha256', $body, md_signing_key($config), true));
    if (!hash_equals($expectedSig, $sig)) {
        return null;
    }
    $decoded = md_b64url_decode($body);
    $data = json_decode($decoded, true);
    if (!is_array($data)) {
        return null;
    }
    if (($data['role'] ?? '') !== 'admin') {
        return null;
    }
    if ((int)($data['exp'] ?? 0) < time()) {
        return null;
    }
    return $data;
}

function md_current_admin(array $config): ?array {
    $auth = md_get_authorization_header();
    if ($auth !== '' && stripos($auth, 'Bearer ') === 0) {
        $token = trim(substr($auth, 7));
        return md_verify_token($config, $token);
    }
    return null;
}

function md_require_admin(array $config): array {
    $user = md_current_admin($config);
    if ($user === null) {
        md_json_response(401, ['detail' => 'Unauthorized. Please sign in at /admin.']);
    }
    return $user;
}
