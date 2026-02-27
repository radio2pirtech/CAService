

<?php $__env->startSection('content'); ?>
    <h2>Great News! Your Service is Finalized.</h2>
    <p>Hello <?php echo e($userService->user->name); ?>,</p>
    <p>We are happy to inform you that your request for <strong><?php echo e($userService->service->name); ?></strong> has been successfully completed and approved by our team.</p>
    
    <div class="details-box">
        <div class="details-row">
            <span class="label">Reference ID</span>
            <span class="value">#<?php echo e(str_pad($userService->id, 6, '0', STR_PAD_LEFT)); ?></span>
        </div>
        <div class="details-row">
            <span class="label">Service</span>
            <span class="value"><?php echo e($userService->service->name); ?></span>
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
                                <td> <a href="<?php echo e(url('/dashboard/certificates')); ?>" target="_blank">Download Certificate</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>Thank you for trusting us with your business needs.</p>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', ['title' => 'Service Finalized!'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\wamp64\www\Accounts\resources\views/emails/service-finalized.blade.php ENDPATH**/ ?>