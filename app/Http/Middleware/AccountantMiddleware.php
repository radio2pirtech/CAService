<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AccountantMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'accountant') {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden. Accountant access required.',
            ], 403);
        }

        return $next($request);
    }
}
