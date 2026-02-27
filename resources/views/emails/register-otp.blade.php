<!DOCTYPE html>
<html>
<head>
    <title>Verification Code</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; rounded: 10px;">
        <h2 style="color: #1e3a8a; text-align: center;">Verify Your Email</h2>
        <p>Hello,</p>
        <p>Thank you for registering with <strong>K P CHAUDHARY & CO.</strong> Please use the following 6-digit verification code to complete your registration:</p>
        
        <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e3a8a; background: #f3f4f6; padding: 10px 20px; border-radius: 5px;">
                {{ $otp }}
            </span>
        </div>
        
        <p>This code will expire in 10 minutes. If you did not request this code, please ignore this email.</p>
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #666; text-align: center;">
            &copy; 2026 K P CHAUDHARY & CO. | Chartered Accountants
        </p>
    </div>
</body>
</html>
