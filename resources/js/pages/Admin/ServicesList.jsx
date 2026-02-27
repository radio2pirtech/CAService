import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const ServicesList = () => {
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('');

    const getAuthHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const headers = getAuthHeaders();
            const [catRes, svcRes] = await Promise.all([
                axios.get('/api/admin/categories', { headers }),
                axios.get('/api/admin/services', { headers }),
            ]);
            setCategories(catRes.data?.data || []);
            setServices(svcRes.data?.data || []);
        } catch (err) {
            console.error('Error fetching services', err);
            if ([401, 403].includes(err?.response?.status)) {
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

    const handleDelete = async (id, name) => {
        if (!confirm(`Are you sure you want to permanently delete "${name}"? This action is irreversible.`)) return;
        try {
            await axios.delete(`/api/admin/services/${id}`, { headers: getAuthHeaders() });
            showMessage('success', 'Service eliminated from catalog.');
            setServices(prev => prev.filter(s => s.id !== id));
        } catch (err) {
            showMessage('error', err.response?.data?.message || 'Error deleting service');
        }
    };

    const filtered = services.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
            (s.short_description || '').toLowerCase().includes(search.toLowerCase());
        const matchesCat = filterCategory ? String(s.service_category_id) === String(filterCategory) : true;
        return matchesSearch && matchesCat;
    });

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
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Service Catalog</h1>
                        <nav className="flex items-center gap-2 mt-2">
                            <p className="text-sm text-gray-500 font-medium">{services.length} items integrated across {categories.length} operational units.</p>
                        </nav>
                    </div>
                    <Link
                        to="/admin/services/create"
                        className="inline-flex items-center justify-center gap-3 bg-blue-900 text-white px-8 py-4 rounded-[1.5rem] font-black uppercase tracking-widest text-[11px] shadow-xl shadow-blue-900/20 hover:bg-blue-800 hover:-translate-y-0.5 transition-all active:scale-[0.98]"
                    >
                        <i className="fas fa-plus-circle text-sm"></i> Initialize Service
                    </Link>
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

                {/* Filters Interface */}
                <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] mb-10 flex flex-col xl:flex-row items-center gap-6">
                    <div className="relative flex-1 w-full">
                        <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-gray-300"></i>
                        <input
                            type="text"
                            placeholder="Interrogate service name or internal descriptions..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-14 pr-6 py-4.5 bg-gray-50/50 border-0 rounded-2xl focus:ring-2 focus:ring-blue-500/10 outline-none text-sm font-bold transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full xl:w-auto">
                        <div className="relative flex-1 xl:w-72">
                            <i className="fas fa-filter absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 text-[10px]"></i>
                            <select
                                value={filterCategory}
                                onChange={e => setFilterCategory(e.target.value)}
                                className="w-full pl-12 pr-10 py-4.5 bg-gray-50/50 border-0 rounded-2xl outline-none text-sm font-bold appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500/10 transition-all"
                            >
                                <option value="">All Operational Units</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                            <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 pointer-events-none"></i>
                        </div>
                        {(search || filterCategory) && (
                            <button
                                onClick={() => { setSearch(''); setFilterCategory(''); }}
                                className="h-[56px] px-6 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl transition-all flex items-center gap-2 group"
                            >
                                <i className="fas fa-sync-alt text-[10px] group-hover:rotate-180 transition-transform duration-500"></i>
                                <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">Reset</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Grid of Intel */}
                {filtered.length === 0 ? (
                    <div className="bg-white rounded-[3rem] border border-dashed border-gray-200 p-24 text-center">
                        <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                            <i className="fas fa-microscope text-4xl text-gray-200"></i>
                        </div>
                        <h4 className="text-xl font-black text-gray-900 tracking-tight">Search Parameters Yielded Null</h4>
                        <p className="text-sm text-gray-400 font-medium mt-3 max-w-md mx-auto">No records match your current interrogation criteria. Broaden your search or adjust the filtering logic.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {filtered.map(service => (
                            <div
                                key={service.id}
                                className="bg-white rounded-[2.5rem] border border-gray-100/50 p-8 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all group flex flex-col relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 bg-blue-50 rounded-full opacity-30 group-hover:scale-125 transition-transform duration-700"></div>

                                {/* Identity & Tier */}
                                <div className="relative z-10 flex items-start justify-between mb-8">
                                    <span className="px-5 py-2 bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-[0.15em] rounded-xl shadow-sm">
                                        {service.category?.name || 'Unassigned'}
                                    </span>
                                    {service.price && (
                                        <div className="text-right">
                                            <p className="text-xs font-black text-gray-300 uppercase tracking-widest mb-1">Base Valuation</p>
                                            <p className="text-2xl font-black text-gray-900 tracking-tight">₹{Number(service.price).toLocaleString('en-IN')}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Core Data */}
                                <div className="relative z-10 flex-1">
                                    <h3 className="text-xl font-black text-gray-900 group-hover:text-blue-900 transition-colors tracking-tight leading-tight mb-4">
                                        {service.name}
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium line-clamp-3 leading-relaxed mb-8">
                                        {service.short_description || <span className="italic text-gray-300">Detailed meta-profile pending for this unit.</span>}
                                    </p>
                                </div>

                                {/* Component Matrix (Icons row) */}
                                <div className="relative z-10 grid grid-cols-3 gap-3 mb-8 bg-gray-50/50 p-5 rounded-[2rem] border border-gray-100/50 shadow-inner">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                                            <i className="fas fa-layer-group text-xs text-blue-500"></i>
                                        </div>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">{service.pricing_plans?.length || 0} Layers</span>
                                    </div>
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                                            <i className="fas fa-brain text-xs text-amber-500"></i>
                                        </div>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">{service.faqs?.length || 0} Insights</span>
                                    </div>
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                                            <i className="fas fa-fingerprint text-xs text-emerald-500"></i>
                                        </div>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wide">{service.required_documents_list?.length || 0} Proofs</span>
                                    </div>
                                </div>

                                {/* Command Interface */}
                                <div className="relative z-10 flex gap-3 mt-auto">
                                    <button
                                        onClick={() => navigate(`/admin/services/edit/${service.id}`)}
                                        className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-blue-900 text-white text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-900/10 hover:bg-blue-800 transition-all active:scale-95"
                                    >
                                        <i className="fas fa-scroll"></i> Edit Unit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(service.id, service.name)}
                                        className="w-14 flex items-center justify-center rounded-2xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all active:scale-95 border border-rose-100"
                                    >
                                        <i className="fas fa-trash-alt text-xs"></i>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .bg-emerald-50 { background-color: #ecfdf5; }
                .text-emerald-800 { color: #065f46; }
                .border-emerald-100 { border-color: #d1fae5; }
                .bg-rose-50 { background-color: #fff1f2; }
                .text-rose-800 { color: #9f1239; }
                .border-rose-100 { border-color: #ffe4e6; }
            `}} />
        </AdminLayout>
    );
};

export default ServicesList;
