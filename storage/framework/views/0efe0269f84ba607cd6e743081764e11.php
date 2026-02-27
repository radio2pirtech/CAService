<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title><?php echo e($title ?? 'Notification'); ?></title>
    <style>
        body {
            background-color: #f6f9fc;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            -webkit-font-smoothing: antialiased;
            font-size: 16px;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            color: #334155;
        }
        table {
            border-collapse: separate;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            width: 100%;
        }
        .container {
            display: block;
            margin: 0 auto !important;
            max-width: 600px;
            padding: 20px;
            width: 600px;
        }
        .content {
            box-sizing: border-box;
            display: block;
            margin: 0 auto;
            max-width: 600px;
            padding: 10px;
        }
        .main {
            background: #ffffff;
            border-radius: 20px;
            width: 100%;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
            overflow: hidden;
        }
        .header {
            background-color: #1e3a8a;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            font-size: 24px;
            font-weight: 800;
            margin: 0;
            letter-spacing: -0.025em;
            text-transform: uppercase;
        }
        .body-content {
            padding: 40px;
        }
        .footer {
            clear: both;
            margin-top: 20px;
            text-align: center;
            width: 100%;
        }
        .footer td, .footer p, .footer span, .footer a {
            color: #94a3b8;
            font-size: 12px;
            text-align: center;
        }
        h2 {
            color: #1e3a8a;
            font-size: 20px;
            font-weight: 700;
            margin: 0 0 20px;
        }
        p {
            margin: 0 0 20px;
        }
        .btn {
            box-sizing: border-box;
            width: 100%;
        }
        .btn table td {
            background-color: #1e3a8a;
            border-radius: 12px;
            text-align: center;
            transition: background-color 0.2s;
        }
        .btn a {
            background-color: #1e3a8a;
            border: solid 1px #1e3a8a;
            border-radius: 12px;
            box-sizing: border-box;
            color: #ffffff;
            cursor: pointer;
            display: inline-block;
            font-size: 14px;
            font-weight: 700;
            margin: 0;
            padding: 12px 25px;
            text-decoration: none;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .details-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
        }
        .details-row {
            border-bottom: 1px solid #f1f5f9;
            padding: 10px 0;
            display: flex;
            justify-content: space-between;
        }
        .details-row:last-child {
            border-bottom: 0;
        }
        .label {
            font-size: 10px;
            font-weight: 800;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .value {
            font-size: 14px;
            font-weight: 600;
            color: #1e293b;
        }
    </style>
</head>
<body>
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="body">
        <tr>
            <td>&nbsp;</td>
            <td class="container">
                <div class="content">
                    <table role="presentation" class="main">
                        <tr>
                            <td class="header">
                                <h1>CA FILES</h1>
                            </td>
                        </tr>
                        <tr>
                            <td class="body-content">
                                <?php echo $__env->yieldContent('content'); ?>
                            </td>
                        </tr>
                    </table>
                    <div class="footer">
                        <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                            <tr>
                                <td class="content-block">
                                    <p>&copy; 2026 K P CHAUDHARY & CO. | Chartered Accountants</p>
                                    <p>Near Civil Hospital, Station Road, Purnea, Bihar - 854301</p>
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>
            </td>
            <td>&nbsp;</td>
        </tr>
    </table>
</body>
</html>
<?php /**PATH D:\wamp64\www\Accounts\resources\views/emails/layout.blade.php ENDPATH**/ ?>