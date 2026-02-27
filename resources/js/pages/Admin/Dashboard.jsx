import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        users: 0,
        rms: 0,
        accountants: 0,
        categories: 0,
        services: 0,
        enquiries: { total: 0, pending: 0 },
        applications: { total: 0, pending: 0 }
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const normalizeList = (response) => {
        const payload = response?.data?.data;
        if (Array.isArray(payload)) return payload;
        if (Array.isArray(payload?.data)) return payload.data;
        return [];
    };

    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            // Use Promise.allSettled to ensure one failing API doesn't break the whole dashboard
            const results = await Promise.allSettled([
                axios.get('/api/admin/users', { headers }),
                axios.get('/api/admin/rms', { headers }),
                axios.get('/api/admin/accountants', { headers }),
                axios.get('/api/admin/categories', { headers }),
                axios.get('/api/admin/services', { headers }),
                axios.get('/api/admin/enquiries', { headers }),
                axios.get('/api/admin/service-applications', { headers })
            ]);

            const getData = (index) => {
                if (results[index].status !== 'fulfilled') return [];
                return normalizeList(results[index].value);
            };

            const users = getData(0);
            const rms = getData(1);
            const accountants = getData(2);
            const categories = getData(3);
            const services = getData(4);
            const enquiries = getData(5);
            const applications = getData(6);

            setStats({
                users: users.length,
                rms: rms.length,
                accountants: accountants.length,
                categories: categories.length,
                services: services.length,
                enquiries: {
                    total: enquiries.length,
                    pending: enquiries.filter(e => e.status === 'pending').length
                },
                applications: {
                    total: applications.length,
                    pending: applications.filter(a => a.status === 'pending').length
                }
            });

            // Combine and sort recent activity (last 8)
            const activity = [
                ...enquiries.map(e => ({ ...e, activityType: 'enquiry' })),
                ...applications.map(a => ({ ...a, activityType: 'application' }))
            ]
                .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
                .slice(0, 8);

            setRecentActivity(activity);
        } catch (error) {
            console.error('Error fetching dashboard data', error);
            if ([401, 403].includes(error?.response?.status)) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    if (loading) return (
        <AdminLayout>
            <div className="flex items-center justify-center h-96">
                <div className="flex flex-col items-center">
                    <div className="relative w-20 h-20">
                        <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-100 rounded-full"></div>
                        <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-6 animate-pulse">Initializing Dashboard...</p>
                </div>
            </div>
        </AdminLayout>
    );

    const statCards = [
        { label: 'Total Clients', value: stats.users, icon: 'fa-users', iconColors: 'bg-blue-50 text-blue-600', link: '/admin/users' },
        { label: 'Managers', value: stats.rms, icon: 'fa-user-tie', iconColors: 'bg-orange-50 text-orange-600', link: '/admin/regional-managers' },
        { label: 'Accountants', value: stats.accountants, icon: 'fa-calculator', iconColors: 'bg-emerald-50 text-emerald-600', link: '/admin/accountants' },
        { label: 'Service Catalog', value: stats.services, icon: 'fa-briefcase', iconColors: 'bg-purple-50 text-purple-600', link: '/admin/services' },
        { label: 'Pending Tasks', value: stats.enquiries.pending + stats.applications.pending, icon: 'fa-clock', iconColors: 'bg-rose-50 text-rose-600', link: '/admin/enquiries' },
    ];

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard Overview</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Monitor system performance and stakeholder activity.</p>
                    </div>
                    <button
                        onClick={() => fetchDashboardData(true)}
                        disabled={refreshing}
                        className="flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-gray-100/50 rounded-2xl shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all text-[11px] font-black uppercase tracking-widest text-gray-700 disabled:opacity-50"
                    >
                        <i className={`fas fa-sync-alt ${refreshing ? 'animate-spin' : ''}`}></i>
                        {refreshing ? 'Interrogating...' : 'Refresh Data'}
                    </button>
                </div>

                {/* Main Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    {statCards.map((card, idx) => (
                        <Link
                            key={idx}
                            to={card.link}
                            className="bg-white p-6 rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.iconColors}`}>
                                    <i className={`fas ${card.icon} text-lg`}></i>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{card.label}</p>
                                    <h3 className="text-xl font-black text-gray-900 tracking-tight">{card.value}</h3>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    {/* Recent Activity Table */}
                    <div className="xl:col-span-2 bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden min-h-[400px]">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Recent Activity Stream</h2>
                            <Link to="/admin/service-applications" className="text-[10px] font-black text-blue-900 uppercase tracking-widest hover:underline">
                                View All
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Type</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Stakeholder</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Service Unit</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">TimeStamp</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {recentActivity.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-8 py-16 text-center text-gray-400 text-sm font-medium italic">No recent activity detected</td>
                                        </tr>
                                    ) : (
                                        recentActivity.map((item, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-8 py-5">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${item.activityType === 'application' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                                                        }`}>
                                                        {item.activityType}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <div className="font-black text-gray-900 text-xs tracking-tight">{item.name || item.user?.name}</div>
                                                    <div className="text-[10px] text-gray-400">{item.email || item.user?.email}</div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <div className="font-black text-gray-700 text-[11px] truncate max-w-[170px] tracking-tight">
                                                        {item.service_name || item.service?.name || item.service?.title || item.service || 'General Enquiry'}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 text-[10px] font-black text-gray-500">
                                                    {new Date(item.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest inline-block ${item.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                        item.status === 'responded' || item.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                                                            'bg-emerald-100 text-emerald-700'
                                                        }`}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pending Tasks Radar */}
                    <div className="bg-blue-900 rounded-[2.5rem] shadow-[var(--admin-card-shadow)] p-8 text-white flex flex-col justify-between">
                        <div>
                            <h2 className="text-xl font-black tracking-tight mb-1">Status Radar</h2>
                            <p className="text-[10px] text-blue-300 font-black uppercase tracking-widest mb-6">Pending workload summary</p>

                            <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between text-xs font-black mb-2">
                                        <span className="text-blue-200 uppercase tracking-widest">Applications</span>
                                        <span>{Math.round(((stats.applications.total - stats.applications.pending) / (stats.applications.total || 1)) * 100)}%</span>
                                    </div>
                                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-amber-400 rounded-full transition-all duration-1000"
                                            style={{ width: `${((stats.applications.total - stats.applications.pending) / (stats.applications.total || 1)) * 100}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-[10px] text-blue-300 mt-2">{stats.applications.pending} needs review</p>
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs font-black mb-2">
                                        <span className="text-blue-200 uppercase tracking-widest">Enquiries</span>
                                        <span>{Math.round(((stats.enquiries.total - stats.enquiries.pending) / (stats.enquiries.total || 1)) * 100)}%</span>
                                    </div>
                                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-emerald-400 rounded-full transition-all duration-1000"
                                            style={{ width: `${((stats.enquiries.total - stats.enquiries.pending) / (stats.enquiries.total || 1)) * 100}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-[10px] text-blue-300 mt-2">{stats.enquiries.pending} pending replies</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <Link to="/admin/service-applications" className="w-full py-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl flex items-center justify-center gap-2 transition-all text-[10px] font-black uppercase tracking-widest">
                                Interrogate Activity <i className="fas fa-chevron-right text-[10px]"></i>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Link to="/admin/users" className="bg-white p-6 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all flex items-center gap-4 group">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <i className="fas fa-user-plus"></i>
                        </div>
                        <div>
                            <h4 className="font-black text-gray-900 text-xs tracking-tight">Add New User</h4>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Client Registration</p>
                        </div>
                    </Link>
                    <Link to="/admin/services/create" className="bg-white p-6 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all flex items-center gap-4 group">
                        <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                            <i className="fas fa-plus-circle"></i>
                        </div>
                        <div>
                            <h4 className="font-black text-gray-900 text-xs tracking-tight">New Service</h4>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Catalog Expansion</p>
                        </div>
                    </Link>
                    <Link to="/admin/categories" className="bg-white p-6 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all flex items-center gap-4 group">
                        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                            <i className="fas fa-folder-plus"></i>
                        </div>
                        <div>
                            <h4 className="font-black text-gray-900 text-xs tracking-tight">Create Category</h4>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Organization</p>
                        </div>
                    </Link>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminDashboard;
