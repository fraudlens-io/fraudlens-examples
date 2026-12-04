<?php
declare(strict_types=1);

$base = rtrim(getenv('FRAUDLENS_BASE_URL') ?: 'https://fraudlens.io', '/');
$key = getenv('FRAUDLENS_SECRET_KEY') ?: getenv('FROD_SECRET_KEY');
if (!$key || str_starts_with($key, 'fk_pk_')) {
    fwrite(STDERR, "Set FRAUDLENS_SECRET_KEY=fk_sk_…\n");
    exit(1);
}

$email = $argv[1] ?? 'user@example.com';
$session = $argv[2] ?? getenv('FRAUDLENS_SESSION_ID') ?: null;
$userId = $argv[3] ?? getenv('FRAUDLENS_USER_ID') ?: 'merchant-user-1';

$body = json_encode([
    'email' => $email,
    'session_id' => $session,
    'user_id' => $userId,
    'context' => ['flow' => 'signup'],
    'policy' => 'balanced',
], JSON_THROW_ON_ERROR);

$ch = curl_init($base . '/v1/assess');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Accept: application/json',
        'X-Api-Key: ' . $key,
        'Idempotency-Key: signup_' . $email . '_' . $userId,
    ],
    CURLOPT_POSTFIELDS => $body,
    CURLOPT_TIMEOUT => 30,
]);
$raw = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo $raw, "\n";
$data = json_decode((string) $raw, true) ?: [];
if ($status >= 400) {
    exit(1);
}
if (($data['action'] ?? '') === 'block') {
    exit(3);
}
if (($data['action'] ?? '') === 'challenge') {
    exit(2);
}
