@extends('emails.layout', ['title' => 'Service Finalized!'])

@section('content')
    <h2>Great News! Your Service is Finalized.</h2>
    <p>Hello {{ $userService->user->name }},</p>
    <p>We are happy to inform you that your request for <strong>{{ $userService->service->name }}</strong> has been successfully completed and approved by our team.</p>
    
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
            <span class="label">Status</span>
            <span class="value" style="color: #059669;">FINALIZED / APPROVED</span>
        </div>
    </div>
    
    <p>Your certificate or finalized report is now available for download in your dashboard.</p>
    
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary">
        <tbody>
            <tr>
                <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tbody>
                            <tr>
                                <td> <a href="{{ url('/dashboard/certificates') }}" target="_blank">Download Certificate</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>Thank you for trusting us with your business needs.</p>
@endsection
