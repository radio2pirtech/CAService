import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAssignedUsers } from '../../redux/accountantSlice';
import AccountantLayout from '../../components/AccountantLayout';

const AllAccounts = () => {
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
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Accounts List</h1>
                        <p className="text-xs text-gray-500">View and manage all clients assigned to your portfolio.</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="relative w-full md:w-96">
                            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"></i>
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-0 rounded-lg focus:ring-2 focus:ring-blue-100 outline-none text-sm font-medium transition-all"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                                Total Clients: {assignedUsers.length}
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="p-20 text-center">
                            <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 divide-x divide-y divide-gray-50 border-t border-gray-50">
                            {filtered.map((user) => (
                                <div key={user.id} className="p-6 hover:bg-gray-50 transition-all group">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                                            <i className="fas fa-user-circle text-xl"></i>
                                        </div>
                                        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">#{user.id}</span>
                                    </div>
                                    <h3 className="text-base font-bold text-gray-800 mb-1">{user.name}</h3>
                                    <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mb-6 truncate">{user.email}</p>

                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-500">
                                            <i className="fas fa-phone text-gray-300 w-4"></i>
                                            {user.mobile_number || 'Not Provided'}
                                        </div>
                                        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-500">
                                            <i className="fas fa-map-marker-alt text-gray-300 w-4"></i>
                                            {user.city || 'Location N/A'}
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                                        <Link to={`/accountant/create-request?user_id=${user.id}`} className="text-[10px] font-bold uppercase tracking-widest text-blue-900 hover:text-blue-700 transition-colors">
                                            Create Request
                                        </Link>
                                        <i className="fas fa-chevron-right text-[10px] text-gray-200 group-hover:text-blue-300 transition-colors"></i>
                                    </div>
                                </div>
                            ))}
                            {filtered.length === 0 && (
                                <div className="col-span-full p-20 text-center text-gray-400 text-sm font-bold uppercase tracking-widest">
                                    No records found matching your search.
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AccountantLayout>
    );
};

export default AllAccounts;
