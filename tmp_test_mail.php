<?php

use Illuminate\Support\Facades\Mail;
use App\Mail\CustomNotificationMail;
use App\Models\User;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = User::first() ?? (object)['name' => 'Test User', 'email' => 'test@example.com'];
$subject = 'Test Email from CA Files';
$messageContent = 'This is a test email to verify the new SMTP configuration.';

try {
    Mail::to($user->email)->send(new CustomNotificationMail($user, $subject, $messageContent));
    echo "SUCCESS: Test email sent to {$user->email}\n";
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
