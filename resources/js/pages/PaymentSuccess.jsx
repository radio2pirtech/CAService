import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const PaymentSuccess = () => {
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const status = params.get('status') || 'success';
    const message = params.get('message') || 'Payment processed.';
    const paymentId = params.get('payment_id');

    const isSuccess = status === 'success';
    const isCancelled = status === 'cancelled';

    const statusConfig = {
        success: {
            title: 'Payment Successful',
            icon: 'fa-check-circle',
            color: 'text-green-600',
            bg: 'bg-green-50',
            border: 'border-green-200',
        },
        cancelled: {
            title: 'Payment Cancelled',
            icon: 'fa-ban',
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            border: 'border-amber-200',
        },
        error: {
            title: 'Payment Error',
            icon: 'fa-exclamation-triangle',
            color: 'text-red-600',
            bg: 'bg-red-50',
            border: 'border-red-200',
        },
    };

    const config = statusConfig[status] || statusConfig.success;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className={`max-w-xl w-full rounded-2xl shadow-sm border ${config.border} ${config.bg} p-8 text-center`}>
                <div className={`text-5xl ${config.color} mb-4`}>
                    <i className={`fas ${config.icon}`}></i>
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">{config.title}</h1>
                <p className="text-gray-600 mb-6">{decodeURIComponent(message)}</p>

                {paymentId && (
                    <p className="text-sm text-gray-500 mb-6">Payment ID: <span className="font-semibold">{paymentId}</span></p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {isSuccess && (
                        <Link
                            to="/apply-service"
                            className="px-6 py-3 bg-blue-900 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors"
                        >
                            Continue
                        </Link>
                    )}
                    {isCancelled && (
                        <Link
                            to="/cart"
                            className="px-6 py-3 bg-amber-500 text-white rounded-lg font-semibold hover:bg-amber-600 transition-colors"
                        >
                            Return to Cart
                        </Link>
                    )}
                    <Link
                        to="/"
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-white transition-colors"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;