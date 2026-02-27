import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const Enquiries = () => {
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const response = await axios.get('/api/admin/enquiries', { headers });
            setEnquiries(response.data?.data || []);
        } catch (error) {
            console.error('Error fetching enquiries', error);
            if ([401, 403].includes(error?.response?.status)) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    };

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 5000);
    };

    const getAuthHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`
    });

    const handleUpdateEnquiryStatus = async (enquiryId, status) => {
        try {
            await axios.post(`/api/admin/enquiries/update-status/${enquiryId}`, { status }, { headers: getAuthHeaders() });
            showMessage('success', 'Intelligence records updated.');
            fetchData();
        } catch (error) {
            showMessage('error', 'Update Error: Could not synchronize status.');
        }
    };

    const handleDeleteEnquiry = async (enquiryId) => {
        if (!confirm('Authorize permanent destruction of this record? This action is non-recoverable.')) return;
        try {
            await axios.delete(`/api/admin/enquiries/${enquiryId}`, { headers: getAuthHeaders() });
            showMessage('success', 'Record eliminated from database.');
            fetchData();
        } catch (error) {
            showMessage('error', 'Destruction Error: Record persists.');
        }
    };

    const filteredEnquiries = enquiries.filter(e => {
        const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
        const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
            e.email.toLowerCase().includes(search.toLowerCase()) ||
            (e.message || '').toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const stats = {
        total: enquiries.length,
        pending: enquiries.filter(e => e.status === 'pending').length,
        responded: enquiries.filter(e => e.status === 'responded').length,
        closed: enquiries.filter(e => e.status === 'closed').length
    };

    if (loading) return (
        <AdminLayout>
            <div className="flex items-center justify-center h-96">
                <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
            </div>
        </AdminLayout>
    );

    return (
        <AdminLayout>
            <div className="animate-fadeIn">
                {/* Header Section */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Intelligence</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Surveillance of inbound communications and market signals.</p>
                    </div>
                </div>

                {message && (
                    <div className={`p-5 mb-8 rounded-[2rem] border animate-slideUp flex items-center gap-4 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-rose-50 text-rose-800 border-rose-100'
                        }`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${message.type === 'success' ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                            <i className={`fas ${message.type === 'success' ? 'fa-check-double' : 'fa-exclamation-triangle'}`}></i>
                        </div>
                        <span className="text-sm font-bold tracking-tight">{message.text}</span>
                    </div>
                )}

                {/* Grid Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                    {[
                        { label: 'Total Logs', value: stats.total, color: 'blue', icon: 'fa-inbox' },
                        { label: 'Unresolved', value: stats.pending, color: 'amber', icon: 'fa-clock' },
                        { label: 'Responded', value: stats.responded, color: 'indigo', icon: 'fa-reply-all' },
                        { label: 'Closed Cases', value: stats.closed, color: 'emerald', icon: 'fa-archive' },
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] flex items-center gap-4 group">
                            <div className={`w-12 h-12 bg-gray-50 text-${stat.color}-500 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-${stat.color}-50 transition-all`}>
                                <i className={`fas ${stat.icon} text-sm`}></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-xl font-black text-gray-900 tracking-tight">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col xl:flex-row items-center justify-between gap-6 bg-gray-50/10">
                        <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                <i className="fas fa-satellite-dish text-sm"></i>
                            </div>
                            Communication Logs
                        </h2>

                        <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
                            <div className="relative flex-1 w-full sm:w-72">
                                <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"></i>
                                <input
                                    type="text"
                                    placeholder="Interrogate name, email or data..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="w-full pl-12 pr-6 py-3.5 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/5 outline-none text-[11px] font-black uppercase tracking-widest transition-all"
                                />
                            </div>
                            <div className="relative w-full sm:w-auto">
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full sm:w-auto px-6 py-3.5 bg-white border border-gray-100 rounded-2xl outline-none text-[11px] font-black uppercase tracking-widest appearance-none cursor-pointer focus:ring-4 focus:ring-blue-500/5"
                                >
                                    <option value="all">Display All Tiers</option>
                                    <option value="pending">Awaiting Action</option>
                                    <option value="responded">Feedback Issued</option>
                                    <option value="closed">Archive Records</option>
                                </select>
                                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-[10px] text-gray-300 pointer-events-none"></i>
                            </div>
                            <button onClick={fetchData} className="w-full sm:w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-900 hover:text-white transition-all shadow-sm">
                                <i className="fas fa-sync-alt text-xs"></i>
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto min-h-[500px]">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <th className="px-8 py-5">Epoch</th>
                                    <th className="px-8 py-5">Intel Source</th>
                                    <th className="px-8 py-5">Inbound Payload</th>
                                    <th className="px-8 py-5">Log Status</th>
                                    <th className="px-8 py-5 text-right">Command</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEnquiries.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-20 text-center">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200">
                                                <i className="fas fa-inbox text-3xl"></i>
                                            </div>
                                            <p className="text-sm text-gray-400 font-black italic uppercase tracking-widest">Zero communication signals detected.</p>
                                        </td>
                                    </tr>
                                ) : filteredEnquiries.map(enquiry => (
                                    <tr key={enquiry.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all group">
                                        <td className="px-8 py-6">
                                            <div className="text-[10px] font-black text-gray-400 uppercase">{new Date(enquiry.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                            <div className="text-[10px] text-gray-300 font-bold mt-1">#{enquiry.id.toString().padStart(4, '0')}</div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="font-black text-gray-900 text-sm tracking-tight mb-0.5">{enquiry.name}</div>
                                            <div className="text-[10px] text-blue-600 font-black uppercase tracking-tight">{enquiry.email}</div>
                                            {enquiry.phone && <div className="text-[10px] text-gray-400 font-bold mt-1">{enquiry.phone}</div>}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.15em] mb-1.5">{enquiry.service || 'General Inbound'}</div>
                                            <p className="text-xs text-gray-600 font-medium line-clamp-2 max-w-[350px]" title={enquiry.message}>{enquiry.message}</p>
                                        </td>
                                        <td className="px-8 py-6">
                                            <select
                                                value={enquiry.status}
                                                onChange={(e) => handleUpdateEnquiryStatus(enquiry.id, e.target.value)}
                                                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all cursor-pointer outline-none ${enquiry.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                        enquiry.status === 'responded' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                            'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                    }`}
                                            >
                                                <option value="pending">Awaiting</option>
                                                <option value="responded">Feedback</option>
                                                <option value="closed">Archived</option>
                                            </select>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <button onClick={() => handleDeleteEnquiry(enquiry.id)}
                                                className="w-10 h-10 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-sm">
                                                <i className="fas fa-trash-alt text-[10px]"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .bg-emerald-50 { background-color: #ecfdf5; }
                .text-emerald-800 { color: #065f46; }
                .border-emerald-100 { border-color: #d1fae5; }
                .bg-rose-50 { background-color: #fff1f2; }
                .text-rose-800 { color: #9f1239; }
                .border-rose-100 { border-color: #ffe4e6; }
                .bg-amber-50 { background-color: #fffbeb; }
                .text-amber-700 { color: #b45309; }
                .border-amber-100 { border-color: #fef3c7; }
                .bg-indigo-50 { background-color: #e0e7ff; }
            `}} />
        </AdminLayout>
    );
};

export default Enquiries;
