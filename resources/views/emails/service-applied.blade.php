@extends('emails.layout', ['title' => 'Service Application Received'])

@section('content')
    <h2>Application Received: {{ $userService->service->name }}</h2>
    <p>Hello {{ $userService->user->name }},</p>
    <p>Thank you for applying for the <strong>{{ $userService->service->name }}</strong>. We have received your application and it is now being processed.</p>
    
    <div class="details-box">
        <div class="details-row">
            <span class="label">Reference ID</span>
            <span class="value">#{{ str_pad($userService->id, 6, '0', STR_PAD_LEFT) }}</span>
        </div>
        <div class="details-row">
            <span class="label">Service</span>
            <span class="value">{{ $userService->service->name }}</span>
        </div>
        <div class="details-row">
            <span class="label">Date Applied</span>
            <span class="value">{{ $userService->created_at->format('d M, Y') }}</span>
        </div>
        <div class="details-row">
            <span class="label">Status</span>
            <span class="value">Applied / Pending Review</span>
        </div>
    </div>

    @if($userService->form_data)
        <h3>Form Details</h3>
        <div class="details-box">
            @foreach($userService->form_data as $key => $value)
                @if(!is_array($value))
                    <div class="details-row">
                        <span class="label">{{ ucwords(str_replace('_', ' ', $key)) }}</span>
                        <span class="value">{{ $value }}</span>
                    </div>
                @endif
            @endforeach
        </div>
    @endif
    
    <p>Our team will review the information and documents provided. You will receive an update once the review is complete.</p>
    
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary">
        <tbody>
            <tr>
                <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tbody>
                            <tr>
                                <td> <a href="{{ url('/dashboard/services') }}" target="_blank">Track Application Status</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>If you need to make any changes or have further queries, please reach out to us.</p>
@endsection
