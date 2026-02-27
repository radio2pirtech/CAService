@extends('emails.layout', ['title' => $subject])

@section('content')
    <h2>Hello {{ $user->name }},</h2>
    <div style="margin-top: 20px;">
        {!! nl2br(e($messageContent)) !!}
    </div>
    
    <p style="margin-top: 30px;">Best Regards,<br>The CA Files Team</p>
@endsection
