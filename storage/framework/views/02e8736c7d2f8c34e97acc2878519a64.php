

<?php $__env->startSection('content'); ?>
    <h2>Welcome to CA Files, <?php echo e($user->name); ?>!</h2>
    <p>We are thrilled to have you join <strong>K P CHAUDHARY & CO.</strong> Your account has been successfully created.</p>
    <p>You can now log in to your dashboard to explore our services, track your applications, and manage your accountancy needs with ease.</p>
    
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary">
        <tbody>
            <tr>
                <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tbody>
                            <tr>
                                <td> <a href="<?php echo e(url('/login')); ?>" target="_blank">Access Your Dashboard</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>If you have any questions or need assistance, our support team is just an email away.</p>
    <p>Best Regards,<br>The CA Files Team</p>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', ['title' => 'Welcome to CA Files'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\wamp64\www\Accounts\resources\views/emails/welcome.blade.php ENDPATH**/ ?>