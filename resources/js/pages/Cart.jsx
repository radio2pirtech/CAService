import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createRazorpayOrder, fetchCart, removeFromCart, verifyRazorpayPayment } from '../redux/serviceSlice';

const Cart = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { cart, cartLoading, paymentLoading, paymentError } = useSelector((state) => state.services);
    const [removingId, setRemovingId] = useState(null);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        dispatch(fetchCart());
    }, [dispatch, user, navigate]);

    const handleRemoveFromCart = (id) => {
        setRemovingId(id);
        dispatch(removeFromCart(id))
            .unwrap()
            .finally(() => setRemovingId(null));
    };

    const handleProceedToCheckout = async () => {
        if (cart.length === 0) return;
        try {
            const cartItemIds = cart.map(item => item.id);
            const response = await dispatch(createRazorpayOrder(cartItemIds)).unwrap();
            const data = response?.data || response;
            if (!data?.razorpay_order_id || !data?.payment_id || !data?.key_id) {
                alert('Unable to start Razorpay checkout. Please try again.');
                return;
            }

            if (!window.Razorpay) {
                alert('Razorpay SDK not loaded. Please refresh the page.');
                return;
            }

            const options = {
                key: data.key_id,
                amount: Math.round(Number(data.amount ?? totalAmount) * 100),
                currency: data.currency || 'INR',
                name: 'K P Chaudhary & Co.',
                description: 'Service Payment',
                order_id: data.razorpay_order_id,
                handler: async (razorpayResponse) => {
                    try {
                        await dispatch(verifyRazorpayPayment({
                            payment_id: data.payment_id,
                            razorpay_order_id: razorpayResponse.razorpay_order_id,
                            razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                            razorpay_signature: razorpayResponse.razorpay_signature,
                        })).unwrap();
                        setPaymentSuccess(true);
                        dispatch(fetchCart());
                        navigate('/apply-service');
                    } catch (err) {
                        console.error(err);
                        alert('Payment verification failed. Please try again.');
                    }
                },
                modal: {
                    ondismiss: () => {
                        // User closed Razorpay popup
                    },
                },
                theme: {
                    color: '#1e3a8a',
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            console.error(err);
            alert('Unable to initiate payment.');
        }
    };

    // Calculate totals
    const safeCart = Array.isArray(cart) ? cart.filter((item) => item && item.service) : [];
    const totalItems = safeCart.length;
    const subtotal = safeCart.reduce((sum, item) => sum + Number(item.service?.price ?? 0), 0);
    const gstAmount = subtotal * 0.18;
    const totalAmount = subtotal + gstAmount;

    if (cartLoading && cart.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your cart...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-blue-900 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">Your Cart</h1>
                    <p className="text-blue-200">Review and proceed with your service applications</p>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-3">
                    <p className="text-sm text-gray-500">
                        <Link to="/" className="hover:text-amber-500">Home</Link> / 
                        <span className="text-gray-800"> Cart</span>
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                {safeCart.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <i className="fas fa-shopping-cart text-4xl text-gray-400"></i>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
                        <p className="text-gray-600 mb-6">Browse our services and add items to your cart.</p>
                        <Link 
                            to="/services" 
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors font-semibold"
                        >
                            <i className="fas fa-search"></i>
                            Browse Services
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Cart Items */}
                        <div className="lg:w-2/3">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-6 border-b border-gray-100">
                                    <h2 className="text-xl font-bold text-gray-800">
                                        Cart Items ({totalItems})
                                    </h2>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {safeCart.map((item) => (
                                        <div key={item.id} className="p-6 hover:bg-gray-50 transition-colors">
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                {/* Service Icon/Placeholder */}
                                                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                                    <i className="fas fa-cog text-2xl text-blue-600"></i>
                                                </div>
                                                
                                                {/* Service Details */}
                                                <div className="flex-1">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full mb-2">
                                                                {item.service?.category?.name || 'Service'}
                                                            </span>
                                                            <h3 className="font-bold text-gray-800 text-lg">
                                                                {item.service?.name}
                                                            </h3>
                                                            {item.service?.description && (
                                                                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                                    {item.service.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <button
                                                            onClick={() => handleRemoveFromCart(item.id)}
                                                            disabled={removingId === item.id}
                                                            className="text-red-400 hover:text-red-600 transition-colors p-2"
                                                            title="Remove from cart"
                                                        >
                                                            {removingId === item.id ? (
                                                                <i className="fas fa-spinner fa-spin"></i>
                                                            ) : (
                                                                <i className="fas fa-trash-alt"></i>
                                                            )}
                                                        </button>
                                                    </div>

                                                    {/* Required Documents Preview */}
                                                    {item.service?.documents && item.service.documents.length > 0 && (
                                                        <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
                                                            <p className="text-xs font-semibold text-amber-700 mb-2">
                                                                <i className="fas fa-info-circle mr-1"></i>
                                                                Required Documents ({item.service.documents.length})
                                                            </p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {item.service.documents.slice(0, 3).map((doc, idx) => (
                                                                    <span 
                                                                        key={idx}
                                                                        className="text-xs px-2 py-1 bg-white rounded border border-amber-200 text-gray-600"
                                                                    >
                                                                        {doc.document_name}
                                                                        {doc.is_required && <span className="text-red-500 ml-1">*</span>}
                                                                    </span>
                                                                ))}
                                                                {item.service.documents.length > 3 && (
                                                                    <span className="text-xs px-2 py-1 text-amber-600">
                                                                        +{item.service.documents.length - 3} more
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Continue Shopping */}
                            <div className="mt-6">
                                <Link 
                                    to="/services" 
                                    className="inline-flex items-center gap-2 text-blue-900 hover:text-amber-500 transition-colors font-medium"
                                >
                                    <i className="fas fa-arrow-left"></i>
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:w-1/3">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
                                <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
                                
                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Total Services</span>
                                        <span className="font-semibold">{totalItems}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>GST (18%)</span>
                                        <span className="font-semibold">₹{gstAmount.toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 pt-4 mb-6">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-800 font-semibold">Total Amount</span>
                                        <span className="text-2xl font-bold text-blue-900">₹{totalAmount.toFixed(2)}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Secure Razorpay checkout
                                    </p>
                                </div>

                                {paymentError && (
                                    <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">
                                        {paymentError}
                                    </div>
                                )}

                                {paymentSuccess && (
                                    <div className="mb-4 p-3 rounded-lg bg-green-100 text-green-700 text-sm">
                                        Payment successful! You can now proceed.
                                    </div>
                                )}

                                <button
                                    onClick={handleProceedToCheckout}
                                    disabled={safeCart.length === 0 || cartLoading || paymentLoading}
                                    className="w-full bg-amber-500 text-white font-bold py-4 rounded-xl hover:bg-amber-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {cartLoading || paymentLoading ? (
                                        <i className="fas fa-spinner fa-spin"></i>
                                    ) : (
                                        <>
                                            <span>Pay with Razorpay</span>
                                            <i className="fas fa-arrow-right"></i>
                                        </>
                                    )}
                                </button>

                                <div className="mt-6 space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <i className="fas fa-credit-card text-blue-600"></i>
                                        <span>Pay securely with Razorpay</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <i className="fas fa-check-circle text-blue-500"></i>
                                        <span>Expert assistance</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <i className="fas fa-clock text-amber-500"></i>
                                        <span>Timely processing</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
