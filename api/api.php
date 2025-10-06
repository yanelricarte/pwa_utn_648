<?php
header('Content-Type: application/json; charset=utf-8');
$store = __DIR__.'/notes.json';
if (!file_exists($store)) file_put_contents($store, json_encode([]));
$notes = json_decode(file_get_contents($store), true) ?: [];

switch ($_SERVER['REQUEST_METHOD']) {
  case 'GET':
    echo json_encode($notes, JSON_UNESCAPED_UNICODE);
    break;
  case 'POST':
    $in = json_decode(file_get_contents('php://input'), true);
    $title = trim($in['title'] ?? '');
    $content = trim($in['content'] ?? '');
    if ($title === '' || $content === '') { http_response_code(400); echo json_encode(['error'=>'Faltan campos']); break; }
    $new = ['id'=>uniqid('', true), 'title'=>$title, 'content'=>$content];
    $notes[] = $new;
    file_put_contents($store, json_encode($notes, JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));
    http_response_code(201);
    echo json_encode($new, JSON_UNESCAPED_UNICODE);
    break;
  default:
    http_response_code(405);
    echo json_encode(['error'=>'Método no permitido']);
}
