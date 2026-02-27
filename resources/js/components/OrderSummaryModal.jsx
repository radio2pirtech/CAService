import React from 'react';

const OrderSummaryModal = ({ 
    isOpen, 
    onClose, 
    service, 
    onConfirm, 
    loading 
}) => {
    if (!isOpen || !service) return null;

    // service is a UserService record which has nested service details
    // service.service contains the actual Service details (name, price, category)
    // service.id is the user_service_id for payment
    const serviceDetails = service.service || service;
    const basePrice = Number(serviceDetails.price ?? service.amount ?? 0);
    const gstAmount = basePrice * 0.18;
    const grandTotal = basePrice + gstAmount;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            ></div>
            
            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-fade-in">
                {/* Header */}
                <div className="bg-blue-900 text-white p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Order Summary</h2>
                        <button 
                            onClick={onClose}
                            className="text-white/80 hover:text-white transition-colors"
                        >
                            <i className="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    <p className="text-blue-200 text-sm mt-1">Review your order before payment</p>
                </div>

                {/* Service Details */}
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <i className="fas fa-cog text-2xl text-blue-600"></i>
                        </div>
                        <div className="flex-1">
                            <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full mb-1">
                                {serviceDetails.category?.name || 'Service'}
                            </span>
                            <h3 className="font-bold text-gray-800 text-lg">
                                {serviceDetails.name}
                            </h3>
                            {serviceDetails.short_description && (
                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                    {serviceDetails.short_description}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Price Breakdown */}
                <div className="p-6 border-b border-gray-100">
                    <h4 className="font-semibold text-gray-800 mb-4">Price Breakdown</h4>
                    
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Base Price</span>
                            <span className="font-semibold text-gray-800">₹{basePrice.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600 flex items-center gap-1">
                                GST
                                <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">18%</span>
                            </span>
                            <span className="font-semibold text-gray-800">₹{gstAmount.toFixed(2)}</span>
                        </div>

                        {/* Govt Charges Note */}
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
                            <div className="flex items-start gap-2">
                                <i className="fas fa-info-circle text-amber-500 mt-0.5"></i>
                                <div>
                                    <p className="text-sm text-amber-700 font-medium">Government Charges</p>
                                    <p className="text-xs text-amber-600 mt-0.5">
                                        Government charges are extra and will be applicable as per actuals
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-dashed border-gray-200 my-4"></div>

                    {/* Grand Total */}
                    <div className="flex justify-between items-center">
                        <div>
                            <span className="text-gray-800 font-semibold text-lg">Grand Total</span>
                            <p className="text-xs text-gray-500">(Incl. GST)</p>
                        </div>
                        <span className="text-2xl font-bold text-blue-900">₹{grandTotal.toFixed(2)}</span>
                    </div>
                </div>

                {/* Payment Info */}
                <div className="p-6 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <i className="fas fa-credit-card text-blue-600 text-lg"></i>
                        </div>
                        <div>
                            <p className="font-medium text-gray-800">Secure Razorpay Checkout</p>
                            <p className="text-xs text-gray-500">Your payment is protected</p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="p-6">
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="w-full bg-amber-500 text-white font-bold py-4 rounded-xl hover:bg-amber-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i>
                                <span>Processing...</span>
                            </>
                        ) : (
                            <>
                                <i className="fas fa-lock text-sm"></i>
                                <span>Pay Now - ₹{grandTotal.toFixed(2)}</span>
                            </>
                        )}
                    </button>
                    
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="w-full mt-3 py-3 text-gray-600 hover:text-gray-800 transition-colors font-medium disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderSummaryModal;