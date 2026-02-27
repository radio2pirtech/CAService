

<?php $__env->startSection('content'); ?>
    <h2>Application Received: <?php echo e($userService->service->name); ?></h2>
    <p>Hello <?php echo e($userService->user->name); ?>,</p>
    <p>Thank you for applying for the <strong><?php echo e($userService->service->name); ?></strong>. We have received your application and it is now being processed.</p>
    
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
            <span class="label">Date Applied</span>
            <span class="value"><?php echo e($userService->created_at->format('d M, Y')); ?></span>
        </div>
        <div class="details-row">
            <span class="label">Status</span>
            <span class="value">Applied / Pending Review</span>
        </div>
    </div>

    <?php if($userService->form_data): ?>
        <h3>Form Details</h3>
        <div class="details-box">
            <?php $__currentLoopData = $userService->form_data; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $key => $value): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <?php if(!is_array($value)): ?>
                    <div class="details-row">
                        <span class="label"><?php echo e(ucwords(str_replace('_', ' ', $key))); ?></span>
                        <span class="value"><?php echo e($value); ?></span>
                    </div>
                <?php endif; ?>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </div>
    <?php endif; ?>
    
    <p>Our team will review the information and documents provided. You will receive an update once the review is complete.</p>
    
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary">
        <tbody>
            <tr>
                <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tbody>
                            <tr>
                                <td> <a href="<?php echo e(url('/dashboard/services')); ?>" target="_blank">Track Application Status</a> </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
    
    <p>If you need to make any changes or have further queries, please reach out to us.</p>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', ['title' => 'Service Application Received'], array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\wamp64\www\Accounts\resources\views/emails/service-applied.blade.php ENDPATH**/ ?>