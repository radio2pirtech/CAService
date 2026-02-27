

<?php $__env->startSection('content'); ?>
    <h2>Payment Confirmed!</h2>
    <p>Hello <?php echo e($user->name); ?>,</p>
    <p>We are pleased to inform you that your payment for <strong><?php echo e($service->name); ?></strong> has been successfully processed.</p>
    
    <div class="details-box">
        <div class="details-row">
            <span class="label">Transaction ID</span>
            <span class="value"><?php echo e($transactionId); ?></span>
        </div>
        <div class="details-row">
            <span class="label">Service</span>
            <span class="value"><?php echo e($service->name); ?></span>
        </div>
        <div class="details-row">
            <span class="label">Amount Paid</span>
            <span class="value">₹<?php echo e(number_format($amount, 2)); ?></span>
        </div>
        <div class="details-row">
            <span class="label">Date</span>
            <span class="value"><?php echo e(date('d M, Y H:i')); ?></span>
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
                                <td> <a href="<?php echo e(url('/dashboard/services')); ?>" target="_blank">View My Services</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>Thank you for choosing CA Files.</p>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', ['title' => 'Payment Confirmation'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\wamp64\www\Accounts\resources\views/emails/service-purchased.blade.php ENDPATH**/ ?>