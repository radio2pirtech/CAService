@extends('emails.layout', ['title' => 'Payment Confirmation'])

@section('content')
    <h2>Payment Confirmed!</h2>
    <p>Hello {{ $user->name }},</p>
    <p>We are pleased to inform you that your payment for <strong>{{ $service->name }}</strong> has been successfully processed.</p>
    
    <div class="details-box">
        <div class="details-row">
            <span class="label">Transaction ID</span>
            <span class="value">{{ $transactionId }}</span>
        </div>
        <div class="details-row">
            <span class="label">Service</span>
            <span class="value">{{ $service->name }}</span>
        </div>
        <div class="details-row">
            <span class="label">Amount Paid</span>
            <span class="value">₹{{ number_format($amount, 2) }}</span>
        </div>
        <div class="details-row">
            <span class="label">Date</span>
            <span class="value">{{ date('d M, Y H:i') }}</span>
        </div>
    </div>
    
    <p>You can now proceed with further steps of your service application in your dashboard.</p>
    
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary">
        <tbody>
            <tr>
                <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tbody>
                            <tr>
                                <td> <a href="{{ url('/dashboard/services') }}" target="_blank">View My Services</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>Thank you for choosing CA Files.</p>
@endsection
