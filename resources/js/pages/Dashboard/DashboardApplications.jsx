import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyServices, deleteMyService } from '../../redux/serviceSlice';
import UserDashboardLayout from '../../components/UserDashboardLayout';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { getStatusColor, getStatusIcon, getStatusLabel, getProgressPercentage } from '../../utils/statusHelpers';

const DashboardApplications = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { myServices, loading, error } = useSelector((state) => state.services);
    const [selectedService, setSelectedService] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [deletingId, setDeletingId] = useState(null);
    const hasFetched = useRef(false);

    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!user || !token) {
            navigate('/login');
            return;
        }
        if (!hasFetched.current) {
            hasFetched.current = true;
            dispatch(fetchMyServices());
        }
    }, [dispatch, navigate, user, token]);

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

    if (loading) {
        return (
            <UserDashboardLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading your applications...</p>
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
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Unable to load applications</h2>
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
                        <h1 className="text-2xl font-bold text-gray-800">My Applications</h1>
                        <p className="text-xs text-gray-500">Track and manage your service applications and their current status.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Apps', value: stats.total, color: 'blue', icon: 'fa-folder' },
                        { label: 'Applied', value: stats.applied, color: 'indigo', icon: 'fa-paper-plane' },
                        { label: 'In Progress', value: stats.inProgress, color: 'amber', icon: 'fa-spinner' },
                        { label: 'Completed', value: stats.completed, color: 'emerald', icon: 'fa-check-circle' },
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 bg-${stat.color}-50 text-${stat.color}-600 rounded-xl flex items-center justify-center shadow-sm`}>
                                    <i className={`fas ${stat.icon} text-lg`}></i>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                    <p className="text-xl font-bold text-gray-900 tracking-tight">{stat.value}</p>
                                </div>
                            </div>
                        </div>
                    ))}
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
                                    All Applications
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
                                        <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">No matching applications found</p>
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

                                    {selectedService.request_documents && selectedService.request_documents.length > 0 && (
                                        <div className="pt-4 space-y-3">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Submitted Assets</p>
                                            <div className="space-y-2">
                                                {selectedService.request_documents.map((doc, idx) => (
                                                    <a
                                                        key={doc.id || idx}
                                                        href={doc.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-sm transition-all group"
                                                    >
                                                        <span className="text-[10px] font-bold text-gray-600 uppercase">
                                                            {doc.file_name || doc.document_type} ({doc.status})
                                                        </span>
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
                                        <Link
                                            to="/dashboard/services"
                                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-50 text-blue-900 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-100 transition-all"
                                        >
                                            Pay Now
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center">
                                <i className="fas fa-hand-pointer text-gray-200 text-3xl mb-4"></i>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select an application to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </UserDashboardLayout>
    );
};

export default DashboardApplications;
