

<?php $__env->startSection('content'); ?>
    <h2>Hello <?php echo e($user->name); ?>,</h2>
    <div style="margin-top: 20px;">
        <?php echo nl2br(e($messageContent)); ?>

    </div>
    
    <p style="margin-top: 30px;">Best Regards,<br>The CA Files Team</p>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', ['title' => $subject], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\wamp64\www\Accounts\resources\views/emails/custom-notification.blade.php ENDPATH**/ ?>