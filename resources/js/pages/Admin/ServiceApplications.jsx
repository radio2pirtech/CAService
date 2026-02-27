import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const ServiceApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [updatingDocId, setUpdatingDocId] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const response = await axios.get('/api/admin/service-applications', { headers });
            setApplications(response.data?.data || []);
        } catch (error) {
            console.error('Error fetching applications', error);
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

    const handleUpdateStatus = async (applicationId, newStatus) => {
        setUpdatingStatus(true);
        try {
            await axios.post(`/api/admin/service-applications/${applicationId}/status`,
                { status: newStatus },
                { headers: getAuthHeaders() }
            );
            showMessage('success', 'Operational status synchronized successfully.');
            fetchData();
            if (selectedApplication?.id === applicationId) {
                setSelectedApplication(prev => ({ ...prev, status: newStatus }));
            }
        } catch (error) {
            showMessage('error', 'Integrity Error: Could not synchronize status.');
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleUpdateDocumentStatus = async (applicationId, docId, status) => {
        setUpdatingDocId(docId);
        try {
            await axios.patch(
                `/api/admin/service-applications/${applicationId}/documents/${docId}/status`,
                { status },
                { headers: getAuthHeaders() }
            );
            showMessage('success', `Document ${status} successfully.`);
            const response = await axios.get('/api/admin/service-applications', { headers: getAuthHeaders() });
            const latest = response.data?.data || [];
            setApplications(latest);
            if (selectedApplication?.id === applicationId) {
                const refreshed = latest.find((app) => app.id === applicationId);
                setSelectedApplication(refreshed || null);
            }
        } catch (error) {
            showMessage('error', 'Could not update document status.');
        } finally {
            setUpdatingDocId(null);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'document_collection': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'submitted_to_ca': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
            case 'under_review': return 'bg-cyan-50 text-cyan-700 border-cyan-100';
            case 'revision_requested': return 'bg-rose-50 text-rose-700 border-rose-100';
            case 'completed': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'cancelled': return 'bg-rose-50 text-rose-700 border-rose-100';
            default: return 'bg-gray-50 text-gray-700 border-gray-100';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'Pending';
            case 'document_collection': return 'Document Collection';
            case 'submitted_to_ca': return 'Submitted To CA';
            case 'under_review': return 'Under Review';
            case 'revision_requested': return 'Revision Requested';
            case 'completed': return 'Finalized';
            case 'cancelled': return 'Terminated';
            default: return status;
        }
    };

    const filteredApplications = applications.filter(app => {
        if (statusFilter === 'all') return true;
        return app.status === statusFilter;
    });

    const stats = {
        total: applications.length,
        submitted: applications.filter(a => a.status === 'submitted_to_ca').length,
        review: applications.filter(a => a.status === 'under_review').length,
        revision: applications.filter(a => a.status === 'revision_requested').length,
        completed: applications.filter(a => a.status === 'completed').length,
        cancelled: applications.filter(a => a.status === 'cancelled').length
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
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
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Operations</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Real-time surveillance and management of service request pipelines.</p>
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
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
                    {[
                        { label: 'Total Logs', value: stats.total, color: 'gray', icon: 'fa-layer-group' },
                        { label: 'Submitted', value: stats.submitted, color: 'indigo', icon: 'fa-paper-plane' },
                        { label: 'Under Review', value: stats.review, color: 'cyan', icon: 'fa-spinner' },
                        { label: 'Revision', value: stats.revision, color: 'rose', icon: 'fa-rotate-left' },
                        { label: 'Finalized', value: stats.completed, color: 'emerald', icon: 'fa-check-double' },
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] flex items-center gap-4 group">
                            <div className={`w-12 h-12 bg-gray-50 text-${stat.color}-500 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
                                <i className={`fas ${stat.icon} text-sm`}></i>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-xl font-black text-gray-900 tracking-tight">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    {/* Pipeline Table */}
                    <div className="xl:col-span-2">
                        <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/10">
                                <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                        <i className="fas fa-stream text-sm"></i>
                                    </div>
                                    Operational Pipeline
                                </h2>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="px-5 py-3.5 bg-gray-50 border-0 rounded-2xl outline-none text-[11px] font-black uppercase tracking-widest appearance-none cursor-pointer focus:ring-4 focus:ring-blue-500/5"
                                >
                                    <option value="all">Display All Nodes</option>
                                    <option value="submitted_to_ca">Submitted Only</option>
                                    <option value="under_review">Under Review</option>
                                    <option value="revision_requested">Revision Needed</option>
                                    <option value="completed">Finalized Logs</option>
                                    <option value="cancelled">Terminated Logs</option>
                                </select>
                            </div>

                            <div className="overflow-x-auto min-h-[600px]">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <th className="px-8 py-5">Node ID / Epoch</th>
                                            <th className="px-8 py-5">Intel Profile</th>
                                            <th className="px-8 py-5">Assigned Service</th>
                                            <th className="px-8 py-5">Node Status</th>
                                            <th className="px-8 py-5 text-right">Intel</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredApplications.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-8 py-20 text-center">
                                                    <p className="text-sm text-gray-400 font-bold italic">Zero operational records matching criteria.</p>
                                                </td>
                                            </tr>
                                        ) : filteredApplications.map(app => (
                                            <tr
                                                key={app.id}
                                                onClick={() => setSelectedApplication(app)}
                                                className={`border-b border-gray-50 hover:bg-gray-50/80 transition-all cursor-pointer group ${selectedApplication?.id === app.id ? 'bg-blue-50/30' : ''}`}
                                            >
                                                <td className="px-8 py-6">
                                                    <div className="text-[10px] font-black text-blue-900 bg-blue-50 px-2 py-0.5 rounded-md inline-block mb-1">#{app.id.toString().padStart(6, '0')}</div>
                                                    <div className="text-[10px] text-gray-400 font-bold">{formatDate(app.created_at)}</div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="font-bold text-gray-900 text-sm tracking-tight">{app.user?.name}</div>
                                                    <div className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">{app.user?.email}</div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">{app.service?.category?.name}</div>
                                                    <div className="font-bold text-gray-700 text-xs truncate max-w-[200px]">{app.service?.name}</div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] border inline-block ${getStatusColor(app.status)}`}>
                                                        {getStatusLabel(app.status)}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <div className="w-10 h-10 bg-white border border-gray-100 text-gray-400 rounded-xl flex items-center justify-center group-hover:bg-blue-900 group-hover:text-white group-hover:shadow-lg transition-all">
                                                        <i className="fas fa-chevron-right text-[10px]"></i>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Meta Detail Sidebar */}
                    <div className="xl:col-span-1">
                        {selectedApplication ? (
                            <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] p-10 sticky top-28 animate-slideInRight">
                                <div className="flex items-center justify-between mb-10">
                                    <h3 className="text-xl font-black text-gray-900 tracking-tight">Node Intel</h3>
                                    <button onClick={() => setSelectedApplication(null)} className="w-10 h-10 bg-gray-50 text-gray-400 hover:text-rose-500 rounded-xl flex items-center justify-center transition-all">
                                        <i className="fas fa-times"></i>
                                    </button>
                                </div>

                                <div className="space-y-10">
                                    {/* Snapshot */}
                                    <div className="bg-gray-900 rounded-[2rem] p-8 text-white relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-white/5 rounded-full blur-2xl"></div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Dynamic Status</p>
                                        <h4 className={`text-2xl font-black tracking-tight mb-6 uppercase ${selectedApplication.status === 'completed' ? 'text-emerald-400' :
                                                selectedApplication.status === 'cancelled' ? 'text-rose-400' : 'text-blue-400'
                                            }`}>
                                            {getStatusLabel(selectedApplication.status)}
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['under_review', 'revision_requested', 'completed', 'cancelled'].map(status => (
                                                <button
                                                    key={status}
                                                    onClick={() => handleUpdateStatus(selectedApplication.id, status)}
                                                    disabled={updatingStatus || selectedApplication.status === status}
                                                    className={`py-3 rounded-[1rem] text-[9px] font-black uppercase tracking-widest border transition-all ${selectedApplication.status === status
                                                            ? 'border-white/10 text-white/20'
                                                            : 'border-white/5 bg-white/5 text-white/60 hover:bg-white/10 hover:border-white/20'
                                                        }`}
                                                >
                                                    {status.replaceAll('_', ' ')}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Intel Points */}
                                    <div className="space-y-8">
                                        <div className="flex items-start gap-5">
                                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                                                <i className="fas fa-fingerprint text-sm"></i>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Assigned Client</p>
                                                <h5 className="text-sm font-black text-gray-900">{selectedApplication.user?.name}</h5>
                                                <p className="text-[10px] text-gray-500 font-bold mt-0.5">{selectedApplication.user?.email}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-5">
                                            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                                                <i className="fas fa-clipboard text-sm"></i>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Target Service</p>
                                                <h5 className="text-sm font-black text-gray-900">{selectedApplication.service?.name}</h5>
                                                <p className="text-[10px] text-gray-500 font-bold mt-0.5 uppercase tracking-widest">{selectedApplication.service?.category?.name || 'Undefined Cluster'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Attachments */}
                                    {selectedApplication.request_documents && selectedApplication.request_documents.length > 0 && (
                                        <div className="pt-8 border-t border-gray-50">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                                <i className="fas fa-paperclip text-[10px]"></i> Verifiable Assets
                                            </p>
                                            <div className="space-y-3">
                                                {selectedApplication.request_documents.map((doc) => (
                                                    <div
                                                        key={doc.id}
                                                        className="w-full p-4 bg-gray-50 rounded-[1.25rem] border border-transparent hover:border-blue-100 transition-all"
                                                    >
                                                        <div className="flex items-center justify-between gap-3">
                                                            <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 min-w-0">
                                                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                                                                    <i className="fas fa-file-pdf text-[10px] text-rose-500"></i>
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <span className="text-[10px] font-black text-gray-900 uppercase tracking-tighter block truncate">
                                                                        {doc.file_name || doc.document_type}
                                                                    </span>
                                                                    <span className={`text-[9px] font-bold uppercase ${doc.status === 'approved' ? 'text-emerald-600' : doc.status === 'rejected' ? 'text-rose-600' : 'text-amber-600'}`}>
                                                                        {doc.status}
                                                                    </span>
                                                                </div>
                                                            </a>
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={() => handleUpdateDocumentStatus(selectedApplication.id, doc.id, 'approved')}
                                                                    disabled={updatingDocId === doc.id || doc.status === 'approved'}
                                                                    className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border bg-emerald-50 text-emerald-700 border-emerald-100 disabled:opacity-50"
                                                                >
                                                                    Approve
                                                                </button>
                                                                <button
                                                                    onClick={() => handleUpdateDocumentStatus(selectedApplication.id, doc.id, 'rejected')}
                                                                    disabled={updatingDocId === doc.id || doc.status === 'rejected'}
                                                                    className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border bg-rose-50 text-rose-700 border-rose-100 disabled:opacity-50"
                                                                >
                                                                    Reject
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[2.5rem] border border-dashed border-gray-200 p-16 text-center sticky top-28">
                                <div className="w-20 h-20 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                                    <i className="fas fa-hand-pointer text-3xl text-gray-200 animate-bounce"></i>
                                </div>
                                <h4 className="text-lg font-black text-gray-900 tracking-tight">Awaiting Node Selection</h4>
                                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-3">Select a pipeline entry to interrogation</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(30px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                .animate-slideInRight { animation: slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .bg-emerald-50 { background-color: #ecfdf5; }
                .text-emerald-700 { color: #047857; }
                .border-emerald-100 { border-color: #d1fae5; }
                .bg-rose-50 { background-color: #fff1f2; }
                .text-rose-700 { color: #be123c; }
                .border-rose-100 { border-color: #ffe4e6; }
            `}} />
        </AdminLayout>
    );
};

export default ServiceApplications;
