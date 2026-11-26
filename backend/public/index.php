<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';

final class ApiException extends RuntimeException
{
    public function __construct(string $message, public readonly int $status = 400)
    {
        parent::__construct($message);
    }
}

function respond(array $body, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function startSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
    $_SESSION['csrf_token'] ??= bin2hex(random_bytes(32));
}

function requireCsrf(): void
{
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($token) || !hash_equals((string) ($_SESSION['csrf_token'] ?? ''), $token)) {
        throw new ApiException('Your session expired. Refresh the page and try again.', 403);
    }
}

function requireUser(PDO $pdo): array
{
    $id = $_SESSION['user_id'] ?? null;
    if (!is_int($id) && !ctype_digit((string) $id)) {
        throw new ApiException('Please sign in to continue.', 401);
    }
    $query = $pdo->prepare('SELECT id, name, email FROM users WHERE id = ?');
    $query->execute([(int) $id]);
    $user = $query->fetch();
    if (!$user) {
        unset($_SESSION['user_id'], $_SESSION['user']);
        throw new ApiException('Please sign in to continue.', 401);
    }
    $user['id'] = (int) $user['id'];
    return $user;
}

function publicUser(array $user): array
{
    return ['id' => (int) $user['id'], 'name' => $user['name'], 'email' => $user['email']];
}

function photoDirectory(): string
{
    $directory = dirname(__DIR__) . '/storage';
    if (!is_dir($directory) && !mkdir($directory, 0750, true) && !is_dir($directory)) {
        throw new RuntimeException('Unable to create the photo storage directory.');
    }
    return $directory;
}

function formatPhoto(array $photo, string $fileName): array
{
    return [
        'id' => (int) $photo['id'],
        'title' => $photo['title'],
        'date' => date('F j, Y', strtotime($photo['created_at'])),
        'src' => '/media/' . rawurlencode($fileName),
        'favorite' => (bool) $photo['is_favorite'],
        'album_id' => $photo['album_id'] === null ? null : (int) $photo['album_id'],
        'category' => $photo['album_name'] ?? 'Your library',
    ];
}

