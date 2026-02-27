import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchServiceRequests, fetchAssignedUsers } from '../../redux/accountantSlice';
import AccountantLayout from '../../components/AccountantLayout';

const STATUS_CONFIG = {
    pending: { label: 'Initial Auth', color: 'bg-amber-50 text-amber-600 border-amber-100', icon: 'fa-clock' },
    document_collection: { label: 'Intel Gathering', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: 'fa-folder-open' },
    submitted_to_ca: { label: 'Matrix Upload', color: 'bg-indigo-50 text-indigo-600 border-indigo-100', icon: 'fa-server' },
    under_review: { label: 'Surveillance', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: 'fa-eye' },
    revision_requested: { label: 'Parity Breach', color: 'bg-rose-50 text-rose-600 border-rose-100', icon: 'fa-exclamation-triangle' },
    completed: { label: 'Finalized', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: 'fa-check-double' },
    cancelled: { label: 'Terminated', color: 'bg-gray-100 text-gray-500 border-gray-200', icon: 'fa-times' },
};

const AccountantDashboard = () => {
    const dispatch = useDispatch();
    const { serviceRequests, assignedUsers, loading } = useSelector((s) => s.accountant);
    const requests = serviceRequests?.data || [];

    useEffect(() => {
        dispatch(fetchServiceRequests({ per_page: 100 }));
        dispatch(fetchAssignedUsers());
    }, [dispatch]);

    const countByStatus = (s) => requests.filter((r) => r.status === s).length;

    const stats = [
        { icon: 'fa-users', label: 'Linked Entities', value: assignedUsers.length, color: 'emerald' },
        { icon: 'fa-hourglass-start', label: 'Awaiting Intel', value: countByStatus('pending'), color: 'amber' },
        { icon: 'fa-file-invoice', label: 'Intel Pipeline', value: countByStatus('document_collection'), color: 'blue' },
        { icon: 'fa-satellite-dish', label: 'Uplink to CA', value: countByStatus('submitted_to_ca'), color: 'indigo' },
        { icon: 'fa-shield-alt', label: 'Parity Alerts', value: countByStatus('revision_requested'), color: 'rose' },
        { icon: 'fa-check-double', label: 'Archived Logs', value: countByStatus('completed'), color: 'emerald' },
    ];

    const recentRequests = [...requests]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 6);

    return (
        <AccountantLayout>
            <div className="animate-fadeIn">
                {/* Dashboard Header */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Fiscal Intelligence</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Real-time surveillance of client payloads and service pipelines.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/accountant/create-request" className="flex items-center gap-2 px-6 py-3 bg-emerald-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-900/10">
                            <i className="fas fa-plus-circle"></i> Initialize Pipeline
                        </Link>
                    </div>
                </div>

                {/* Grid Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-10">
                    {stats.map((s, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all group">
                            <div className={`w-12 h-12 bg-gray-50 text-${s.color}-500 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <i className={`fas ${s.icon} text-sm`}></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{s.label}</p>
                                <p className="text-2xl font-black text-gray-900 tracking-tighter">{s.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    {/* Primary Feed */}
                    <div className="xl:col-span-2">
                        <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/10">
                                <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                        <i className="fas fa-bolt text-sm"></i>
                                    </div>
                                    Live Pipeline Activity
                                </h3>
                                <Link to="/accountant/service-requests" className="text-[11px] font-black text-emerald-600 uppercase tracking-widest hover:text-emerald-800 transition-colors">
                                    Full Interrogation <i className="fas fa-arrow-right ml-1"></i>
                                </Link>
                            </div>

                            {loading ? (
                                <div className="p-20 text-center">
                                    <div className="w-10 h-10 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto"></div>
                                </div>
                            ) : recentRequests.length === 0 ? (
                                <div className="p-20 text-center">
                                    <p className="text-sm text-gray-400 font-bold italic">Zero active signals in the current epoch.</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {recentRequests.map((req) => {
                                        const cfg = STATUS_CONFIG[req.status] || { label: req.status, color: 'bg-gray-100 text-gray-600', icon: 'fa-circle' };
                                        return (
                                            <Link key={req.id} to={`/accountant/service-requests/${req.id}`}
                                                className="flex items-center justify-between p-8 hover:bg-gray-50/80 transition-all group">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-14 h-14 bg-white border border-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                                                        <i className={`fas ${cfg.icon} text-lg ${cfg.color.split(' ')[1]}`}></i>
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-gray-900 text-sm tracking-tight mb-0.5">{req.service?.name}</p>
                                                        <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{req.user?.name} · {req.user?.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] border ${cfg.color}`}>
                                                        {cfg.label}
                                                    </span>
                                                    <div className="w-10 h-10 bg-white border border-gray-100 text-gray-300 rounded-xl flex items-center justify-center group-hover:bg-emerald-900 group-hover:text-white transition-all shadow-sm">
                                                        <i className="fas fa-chevron-right text-[10px]"></i>
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Secondary Intelligence Area */}
                    <div className="xl:col-span-1 space-y-8">
                        {/* Critical Alerts */}
                        {countByStatus('revision_requested') > 0 && (
                            <div className="bg-rose-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-rose-900/20">
                                <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-white/10 rounded-full blur-2xl"></div>
                                <div className="relative z-10">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
                                        <i className="fas fa-exclamation-triangle text-rose-300 text-lg"></i>
                                    </div>
                                    <h4 className="text-xl font-black tracking-tight mb-2">Parity Breach Detected</h4>
                                    <p className="text-xs text-rose-200 font-medium leading-relaxed mb-6 opacity-80">
                                        Matrix synchronization failure. {countByStatus('revision_requested')} records require urgent document re-validation.
                                    </p>
                                    <Link to="/accountant/service-requests?status=revision_requested" className="inline-flex items-center px-6 py-3 bg-white text-rose-900 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-50 transition-colors shadow-lg">
                                        Execute Repair
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Recent Entities (Assigned Users) Snapshot */}
                        <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100/50 shadow-[var(--admin-card-shadow)]">
                            <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <i className="fas fa-satellite text-emerald-600 text-xs"></i>
                                Recent Entities
                            </h4>
                            <div className="space-y-4">
                                {assignedUsers.slice(0, 4).map(user => (
                                    <div key={user.id} className="flex items-center gap-4 p-4 bg-gray-50/50 rounded-2xl border border-transparent hover:border-emerald-100 hover:bg-white transition-all group cursor-pointer">
                                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                                            <i className="fas fa-user-circle text-gray-300 text-sm group-hover:text-emerald-500"></i>
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <p className="text-[11px] font-black text-gray-900 truncate tracking-tight">{user.name}</p>
                                            <p className="text-[9px] text-gray-400 font-bold uppercase truncate tracking-widest">{user.email}</p>
                                        </div>
                                    </div>
                                ))}
                                <Link to="/accountant/users" className="block w-full text-center py-4 bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-2xl hover:bg-emerald-50 hover:text-emerald-600 transition-all border border-transparent hover:border-emerald-100">
                                    Display All Entities
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .bg-emerald-50 { background-color: #ecfdf5; }
                .text-emerald-600 { color: #059669; }
                .border-emerald-100 { border-color: #d1fae5; }
                .bg-amber-50 { background-color: #fffbeb; }
                .text-amber-600 { color: #d97706; }
                .border-amber-100 { border-color: #fef3c7; }
                .bg-rose-50 { background-color: #fff1f2; }
                .text-rose-600 { color: #e11d48; }
                .border-rose-100 { border-color: #ffe4e6; }
                .bg-indigo-50 { background-color: #eef2ff; }
                .text-indigo-600 { color: #4f46e5; }
                .border-indigo-100 { border-color: #e0e7ff; }
            `}} />
        </AccountantLayout>
    );
};

export default AccountantDashboard;
