<?php

use Illuminate\Support\Facades\Mail;
use App\Models\User;
use App\Models\Service;
use App\Models\UserService;
use App\Mail\WelcomeMail;
use App\Mail\ServiceAppliedMail;
use App\Mail\ServicePurchasedMail;
use App\Mail\ServiceFinalizedMail;
use App\Mail\CustomNotificationMail;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Starting comprehensive email services test with REAL DATA...\n";

// Fetch real data
$user = User::where('email', 'admin@gmail.com')->first() ?? User::first();
$service = Service::first();
$userService = UserService::with(['user', 'service'])->where('status', '!=', 'in_cart')->first() ?? UserService::with(['user', 'service'])->first();

if (!$user || !$service || !$userService) {
    die("ERROR: Necessary models not found in database. Please seed the database first.\n");
}

echo "Testing for User: {$user->email}\n";
echo "Testing with Service: {$service->name}\n";
echo "Testing with UserService ID: {$userService->id}\n\n";

$tests = [
    'WelcomeMail' => new WelcomeMail($user),
    'ServiceAppliedMail' => new ServiceAppliedMail($userService),
    'ServicePurchasedMail' => new ServicePurchasedMail($user, $service, 5000, 'TXN_VERIFY_999'),
    'ServiceFinalizedMail' => new ServiceFinalizedMail($userService),
    'CustomNotificationMail' => new CustomNotificationMail($user, 'Manual Support Alert', 'This is a test of the manual notification system.')
];

foreach ($tests as $name => $mailable) {
    echo "Sending {$name}... ";
    try {
        Mail::to($user->email)->send($mailable);
        sleep(2); // Wait for rate limit
        echo "[PASS]\n";
    } catch (\Exception $e) {
        echo "[FAIL] -> " . $e->getMessage() . "\n";
        echo "Trace: " . substr($e->getTraceAsString(), 0, 500) . "...\n";
    }
}

echo "\nTest suite complete.\n";