startSession();
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    if (preg_match('#^/media/([a-f0-9]{32}\.(?:jpg|png|webp|gif))$#i', $path, $match)) {
        $pdo = database();
        $user = requireUser($pdo);
        $query = $pdo->prepare('SELECT mime_type FROM photos WHERE file_name = ? AND user_id = ?');
        $query->execute([$match[1], $user['id']]);
        $photo = $query->fetch();
        $file = photoDirectory() . DIRECTORY_SEPARATOR . $match[1];
        if (!$photo || !is_file($file)) {
            http_response_code(404);
            exit;
        }
        header('Content-Type: ' . $photo['mime_type']);
        header('Content-Length: ' . (string) filesize($file));
        header('Cache-Control: private, max-age=3600');
        readfile($file);
        exit;
    }

    if (!str_starts_with($path, '/api/')) {
        throw new ApiException('Endpoint not found.', 404);
    }

    if ($method === 'GET' && $path === '/api/me') {
        respond([
            'user' => isset($_SESSION['user']) && is_array($_SESSION['user']) ? publicUser($_SESSION['user']) : null,
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($method === 'POST' && in_array($path, ['/api/register', '/api/login', '/api/logout'], true)) {
        requireCsrf();
    }

    if ($method === 'POST' && $path === '/api/register') {
        $name = trim((string) ($_POST['name'] ?? ''));
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');
        if ($name === '' || mb_strlen($name) > 80) {
            throw new ApiException('Please enter a name of 1–80 characters.');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
            throw new ApiException('Please enter a valid email address.');
        }
        if (strlen($password) < 8 || strlen($password) > 200) {
            throw new ApiException('Your password must be between 8 and 200 characters.');
        }
        $pdo = database();
        try {
            $insert = $pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
            $insert->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                throw new ApiException('An account with that email already exists.', 409);
            }
            throw $error;
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $pdo->lastInsertId();
        $_SESSION['user'] = ['id' => $_SESSION['user_id'], 'name' => $name, 'email' => $email];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(['user' => publicUser($_SESSION['user']), 'csrfToken' => $_SESSION['csrf_token']], 201);
    }

    if ($method === 'POST' && $path === '/api/login') {
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');
        $pdo = database();
        $query = $pdo->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
        $query->execute([$email]);
        $user = $query->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            throw new ApiException('The email or password is incorrect.', 401);
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['user'] = publicUser($user);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(['user' => $_SESSION['user'], 'csrfToken' => $_SESSION['csrf_token']]);
    }

    if ($method === 'POST' && $path === '/api/logout') {
        $_SESSION = [];
        session_regenerate_id(true);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(['ok' => true]);
    }

    if ($method === 'GET' && $path === '/api/photos') {
        $pdo = database();
        $user = requireUser($pdo);
        $sql = 'SELECT p.id, p.title, p.file_name, p.created_at, p.is_favorite, p.album_id, a.name AS album_name
                FROM photos p LEFT JOIN albums a ON a.id = p.album_id WHERE p.user_id = ?';
        $params = [$user['id']];
        if (($_GET['filter'] ?? '') === 'favorites') {
            $sql .= ' AND p.is_favorite = 1';
        }
        if (isset($_GET['album_id']) && ctype_digit((string) $_GET['album_id'])) {
            $sql .= ' AND p.album_id = ?';
            $params[] = (int) $_GET['album_id'];
        }
        $sql .= ' ORDER BY p.created_at DESC, p.id DESC';
        $query = $pdo->prepare($sql);
        $query->execute($params);
        respond(['photos' => array_map(
            static fn(array $photo): array => formatPhoto($photo, $photo['file_name']),
            $query->fetchAll()
        )]);
    }

    if ($method === 'POST' && $path === '/api/photos') {
        requireCsrf();
        $pdo = database();
        $user = requireUser($pdo);
        $files = $_FILES['images'] ?? null;
        if (!$files || !isset($files['name']) || !is_array($files['name'])) {
            throw new ApiException('Choose one or more images to upload.');
        }
        $count = count($files['name']);
        if ($count < 1 || $count > 8) {
            throw new ApiException('Upload between 1 and 8 photos at a time.');
        }
        $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $validated = [];
        for ($i = 0; $i < $count; $i++) {
            $error = (int) ($files['error'][$i] ?? UPLOAD_ERR_NO_FILE);
            if ($error !== UPLOAD_ERR_OK) {
                throw new ApiException($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE
                    ? 'Each photo must be smaller than 10 MB.'
                    : 'One of the selected photos could not be uploaded.');
            }
            $tmp = (string) ($files['tmp_name'][$i] ?? '');
            $size = (int) ($files['size'][$i] ?? 0);
            if ($size < 1 || $size > 10 * 1024 * 1024 || !is_uploaded_file($tmp)) {
                throw new ApiException('Each photo must be a valid image smaller than 10 MB.');
            }
            $mime = $finfo->file($tmp);
            if (!isset($allowed[$mime]) || @getimagesize($tmp) === false) {
                throw new ApiException('Only valid JPEG, PNG, WebP, or GIF images are allowed.');
            }
            $validated[] = [
                'tmp' => $tmp,
                'mime' => $mime,
                'extension' => $allowed[$mime],
                'original_name' => basename((string) $files['name'][$i]),
            ];
        }
        $albumId = null;
        if (isset($_POST['album_id']) && $_POST['album_id'] !== '') {
            if (!ctype_digit((string) $_POST['album_id'])) {
                throw new ApiException('Invalid album.');
            }
            $albumId = (int) $_POST['album_id'];
            $check = $pdo->prepare('SELECT id FROM albums WHERE id = ? AND user_id = ?');
            $check->execute([$albumId, $user['id']]);
            if (!$check->fetch()) {
                throw new ApiException('Album not found.', 404);
            }
        }
        $directory = photoDirectory();
        $saved = [];
        try {
            $pdo->beginTransaction();
            $insert = $pdo->prepare('INSERT INTO photos (user_id, album_id, title, file_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?, ?)');
            foreach ($validated as $file) {
                $fileName = bin2hex(random_bytes(16)) . '.' . $file['extension'];
                $destination = $directory . DIRECTORY_SEPARATOR . $fileName;
                if (!move_uploaded_file($file['tmp'], $destination)) {
                    throw new RuntimeException('Unable to save an uploaded photo.');
                }
                $saved[] = $destination;
                $title = trim(pathinfo($file['original_name'], PATHINFO_FILENAME));
                $title = $title === '' ? 'Untitled photo' : mb_substr($title, 0, 180);
                $insert->execute([$user['id'], $albumId, $title, $fileName, $file['mime'], filesize($destination)]);
            }
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            foreach ($saved as $filePath) {
                if (is_file($filePath)) {
                    unlink($filePath);
                }
            }
            throw $error;
        }
        $photos = [];
        $query = $pdo->prepare('SELECT id, title, created_at, is_favorite, album_id FROM photos WHERE user_id = ? AND file_name = ?');
        foreach ($saved as $filePath) {
            $fileName = basename($filePath);
            $query->execute([$user['id'], $fileName]);
            $photo = $query->fetch();
            if ($photo) {
                $photos[] = formatPhoto($photo + ['album_name' => 'Your library'], $fileName);
            }
        }
        respond(['photos' => $photos], 201);
    }

    if (preg_match('#^/api/photos/([0-9]+)/favorite$#', $path, $match) && $method === 'PATCH') {
        requireCsrf();
        $pdo = database();
        $user = requireUser($pdo);
        $query = $pdo->prepare('SELECT is_favorite FROM photos WHERE id = ? AND user_id = ?');
        $query->execute([(int) $match[1], $user['id']]);
        $photo = $query->fetch();
        if (!$photo) {
            throw new ApiException('Photo not found.', 404);
        }
        $favorite = !(bool) $photo['is_favorite'];
        $update = $pdo->prepare('UPDATE photos SET is_favorite = ? WHERE id = ? AND user_id = ?');
        $update->execute([$favorite ? 1 : 0, (int) $match[1], $user['id']]);
        respond(['favorite' => $favorite]);
    }

    if (preg_match('#^/api/photos/([0-9]+)$#', $path, $match) && $method === 'DELETE') {
        requireCsrf();
        $pdo = database();
        $user = requireUser($pdo);
        $query = $pdo->prepare('SELECT file_name FROM photos WHERE id = ? AND user_id = ?');
        $query->execute([(int) $match[1], $user['id']]);
        $photo = $query->fetch();
        if (!$photo) {
            throw new ApiException('Photo not found.', 404);
        }
        $delete = $pdo->prepare('DELETE FROM photos WHERE id = ? AND user_id = ?');
        $delete->execute([(int) $match[1], $user['id']]);
        $filePath = photoDirectory() . DIRECTORY_SEPARATOR . $photo['file_name'];
        if (is_file($filePath) && !unlink($filePath)) {
            error_log('Stillframe could not delete photo file: ' . $photo['file_name']);
        }
        respond(['ok' => true]);
    }

    if ($method === 'GET' && $path === '/api/albums') {
        $pdo = database();
        $user = requireUser($pdo);
        $query = $pdo->prepare(
            'SELECT a.id, a.name, a.description, a.color, COUNT(p.id) AS photo_count
             FROM albums a LEFT JOIN photos p ON p.album_id = a.id
             WHERE a.user_id = ? GROUP BY a.id ORDER BY a.created_at DESC'
        );
        $query->execute([$user['id']]);
        $albums = array_map(static fn(array $album): array => [
            'id' => (int) $album['id'],
            'name' => $album['name'],
            'description' => $album['description'],
            'color' => $album['color'],
            'photo_count' => (int) $album['photo_count'],
        ], $query->fetchAll());
        respond(['albums' => $albums]);
    }

    if ($method === 'POST' && $path === '/api/albums') {
        requireCsrf();
        $pdo = database();
        $user = requireUser($pdo);
        $name = trim((string) ($_POST['name'] ?? ''));
        $description = trim((string) ($_POST['description'] ?? ''));
        if ($name === '' || mb_strlen($name) > 80) {
            throw new ApiException('Please enter an album name of 1–80 characters.');
        }
        if (mb_strlen($description) > 240) {
            throw new ApiException('The album note must be 240 characters or fewer.');
        }
        $colors = ['#d9aa8f', '#91a38b', '#a6a0bf', '#d2bc76', '#8eafbd', '#cf8c83'];
        $count = $pdo->prepare('SELECT COUNT(*) FROM albums WHERE user_id = ?');
        $count->execute([$user['id']]);
        $color = $colors[(int) $count->fetchColumn() % count($colors)];
        $insert = $pdo->prepare('INSERT INTO albums (user_id, name, description, color) VALUES (?, ?, ?, ?)');
        $insert->execute([$user['id'], $name, $description, $color]);
        respond(['album' => [
            'id' => (int) $pdo->lastInsertId(),
            'name' => $name,
            'description' => $description,
            'color' => $color,
            'photo_count' => 0,
        ]], 201);
    }

    if (preg_match('#^/api/albums/([0-9]+)$#', $path, $match) && $method === 'DELETE') {
        requireCsrf();
        $pdo = database();
        $user = requireUser($pdo);
        $delete = $pdo->prepare('DELETE FROM albums WHERE id = ? AND user_id = ?');
        $delete->execute([(int) $match[1], $user['id']]);
        if ($delete->rowCount() === 0) {
            throw new ApiException('Album not found.', 404);
        }
        respond(['ok' => true]);
    }

    throw new ApiException('Endpoint not found.', 404);
} catch (ApiException $error) {
    respond(['error' => $error->getMessage()], $error->status);
} catch (Throwable $error) {
    error_log(sprintf('Stillframe API error: %s in %s:%d', $error->getMessage(), $error->getFile(), $error->getLine()));
    respond([
        'error' => 'The API could not complete this request. Check that MySQL is running, the stillframe schema has been imported, and the DB_* settings are correct.',
    ], 500);
}
