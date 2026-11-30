<?php
/**
 * PortfolioDIY Export — contact.php
 * Hardened mail handler. Configure RECIPIENT_EMAIL before deploying.
 *
 * Setup notes:
 *  1. Replace YOUR_EMAIL_HERE with your actual email address.
 *  2. Upload this file to the same folder as your index.html.
 *  3. Most cPanel/shared hosts support PHP mail() out of the box.
 *     For better deliverability, configure SMTP (see README.md).
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

define('RECIPIENT_EMAIL', 'YOUR_EMAIL_HERE');
define('RATE_LIMIT_FILE', sys_get_temp_dir() . '/beacon_ratelimit_' . md5(__FILE__));
define('MAX_REQUESTS_PER_HOUR', 10);

/* ── CORS (allow same origin only) ── */
/* HTTP_HOST may carry a port while parse_url(..., PHP_URL_HOST) never does —
   compare hosts only, or non-standard-port deployments always 403. */
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host   = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
if ($origin && parse_url($origin, PHP_URL_HOST) !== $host) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'message' => 'Forbidden']);
    exit;
}

/* ── Method gate ── */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
    exit;
}

/* ── Rate limiting (file-based, per-IP) ── */
$ip   = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
$file = RATE_LIMIT_FILE . '_' . $ip;
$now  = time();
$hits = [];

if (file_exists($file)) {
    $hits = array_filter(
        explode(',', file_get_contents($file)),
        fn($t) => (int)$t > $now - 3600
    );
}

if (count($hits) >= MAX_REQUESTS_PER_HOUR) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'message' => 'Too many requests. Please try again later.']);
    exit;
}

$hits[] = $now;
file_put_contents($file, implode(',', $hits), LOCK_EX);

/* ── Honeypot check ── */
if (!empty($_POST['_hp'])) {
    /* Silently succeed — bot thinks it worked */
    echo json_encode(['ok' => true]);
    exit;
}

/* ── Input validation & sanitisation ── */
function sanitize(string $input, int $maxLen = 2000): string {
    return substr(trim(strip_tags($input)), 0, $maxLen);
}

$name    = sanitize($_POST['name']    ?? '');
$email   = sanitize($_POST['email']   ?? '', 320);
$message = sanitize($_POST['message'] ?? '');

$errors = [];
if (empty($name))                           $errors[] = 'Name is required.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'A valid email is required.';
if (strlen($message) < 10)                 $errors[] = 'Message is too short.';

if ($errors) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'message' => implode(' ', $errors)]);
    exit;
}

/* ── Prevent header injection ── */
foreach ([$name, $email] as $field) {
    if (preg_match('/[\r\n\0]/', $field)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Invalid input.']);
        exit;
    }
}

/* ── Build and send email ── */
$subject = 'Portfolio contact from ' . $name;
$body    = "Name: {$name}\nEmail: {$email}\n\n{$message}";
$headers = implode("\r\n", [
    'From: noreply@' . ($host ?: 'example.com'),
    'Reply-To: ' . $email,
    'X-Mailer: PortfolioDIY',
    'Content-Type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
]);

$sent = mail(RECIPIENT_EMAIL, $subject, $body, $headers);

if ($sent) {
    echo json_encode(['ok' => true]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Failed to send. Please email me directly.']);
}
