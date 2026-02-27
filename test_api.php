<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$request = Illuminate\Http\Request::create('/api/services', 'GET');
$response = $kernel->handle($request);

$data = json_decode($response->getContent(), true);

echo "First service from API:\n";
echo json_encode($data['data'][0]['services'][0] ?? [], JSON_PRETTY_PRINT);
