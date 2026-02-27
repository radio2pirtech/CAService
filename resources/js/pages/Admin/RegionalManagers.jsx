import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const fieldClass = 'w-full px-4 py-3.5 bg-gray-50/50 border-0 rounded-2xl focus:ring-4 focus:ring-blue-500/5 outline-none text-sm font-bold transition-all';
const labelClass = 'text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1';

const RegionalManagers = () => {
    const [rms, setRms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);

    const [newRM, setNewRM] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        region: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const rmsRes = await axios.get('/api/admin/rms', { headers });
            setRms(rmsRes.data?.data || []);
        } catch (error) {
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

    const handleCreateRM = async (e) => {
        e.preventDefault();
        try {
            const rmData = {
                name: newRM.name,
                email: newRM.email,
                password: newRM.password,
                role: 'regional_manager',
                ...(newRM.phone ? { mobile_number: newRM.phone } : {}),
            };
            const response = await axios.post('/api/admin/users/store', rmData, { headers: getAuthHeaders() });
            showMessage('success', response.data.message || 'Regional manager created successfully.');
            fetchData();
            setNewRM({ name: '', email: '', password: '', phone: '', region: '' });
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Failed to create manager.');
        }
    };

    const handleDeleteRM = async (rmId, assignedUsersCount) => {
        if (assignedUsersCount > 0) {
            showMessage('error', 'Cannot delete manager with active assignments.');
            return;
        }
        if (!confirm('Are you sure you want to permanently remove this manager?')) return;

        try {
            await axios.delete(`/api/admin/users/${rmId}`, { headers: getAuthHeaders() });
            showMessage('success', 'Regional manager removed.');
            fetchData();
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Failed to remove manager.');
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Territory Command</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">Manage regional operatives and their distributed client networks.</p>
                </div>

                {message && (
                    <div className={`p-5 rounded-[2rem] border flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-rose-50 text-rose-800 border-rose-100'}`}>
                        <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                        <span className="text-sm font-black tracking-tight">{message.text}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    <div className="xl:col-span-1">
                        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] sticky top-24">
                            <h2 className="text-lg font-black text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                                <i className="fas fa-plus-circle text-blue-600 text-sm"></i>
                                Initialize Manager
                            </h2>
                            <form onSubmit={handleCreateRM} className="space-y-4">
                                <div className="space-y-1">
                                    <label className={labelClass}>Full Name</label>
                                    <input
                                        type="text"
                                        value={newRM.name}
                                        onChange={(e) => setNewRM({ ...newRM, name: e.target.value })}
                                        className={fieldClass}
                                        required
                                        placeholder="Name"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClass}>Email</label>
                                    <input
                                        type="email"
                                        value={newRM.email}
                                        onChange={(e) => setNewRM({ ...newRM, email: e.target.value })}
                                        className={fieldClass}
                                        required
                                        placeholder="Email Address"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClass}>Password</label>
                                    <input
                                        type="password"
                                        value={newRM.password}
                                        onChange={(e) => setNewRM({ ...newRM, password: e.target.value })}
                                        className={fieldClass}
                                        required
                                        placeholder="********"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className={labelClass}>Phone</label>
                                        <input
                                            type="text"
                                            value={newRM.phone}
                                            onChange={(e) => setNewRM({ ...newRM, phone: e.target.value })}
                                            className={fieldClass}
                                            placeholder="Phone"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelClass}>Region</label>
                                        <input
                                            type="text"
                                            value={newRM.region}
                                            onChange={(e) => setNewRM({ ...newRM, region: e.target.value })}
                                            className={fieldClass}
                                            placeholder="Region"
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="w-full bg-blue-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-blue-800 shadow-lg shadow-blue-900/20 active:scale-[0.98] transition-all">
                                    Create Manager
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="xl:col-span-2">
                        <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                            <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                                <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Managers List ({rms.length})
                                </h2>
                            </div>

                            {rms.length === 0 ? (
                                <div className="text-center py-20">
                                    <i className="fas fa-user-slash text-3xl mb-3 text-gray-200"></i>
                                    <p className="text-xs text-gray-400 font-black uppercase tracking-widest">No managers found.</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {rms.map((rm) => (
                                        <div key={rm.id} className="p-8 hover:bg-gray-50 transition-all group">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-blue-900 shadow-sm">
                                                        <i className="fas fa-user-shield text-lg"></i>
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <h3 className="text-sm font-black text-gray-900 tracking-tight">{rm.name}</h3>
                                                            <span className="px-2.5 py-1 bg-blue-900 text-white text-[8px] font-black rounded-lg uppercase tracking-widest">
                                                                {rm.rm_unique_id || 'ID N/A'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{rm.email}</p>
                                                        {rm.region && (
                                                            <div className="mt-2 inline-flex items-center gap-2 text-[9px] font-black text-blue-700 uppercase">
                                                                <i className="fas fa-map-marker-alt"></i> {rm.region}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6">
                                                    <div className="text-right">
                                                        <p className="text-2xl font-black text-gray-900 tracking-tight leading-none">{rm.assigned_users_count || 0}</p>
                                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Clients</p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleDeleteRM(rm.id, rm.assigned_users_count || 0)}
                                                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${rm.assigned_users_count > 0
                                                            ? 'text-gray-200 cursor-not-allowed'
                                                            : 'bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-100'
                                                            }`}
                                                        title={rm.assigned_users_count > 0 ? 'Cannot delete with assigned clients' : 'Delete Manager'}
                                                    >
                                                        <i className="fas fa-trash-alt text-xs"></i>
                                                    </button>
                                                </div>
                                            </div>

                                            {rm.assigned_users && rm.assigned_users.length > 0 && (
                                                <div className="mt-6 pt-6 border-t border-gray-100">
                                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3">Assigned Portfolio</p>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                        {rm.assigned_users.map((user) => (
                                                            <div key={user.id} className="flex items-center gap-2 px-3 py-2 bg-gray-50/50 rounded-xl border border-gray-100">
                                                                <i className="fas fa-user-circle text-gray-300 text-xs"></i>
                                                                <div className="min-w-0">
                                                                    <p className="text-[11px] font-black text-gray-700 truncate">{user.name}</p>
                                                                    <p className="text-[9px] text-gray-400 truncate">{user.email}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default RegionalManagers;
