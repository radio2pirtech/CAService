import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAssignedUsers } from '../../redux/accountantSlice';
import AccountantLayout from '../../components/AccountantLayout';

const AssignedUsers = () => {
    const dispatch = useDispatch();
    const { assignedUsers, loading } = useSelector((s) => s.accountant);
    const [search, setSearch] = useState('');

    useEffect(() => {
        dispatch(fetchAssignedUsers());
    }, [dispatch]);

    const filtered = assignedUsers.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AccountantLayout>
            <div className="animate-fadeIn">
                {/* Header Section */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Active Entities</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Management of assigned client profiles and communication lines.</p>
                    </div>
                    <Link to="/accountant/create-request"
                        className="flex items-center gap-2 px-6 py-3 bg-emerald-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-900/10 active:scale-95">
                        <i className="fas fa-plus-circle"></i> Initialize Request
                    </Link>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                    {/* Search & Meta Section */}
                    <div className="p-8 border-b border-gray-50 bg-gray-50/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="relative w-full sm:w-96">
                            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-300"></i>
                            <input
                                type="text"
                                placeholder="Interrogate name or digital identity..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-12 pr-6 py-3.5 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 outline-none text-[11px] font-black uppercase tracking-widest transition-all"
                            />
                        </div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            Logs Loaded: <span className="text-emerald-600 ml-1">{filtered.length} / {assignedUsers.length}</span>
                        </div>
                    </div>

                    {/* Matrix Interface */}
                    {loading ? (
                        <div className="p-20 text-center">
                            <div className="w-10 h-10 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="p-20 text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200">
                                <i className="fas fa-user-secret text-3xl"></i>
                            </div>
                            <p className="text-sm text-gray-400 font-black italic uppercase tracking-widest">
                                {search ? 'Zero matches found in current sector.' : 'Zero entities assigned in current epoch.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto min-h-[500px]">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        <th className="px-8 py-5">Persona / Identity</th>
                                        <th className="px-8 py-5">Communication</th>
                                        <th className="px-8 py-5">Coordinates</th>
                                        <th className="px-8 py-5">Initial Log</th>
                                        <th className="px-8 py-5 text-right">Operational Link</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((user) => (
                                        <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/80 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white border border-gray-100 text-emerald-600 rounded-2xl flex items-center justify-center font-black text-sm group-hover:bg-emerald-900 group-hover:text-white transition-all shadow-sm">
                                                        {user.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="font-black text-gray-900 text-sm tracking-tight block mb-0.5">{user.name}</span>
                                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">ENTITY #{user.id.toString().padStart(4, '0')}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="text-[10px] text-emerald-600 font-black uppercase tracking-tight mb-1">{user.email}</div>
                                                <div className="text-[10px] text-gray-400 font-bold">{user.mobile_number || 'SIGNAL ABSENT'}</div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[9px] font-black uppercase tracking-widest">
                                                    <i className="fas fa-map-marker-alt text-[8px]"></i> {user.city || 'SECTOR UNKNOWN'}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="text-[10px] text-gray-400 font-black uppercase">{new Date(user.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <Link
                                                    to={`/accountant/create-request?user_id=${user.id}`}
                                                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-900 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-[0.15em] transition-all"
                                                >
                                                    Protocol Start <i className="fas fa-arrow-right text-[8px]"></i>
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
        </AccountantLayout>
    );
};

export default AssignedUsers;
