import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createRazorpaySingleOrder, deleteMyService, fetchMyOrders, fetchMyServices, verifyRazorpayPayment } from '../../redux/serviceSlice';
import UserDashboardLayout from '../../components/UserDashboardLayout';
import OrderSummaryModal from '../../components/OrderSummaryModal';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { getStatusColor, getStatusIcon, getStatusLabel, getProgressPercentage } from '../../utils/statusHelpers';

const DashboardServices = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { myServices, myOrders, ordersLoading, ordersError, loading, error, paymentLoading } = useSelector((state) => state.services);
    const [selectedService, setSelectedService] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [deletingId, setDeletingId] = useState(null);
    const hasFetched = useRef(false);

    // Order Summary Modal State
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [orderService, setOrderService] = useState(null);

    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    const handleDelete = (e, id) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to remove this service?')) {
            setDeletingId(id);
            dispatch(deleteMyService(id))
                .unwrap()
                .then(() => {
                    setDeletingId(null);
                    if (selectedService?.id === id) {
                        setSelectedService(null);
                    }
                })
                .catch(() => setDeletingId(null));
        }
    };

    useEffect(() => {
        if (!user || !token) {
            navigate('/login');
            return;
        }
        // Prevent multiple fetches - use ref to track if we've already fetched
        if (!hasFetched.current) {
            hasFetched.current = true;
            dispatch(fetchMyServices());
            dispatch(fetchMyOrders());
        }
    }, [dispatch, navigate, user, token]);

    // Open Order Summary Modal - accepts UserService record (contains service details)
    const openOrderModal = (userServiceRecord) => {
        // userServiceRecord is the UserService which has nested service details
        // For payment, we need the userServiceRecord.id (user_service_id)
        // For display, we need userServiceRecord.service (service details)
        setOrderService(userServiceRecord);
        setShowOrderModal(true);
    };

    // Close Order Summary Modal
    const closeOrderModal = () => {
        setShowOrderModal(false);
        setOrderService(null);
    };

    // Handle Payment from Modal
    const handlePaymentConfirm = async () => {
        if (!orderService?.id) return;

        try {
            const response = await dispatch(createRazorpaySingleOrder(orderService.id)).unwrap();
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
                amount: Math.round(Number(data.amount ?? 0) * 100),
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
                        closeOrderModal();
                        dispatch(fetchMyServices());
                        dispatch(fetchMyOrders());
                    } catch (err) {
                        console.error(err);
                        alert('Payment verification failed. Please try again.');
                    }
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

    const filteredServices = myServices.filter(service => {
        if (statusFilter === 'all') return true;
        return service.status === statusFilter;
    });

    const stats = {
        total: myServices.length,
        applied: myServices.filter(s => s.status === 'applied').length,
        inProgress: myServices.filter(s => s.status === 'in_progress').length,
        completed: myServices.filter(s => s.status === 'completed').length
    };


    // Group services by service_id to show history
    const groupServicesByType = () => {
        const grouped = {};
        myServices.forEach(service => {
            const serviceId = service.service_id;
            if (!grouped[serviceId]) {
                grouped[serviceId] = {
                    service: service.service,
                    applications: []
                };
            }
            grouped[serviceId].applications.push(service);
        });
        // Sort each group by date (newest first)
        Object.keys(grouped).forEach(key => {
            grouped[key].applications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        });
        return grouped;
    };

    // Get time difference for highlighting
    const getTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMs = now - date;
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
        const diffInMonths = Math.floor(diffInDays / 30);
        const diffInYears = Math.floor(diffInDays / 365);

        if (diffInYears > 0) return { text: `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`, color: 'bg-purple-100 text-purple-700' };
        if (diffInMonths > 0) return { text: `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`, color: 'bg-blue-100 text-blue-700' };
        if (diffInDays > 7) return { text: `${Math.floor(diffInDays / 7)} week${Math.floor(diffInDays / 7) > 1 ? 's' : ''} ago`, color: 'bg-green-100 text-green-700' };
        if (diffInDays > 0) return { text: `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`, color: 'bg-amber-100 text-amber-700' };
        return { text: 'Today', color: 'bg-red-100 text-red-700' };
    };

    const groupedServices = groupServicesByType();

    if (loading) {
        return (
            <UserDashboardLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading your services...</p>
                    </div>
                </div>
            </UserDashboardLayout>
        );
    }

    if (error) {
        return (
            <UserDashboardLayout>
                <div className="text-center max-w-md px-4">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <i className="fas fa-exclamation-triangle text-3xl text-red-500"></i>
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Unable to load services</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button onClick={() => { hasFetched.current = false; dispatch(fetchMyServices()); }} className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 font-semibold">
                        <i className="fas fa-redo"></i> Try Again
                    </button>
                </div>
            </UserDashboardLayout>
        );
    }

    return (
        <UserDashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">My Services</h1>
                        <p className="text-xs text-gray-500">Monitor your active services, orders, and payment history.</p>
                    </div>
                    <Link
                        to="/services"
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-bold hover:bg-blue-800 transition-all shadow-sm"
                    >
                        <i className="fas fa-plus"></i> New Application
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                <i className="fas fa-shopping-bag text-lg"></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Orders</p>
                                <p className="text-xl font-bold text-gray-900">{myOrders.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                <i className="fas fa-clipboard-check text-lg"></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Services</p>
                                <p className="text-xl font-bold text-gray-900">{stats.total}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                                <i className="fas fa-clock text-lg"></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">In Progress</p>
                                <p className="text-xl font-bold text-gray-900">{stats.inProgress}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gray-50 text-gray-600 rounded-xl flex items-center justify-center">
                                <i className="fas fa-check-double text-lg"></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Completed</p>
                                <p className="text-xl font-bold text-gray-900">{stats.completed}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    {/* Main Content Areas */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[500px]">
                            {/* Tabs */}
                            <div className="flex border-b border-gray-100 px-4">
                                <button
                                    onClick={() => setStatusFilter('all')}
                                    className={`px-6 py-4 text-sm font-bold transition-all relative ${statusFilter === 'all' ? 'text-blue-900' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    All Services
                                    {statusFilter === 'all' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-900 rounded-t-full"></div>}
                                </button>
                                <button
                                    onClick={() => setStatusFilter('in_progress')}
                                    className={`px-6 py-4 text-sm font-bold transition-all relative ${statusFilter === 'in_progress' ? 'text-blue-900' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    Active
                                    {statusFilter === 'in_progress' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-900 rounded-t-full"></div>}
                                </button>
                                <button
                                    onClick={() => setStatusFilter('completed')}
                                    className={`px-6 py-4 text-sm font-bold transition-all relative ${statusFilter === 'completed' ? 'text-blue-900' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    History
                                    {statusFilter === 'completed' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-900 rounded-t-full"></div>}
                                </button>
                            </div>

                            <div className="p-0">
                                {filteredServices.length === 0 ? (
                                    <div className="p-20 text-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                            <i className="fas fa-folder-open text-gray-200 text-xl"></i>
                                        </div>
                                        <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">No matching services found</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-50">
                                        {filteredServices.map((service) => (
                                            <div
                                                key={service.id}
                                                onClick={() => setSelectedService(service)}
                                                className={`p-6 hover:bg-gray-50 transition-all cursor-pointer group flex items-center justify-between ${selectedService?.id === service.id ? 'bg-blue-50/50' : ''}`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${getStatusColor(service.status)}`}>
                                                        <i className={`fas ${getStatusIcon(service.status)} text-lg`}></i>
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-900 text-sm">{service.service?.name}</h4>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{formatDate(service.created_at)}</span>
                                                            <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                                                            <span className="text-[10px] text-gray-400 font-mono tracking-tighter">ID: #{service.id}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border ${getStatusColor(service.status)}`}>
                                                        {getStatusLabel(service.status)}
                                                    </span>
                                                    <div className="w-8 h-8 bg-white border border-gray-100 text-gray-300 rounded-lg flex items-center justify-center group-hover:bg-blue-900 group-hover:text-white transition-all shadow-sm">
                                                        <i className="fas fa-chevron-right text-[10px]"></i>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Area */}
                    <div className="space-y-6">
                        {/* Service Detail Selection */}
                        {selectedService ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6 animate-fadeIn">
                                <div className="flex items-center justify-between pb-4 border-b border-gray-50">
                                    <h3 className="font-bold text-gray-900">Application Insight</h3>
                                    <button onClick={() => setSelectedService(null)} className="text-gray-400 hover:text-gray-900 transition-colors">
                                        <i className="fas fa-times"></i>
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 bg-gray-50 rounded-xl">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status Overview</p>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-bold text-gray-800">{getStatusLabel(selectedService.status)}</span>
                                            <span className="text-xs font-bold text-blue-900">{getProgressPercentage(selectedService.status)}%</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-900 rounded-full transition-all duration-500"
                                                style={{ width: `${getProgressPercentage(selectedService.status)}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    {selectedService.status === 'applied' && (
                                        <div className="space-y-4">
                                            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center justify-between">
                                                <div>
                                                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest leading-none mb-1">Service Fee</p>
                                                    <p className="text-xl font-bold text-indigo-900 tracking-tight">₹{Number(selectedService.service?.price || 0).toLocaleString('en-IN')}</p>
                                                </div>
                                                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                                                    <i className="fas fa-tag"></i>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => openOrderModal(selectedService)}
                                                className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-900 text-white rounded-xl text-sm font-bold hover:bg-blue-800 transition-all shadow-md active:scale-[0.98]"
                                            >
                                                <i className="fas fa-shopping-cart text-xs"></i> Buy Now
                                            </button>
                                        </div>
                                    )}

                                    <div className="space-y-3 pt-4 border-t border-gray-50">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Application Details</p>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-gray-400">Date Applied</span>
                                                <span className="text-gray-800 font-bold">{formatDate(selectedService.created_at)}</span>
                                            </div>
                                            <div className="flex justify-between text-xs">
                                                <span className="text-gray-400">Tracking ID</span>
                                                <span className="text-gray-800 font-mono font-bold">#{selectedService.id}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedService.documents && Object.keys(selectedService.documents).length > 0 && (
                                        <div className="pt-4 space-y-3">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Submitted Assets</p>
                                            <div className="space-y-2">
                                                {Object.entries(selectedService.documents).map(([key, path], idx) => (
                                                    <a
                                                        key={idx}
                                                        href={`/storage/${path}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-sm transition-all group"
                                                    >
                                                        <span className="text-[10px] font-bold text-gray-600 uppercase">Document {idx + 1}</span>
                                                        <i className="fas fa-external-link-alt text-[10px] text-gray-300 group-hover:text-blue-900"></i>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-6 flex gap-2">
                                        <button
                                            onClick={(e) => handleDelete(e, selectedService.id)}
                                            disabled={deletingId === selectedService.id}
                                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-rose-100 transition-all"
                                        >
                                            <i className="fas fa-trash-alt"></i> Cancel
                                        </button>
                                        <a
                                            href="https://wa.me/918401626032"
                                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gray-50 text-gray-600 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-gray-100 transition-all"
                                        >
                                            <i className="fas fa-headset"></i> Support
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center">
                                <i className="fas fa-hand-pointer text-gray-200 text-3xl mb-4"></i>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select an application to view details</p>
                            </div>
                        )}

                        {/* Recent Orders Summary */}
                        <div className="bg-blue-900 rounded-2xl p-6 text-white shadow-xl shadow-blue-900/10 relative overflow-hidden">
                            <i className="fas fa-wallet absolute -right-4 -bottom-4 text-7xl text-white/5"></i>
                            <h4 className="font-bold text-sm mb-4">Financial Overview</h4>
                            <div className="space-y-4 relative z-10">
                                <div className="flex justify-between items-center bg-white/10 p-3 rounded-xl">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-blue-100">Recent Transactions</span>
                                    <span className="text-sm font-bold">{myOrders.length}</span>
                                </div>
                                <Link to="/dashboard/reports" className="w-full flex items-center justify-center py-2 bg-white text-blue-900 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-50 transition-all">
                                    View Full History
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Order Summary Modal */}
            <OrderSummaryModal
                isOpen={showOrderModal}
                onClose={closeOrderModal}
                service={orderService}
                onConfirm={handlePaymentConfirm}
                loading={paymentLoading}
            />
        </UserDashboardLayout>
    );
};

export default DashboardServices;
