import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { fetchAssignedUsers, createServiceRequest } from '../../redux/accountantSlice';
import AccountantLayout from '../../components/AccountantLayout';

const CreateRequest = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const { assignedUsers, actionLoading, actionError } = useSelector((s) => s.accountant);
    const [services, setServices] = useState([]);
    const [form, setForm] = useState({
        user_id: searchParams.get('user_id') || '',
        service_id: '',
        notes: '',
    });
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        dispatch(fetchAssignedUsers());
        // Fetch all services
        axios.get('/api/services').then(({ data }) => {
            const all = [];
            (data.data || []).forEach((cat) => {
                (cat.services || []).forEach((svc) => all.push({ ...svc, category: cat.name }));
            });
            setServices(all);
        });
    }, [dispatch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await dispatch(createServiceRequest({
            user_id: parseInt(form.user_id),
            service_id: parseInt(form.service_id),
            notes: form.notes || undefined,
        }));

        if (!result.error) {
            setSuccess(true);
            setTimeout(() => navigate('/accountant/service-requests'), 1500);
        }
    };

    return (
        <AccountantLayout>
            <div className="max-w-3xl mx-auto animate-fadeIn">
                {/* Header Section */}
                <div className="mb-10 text-center">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Initialize Pipeline</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">Deploy a new service request log into the matrix for processing.</p>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                    <div className="p-10 border-b border-gray-50 bg-gray-50/10">
                        <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                <i className="fas fa-plus-circle text-sm"></i>
                            </div>
                            Pipeline Configuration
                        </h3>
                    </div>

                    {success && (
                        <div className="mx-10 mt-8 p-5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl flex items-center gap-4 animate-slideUp">
                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                                <i className="fas fa-check-double text-emerald-600"></i>
                            </div>
                            <span className="text-sm font-black tracking-tight uppercase tracking-widest text-[10px]">Matrix Protocol Authorized. Redirecting to surveillance...</span>
                        </div>
                    )}

                    {actionError && typeof actionError === 'string' && (
                        <div className="mx-10 mt-8 p-5 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl flex items-center gap-4 animate-slideUp">
                            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                                <i className="fas fa-exclamation-triangle text-rose-600"></i>
                            </div>
                            <span className="text-sm font-black tracking-tight uppercase tracking-widest text-[10px]">Protocol Refused: {actionError}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="p-10 space-y-8">
                        {/* Entity Selector */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">
                                Target Entity <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <select
                                    value={form.user_id}
                                    onChange={(e) => setForm({ ...form, user_id: e.target.value })}
                                    required
                                    className="w-full pl-6 pr-12 py-4 bg-gray-50 border-0 rounded-2xl outline-none text-sm font-bold appearance-none focus:ring-4 focus:ring-emerald-500/5 transition-all"
                                >
                                    <option value="">— Select Entity Profile —</option>
                                    {assignedUsers.map((u) => (
                                        <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                    ))}
                                </select>
                                <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none text-xs"></i>
                            </div>
                            {assignedUsers.length === 0 && (
                                <p className="text-[9px] text-rose-400 font-bold uppercase tracking-widest mt-1 ml-1 flex items-center gap-2">
                                    <i className="fas fa-exclamation-circle"></i> Zero entities detected in sectors assigned to you.
                                </p>
                            )}
                        </div>

                        {/* Service Module Selector */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">
                                Service Module <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <select
                                    value={form.service_id}
                                    onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                                    required
                                    className="w-full pl-6 pr-12 py-4 bg-gray-50 border-0 rounded-2xl outline-none text-sm font-bold appearance-none focus:ring-4 focus:ring-emerald-500/5 transition-all"
                                >
                                    <option value="">— Select Operation Target —</option>
                                    {services.map((s) => (
                                        <option key={s.id} value={s.id}>{s.category} › {s.name}</option>
                                    ))}
                                </select>
                                <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none text-xs"></i>
                            </div>
                        </div>

                        {/* Initialization Remarks */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Initialization Remarks</label>
                                <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">{form.notes.length}/1000 BIT</span>
                            </div>
                            <textarea
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                rows={4}
                                maxLength={1000}
                                placeholder="Input any strategic context or briefing notes for this operation..."
                                className="w-full p-6 bg-gray-50 border-0 rounded-[2rem] outline-none text-sm font-medium focus:ring-4 focus:ring-emerald-500/5 transition-all resize-none placeholder-gray-300"
                            />
                        </div>

                        {/* Action Commands */}
                        <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-6">
                            <button
                                type="button"
                                onClick={() => navigate('/accountant/service-requests')}
                                className="w-full sm:w-auto px-10 py-5 text-gray-400 font-black uppercase tracking-widest text-[11px] hover:text-gray-900 transition-colors">
                                Abort Protocol
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading || success}
                                className="w-full sm:w-auto px-12 py-5 bg-emerald-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-[11px] shadow-lg shadow-emerald-900/10 hover:bg-emerald-800 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                                {actionLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-plus-circle"></i>}
                                Initialize Pipeline
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AccountantLayout>
    );
};

export default CreateRequest;
