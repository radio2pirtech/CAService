<?php

namespace App\Http\Controllers;

use App\Http\Requests\EnquiryRequest;
use App\Http\Resources\EnquiryResource;
use App\Models\Enquiry;
use App\Traits\ApiResponse;

class EnquiryController extends Controller
{
    use ApiResponse;
    /**
     * Store a newly created enquiry in storage.
     */
    public function store(EnquiryRequest $request)
    {
        $enquiry = Enquiry::create($request->validated());

        return $this->successResponse(
            new EnquiryResource($enquiry),
            'Thank you for your enquiry. We will get back to you soon!',
            201
        );
    }
}
