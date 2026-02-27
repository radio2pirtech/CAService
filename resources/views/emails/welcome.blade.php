@extends('emails.layout', ['title' => 'Welcome to CA Files'])

@section('content')
    <h2>Welcome to CA Files, {{ $user->name }}!</h2>
    <p>We are thrilled to have you join <strong>K P CHAUDHARY & CO.</strong> Your account has been successfully created.</p>
    <p>You can now log in to your dashboard to explore our services, track your applications, and manage your accountancy needs with ease.</p>
    
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary">
        <tbody>
            <tr>
                <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tbody>
                            <tr>
                                <td> <a href="{{ url('/login') }}" target="_blank">Access Your Dashboard</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>If you have any questions or need assistance, our support team is just an email away.</p>
    <p>Best Regards,<br>The CA Files Team</p>
@endsection
