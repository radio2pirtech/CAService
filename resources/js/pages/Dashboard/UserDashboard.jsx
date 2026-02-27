import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyServices } from '../../redux/serviceSlice';
import UserDashboardLayout from '../../components/UserDashboardLayout';

const UserDashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { myServices, loading } = useSelector((state) => state.services);
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
        const currentToken = localStorage.getItem('token');

        if (!currentUser || !currentToken) {
            navigate('/login');
            return;
        }
        dispatch(fetchMyServices());
    }, [dispatch, navigate]);

    const stats = {
        total: myServices?.length || 0,
        applied: myServices?.filter(s => s.status === 'applied').length || 0,
        inProgress: myServices?.filter(s => s.status === 'in_progress').length || 0,
        completed: myServices?.filter(s => s.status === 'completed').length || 0,
    };

    const recentServices = (myServices || []).slice(0, 5);

    const getStatusColor = (status) => {
        const colors = { applied: 'bg-blue-100 text-blue-700', in_progress: 'bg-amber-100 text-amber-700', completed: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    const formatDate = (date) => date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

    const statCards = [
        { label: 'Total Services', value: stats.total, icon: 'fa-clipboard-list', color: 'blue', path: '/dashboard/services' },
        { label: 'Applied', value: stats.applied, icon: 'fa-paper-plane', color: 'blue', path: '/dashboard/applications' },
        { label: 'In Progress', value: stats.inProgress, icon: 'fa-spinner', color: 'amber', path: '/dashboard/applications' },
        { label: 'Completed', value: stats.completed, icon: 'fa-check-circle', color: 'green', path: '/dashboard/applications' },
    ];

    const colorClasses = { blue: 'bg-blue-100 text-blue-600', amber: 'bg-amber-100 text-amber-600', green: 'bg-green-100 text-green-600' };

    if (loading) {
        return (
            <UserDashboardLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                        <div className="flex gap-2 items-end justify-center mb-4">
                            {[0, 1, 2, 3, 4].map(i => (
                                <span key={i} className="w-2 h-8 bg-blue-900 rounded-sm animate-loading-bar" style={{ animationDelay: `${i * 100}ms` }}></span>
                            ))}
                        </div>
                        <p className="text-gray-600">Loading dashboard...</p>
                    </div>
                </div>
            </UserDashboardLayout>
        );
    }

    return (
        <UserDashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                        <p className="text-gray-500 text-sm">Welcome back, {user?.name}. Here's an overview of your account.</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {statCards.map((card) => (
                        <Link
                            key={card.label}
                            to={card.path}
                            className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[card.color] || colorClasses.blue}`}>
                                    <i className={`fas ${card.icon} text-lg`}></i>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.label}</p>
                                    <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Recent Applications */}
                    <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">Recent Applications</h2>
                            <Link to="/dashboard/services" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
                                View all
                            </Link>
                        </div>
                        <div className="flex-1">
                            {recentServices.length === 0 ? (
                                <div className="p-12 text-center text-gray-500">
                                    <i className="fas fa-clipboard-list text-4xl mb-4 text-gray-200"></i>
                                    <p>No recent applications found.</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {recentServices.map((s) => (
                                        <div key={s.id} className="flex items-center justify-between p-4 px-6 hover:bg-gray-50 transition-colors group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                                    <i className="fas fa-file-invoice"></i>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 text-sm">{s.service?.name}</p>
                                                    <p className="text-xs text-gray-400">{formatDate(s.created_at)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(s.status)}`}>
                                                    {s.status?.replace('_', ' ')}
                                                </span>
                                                <i className="fas fa-chevron-right text-xs text-gray-300"></i>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions & Support */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <Link to="/services" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-900 transition-colors group">
                                    <i className="fas fa-plus-circle text-sm text-blue-600"></i>
                                    <span className="text-sm font-semibold">New Application</span>
                                </Link>
                                <Link to="/dashboard/documents" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-900 transition-colors group">
                                    <i className="fas fa-folder-open text-sm text-blue-600"></i>
                                    <span className="text-sm font-semibold">My Documents</span>
                                </Link>
                                <Link to="/dashboard/reports" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-blue-50 text-blue-900 transition-colors group">
                                    <i className="fas fa-file-alt text-sm text-blue-600"></i>
                                    <span className="text-sm font-semibold">Service Reports</span>
                                </Link>
                            </div>
                        </div>

                        <div className="bg-blue-900 rounded-xl p-6 text-white text-center shadow-lg shadow-blue-900/10">
                            <h3 className="font-bold text-lg mb-2">Need Assistance?</h3>
                            <p className="text-blue-100 text-xs mb-4">Get professional support for your business needs.</p>
                            <a href="https://wa.me/918401626032" className="inline-flex items-center justify-center gap-2 bg-white text-blue-900 px-6 py-2 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors w-full">
                                <i className="fab fa-whatsapp"></i> Chat with Expert
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </UserDashboardLayout>
    );
};

export default UserDashboard;
