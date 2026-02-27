import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchServiceRequests } from '../../redux/accountantSlice';
import AccountantLayout from '../../components/AccountantLayout';

const STATUS_TABS = [
    { key: '', label: 'All Artifacts' },
    { key: 'pending', label: 'Awaiting Auth' },
    { key: 'document_collection', label: 'Intel Gathering' },
    { key: 'submitted_to_ca', label: 'Sent to Core' },
    { key: 'under_review', label: 'Surveillance' },
    { key: 'revision_requested', label: 'Status: Repair' },
    { key: 'completed', label: 'Finalized' },
    { key: 'cancelled', label: 'Terminated' },
];

const STATUS_COLORS = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    document_collection: 'bg-blue-50 text-blue-600 border-blue-100',
    submitted_to_ca: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    under_review: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    revision_requested: 'bg-rose-50 text-rose-600 border-rose-100',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    cancelled: 'bg-gray-100 text-gray-400 border-gray-200',
};

const ServiceRequests = () => {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const { serviceRequests, loading } = useSelector((s) => s.accountant);

    const activeStatus = searchParams.get('status') || '';
    const [search, setSearch] = useState('');

    useEffect(() => {
        dispatch(fetchServiceRequests({ status: activeStatus || undefined, search: search || undefined }));
    }, [dispatch, activeStatus]);

    const handleSearch = (e) => {
        e.preventDefault();
        dispatch(fetchServiceRequests({ status: activeStatus || undefined, search: search || undefined }));
    };

    const requests = serviceRequests?.data || [];

    return (
        <AccountantLayout>
            <div className="animate-fadeIn">
                {/* Header Section */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Service Pipelines</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Management and surveillance of all active fiscal service logs.</p>
                    </div>
                    <Link to="/accountant/create-request"
                        className="flex items-center gap-2 px-6 py-3 bg-emerald-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-900/10 active:scale-95">
                        <i className="fas fa-plus-circle"></i> Initialize Pipeline
                    </Link>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                    {/* Horizontal Scroller for Matrix Tabs */}
                    <div className="flex overflow-x-auto bg-gray-50/30 border-b border-gray-50 no-scrollbar">
                        {STATUS_TABS.map(({ key, label }) => (
                            <button
                                key={key}
                                onClick={() => setSearchParams(key ? { status: key } : {})}
                                className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border-b-2 relative ${activeStatus === key
                                    ? 'border-emerald-900 text-emerald-900 bg-white'
                                    : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50/50'
                                    }`}
                            >
                                {label}
                                {activeStatus === key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-900 animate-slideRight"></div>}
                            </button>
                        ))}
                    </div>

                    {/* Filter / Search Command Bar */}
                    <div className="p-8 flex flex-col xl:flex-row items-center justify-between gap-6">
                        <form onSubmit={handleSearch} className="relative w-full xl:w-96">
                            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"></i>
                            <input
                                type="text"
                                placeholder="Search user or service identity..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-12 pr-6 py-3.5 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 outline-none text-[11px] font-black uppercase tracking-widest transition-all focus:bg-white"
                            />
                        </form>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            Active Filters: <span className="text-emerald-600 ml-1">{activeStatus || 'Global Matrix'}</span>
                        </div>
                    </div>

                    {/* Operational Table */}
                    {loading ? (
                        <div className="p-20 text-center">
                            <div className="w-10 h-10 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="p-20 text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200">
                                <i className="fas fa-layer-group text-3xl"></i>
                            </div>
                            <p className="text-sm text-gray-400 font-black italic uppercase tracking-widest">Zero pipeline logs matching current interrogation.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto min-h-[500px]">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        <th className="px-8 py-5">Service Identity</th>
                                        <th className="px-8 py-5">Assigned Entity</th>
                                        <th className="px-8 py-5">Pipeline Status</th>
                                        <th className="px-8 py-5 text-center">Payloads</th>
                                        <th className="px-8 py-5">Created</th>
                                        <th className="px-8 py-5 text-right">Intel</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map((req) => (
                                        <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all group">
                                            <td className="px-8 py-6">
                                                <p className="font-black text-gray-900 text-sm tracking-tight mb-1">{req.service?.name}</p>
                                                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">{req.service?.category?.name || 'GENERIC'}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-sm font-black text-gray-700 tracking-tight leading-none mb-1">{req.user?.name}</p>
                                                <p className="text-[10px] text-gray-400 font-medium lowercase tracking-tight">{req.user?.email}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col gap-2">
                                                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] border inline-block w-fit ${STATUS_COLORS[req.status] || 'bg-gray-100 text-gray-700'}`}>
                                                        {STATUS_TABS.find(t => t.key === req.status)?.label || req.status}
                                                    </span>
                                                    {req.status === 'revision_requested' && (
                                                        <div className="flex items-center gap-2 text-[9px] text-rose-600 font-black uppercase tracking-widest animate-pulse">
                                                            <i className="fas fa-exclamation-triangle"></i> Repair Needed
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <div className="inline-flex items-center justify-center w-8 h-8 bg-gray-50 rounded-lg border border-gray-100 text-[11px] font-black text-indigo-600">
                                                    {req.document_count ?? 0}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="text-[10px] text-gray-400 font-black uppercase">{new Date(req.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <Link to={`/accountant/service-requests/${req.id}`}
                                                    className="w-10 h-10 bg-white border border-gray-100 text-gray-300 rounded-xl flex items-center justify-center group-hover:bg-emerald-900 group-hover:text-white transition-all shadow-sm">
                                                    <i className="fas fa-chevron-right text-[10px]"></i>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                @keyframes slideRight {
                    from { transform: translateX(-100%); }
                    to { transform: translateX(0); }
                }
                .animate-slideRight { animation: slideRight 0.3s ease-out forwards; }
            `}} />
        </AccountantLayout>
    );
};

export default ServiceRequests;
