import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';

const fieldClass = 'w-full px-4 py-3.5 bg-gray-50/50 border-0 rounded-2xl focus:ring-4 focus:ring-blue-500/5 outline-none text-sm font-bold transition-all';
const labelClass = 'text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [rms, setRms] = useState([]);
    const [accountants, setAccountants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user',
        rm_id: ''
    });

    const fetchData = React.useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [usersRes, rmsRes, accountantsRes] = await Promise.all([
                axios.get('/api/admin/users', { headers }),
                axios.get('/api/admin/rms', { headers }),
                axios.get('/api/admin/accountants', { headers })
            ]);

            setUsers(usersRes.data?.data || []);
            setRms(rmsRes.data?.data || []);
            setAccountants(accountantsRes.data?.data || []);
        } catch (error) {
            if ([401, 403].includes(error?.response?.status)) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 5000);
    };

    const getAuthHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`
    });

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('/api/admin/users/store', newUser, { headers: getAuthHeaders() });
            showMessage('success', response.data.message || 'User created successfully');
            fetchData();
            setNewUser({ name: '', email: '', password: '', role: 'user', rm_id: '' });
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Failed to create user');
        }
    };

    const handleDeleteUser = async (userId, role) => {
        if (role === 'super_admin') return;
        if (!confirm('Are you sure you want to permanently delete this user?')) return;

        try {
            await axios.delete(`/api/admin/users/${userId}`, { headers: getAuthHeaders() });
            showMessage('success', 'User permanently removed');
            fetchData();
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Deletion failed');
        }
    };

    const handleAssignRM = async (userId, rmId) => {
        try {
            await axios.post('/api/admin/users/assign-rm', { user_id: userId, rm_id: rmId }, { headers: getAuthHeaders() });
            showMessage('success', 'RM assignment updated');
            fetchData();
        } catch (error) {
            showMessage('error', 'Update failed');
        }
    };

    const handleAssignAccountant = async (userId, accountantId) => {
        try {
            await axios.post('/api/admin/users/assign-accountant', { user_id: userId, accountant_id: accountantId }, { headers: getAuthHeaders() });
            showMessage('success', 'Accountant assignment updated');
            fetchData();
        } catch (error) {
            showMessage('error', 'Update failed');
        }
    };

    const handleUpdateRole = async (userId, newRole) => {
        try {
            await axios.post(`/api/admin/users/update-role/${userId}`, { role: newRole }, { headers: getAuthHeaders() });
            showMessage('success', `Role changed to ${newRole.replace('_', ' ')}`);
            fetchData();
        } catch (error) {
            showMessage('error', 'Role update failed');
        }
    };

    const filteredUsers = useMemo(() => users.filter((user) =>
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.role?.toLowerCase().includes(searchQuery.toLowerCase())
    ), [users, searchQuery]);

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
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Identity Nexus</h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Interrogate and manage the system's human capital and access tiers.</p>
                    </div>
                </div>

                {message && (
                    <div className={`p-5 rounded-[2rem] border flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-rose-50 text-rose-800 border-rose-100'}`}>
                        <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                        <span className="text-sm font-black tracking-tight">{message.text}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                    <div className="xl:col-span-1">
                        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] sticky top-24">
                            <h2 className="text-lg font-black text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                                <i className="fas fa-user-plus text-blue-600 text-sm"></i>
                                Initialize Account
                            </h2>
                            <form onSubmit={handleCreateUser} className="space-y-4">
                                <div className="space-y-1">
                                    <label className={labelClass}>Full Name</label>
                                    <input
                                        type="text"
                                        value={newUser.name}
                                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                        className={fieldClass}
                                        placeholder="Full Name"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClass}>Email</label>
                                    <input
                                        type="email"
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        className={fieldClass}
                                        placeholder="Email Address"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClass}>Password</label>
                                    <input
                                        type="password"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        className={fieldClass}
                                        placeholder="********"
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClass}>Role</label>
                                    <select
                                        value={newUser.role}
                                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value, rm_id: '' })}
                                        className={fieldClass}
                                    >
                                        <option value="user">User / Client</option>
                                        <option value="admin">Administrator</option>
                                        <option value="regional_manager">Regional Manager</option>
                                        <option value="accountant">Accountant / CA</option>
                                    </select>
                                </div>

                                {newUser.role !== 'regional_manager' && newUser.role !== 'accountant' && (
                                    <div className="space-y-1">
                                        <label className={labelClass}>Assign Manager</label>
                                        <select
                                            value={newUser.rm_id}
                                            onChange={(e) => setNewUser({ ...newUser, rm_id: e.target.value })}
                                            className={fieldClass}
                                        >
                                            <option value="">No Manager Assigned</option>
                                            {rms.map((rm) => <option key={rm.id} value={rm.id}>{rm.name}</option>)}
                                        </select>
                                    </div>
                                )}

                                <button type="submit" className="w-full bg-blue-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-blue-800 shadow-lg shadow-blue-900/20 active:scale-[0.98] transition-all">
                                    Create Account
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="xl:col-span-3">
                        <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                            <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="relative flex-1 max-w-md">
                                    <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"></i>
                                    <input
                                        type="text"
                                        placeholder="Search by name, email, or role..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3.5 bg-gray-50/50 border-0 rounded-2xl focus:ring-4 focus:ring-blue-500/5 outline-none text-sm font-bold transition-all"
                                    />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active nodes</p>
                                    <p className="text-xl font-black text-gray-900 tracking-tight leading-none mt-1">{filteredUsers.length} Units</p>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50 uppercase tracking-widest text-[10px] font-black text-gray-400">
                                            <th className="px-8 py-5">Intel Profile</th>
                                            <th className="px-8 py-5">Access Tier</th>
                                            <th className="px-8 py-5">Command Chain</th>
                                            <th className="px-8 py-5">Consultancy</th>
                                            <th className="px-8 py-5 text-right">Operations</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {filteredUsers.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-8 py-20 text-center text-gray-400 text-xs font-black uppercase tracking-widest">No users found.</td>
                                            </tr>
                                        ) : (
                                            filteredUsers.map((user) => (
                                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-blue-900 text-white rounded-xl flex items-center justify-center font-black text-xs shadow-sm">
                                                                {user.name?.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-black text-gray-900 text-sm tracking-tight">{user.name}</div>
                                                                <div className="text-[10px] text-gray-400 font-black uppercase">{user.email}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <select
                                                            value={user.role}
                                                            onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                                                            disabled={user.role === 'super_admin'}
                                                            className={`w-full px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border-0 outline-none ${user.role === 'super_admin'
                                                                ? 'bg-indigo-50 text-indigo-700'
                                                                : user.role === 'admin'
                                                                    ? 'bg-blue-50 text-blue-700'
                                                                    : user.role === 'regional_manager'
                                                                        ? 'bg-orange-50 text-orange-700'
                                                                        : user.role === 'accountant'
                                                                            ? 'bg-emerald-50 text-emerald-700'
                                                                            : 'bg-gray-50 text-gray-500'
                                                                }`}
                                                        >
                                                            <option value="user">User</option>
                                                            <option value="admin">Admin</option>
                                                            <option value="regional_manager">RM</option>
                                                            <option value="accountant">Consultant</option>
                                                            {user.role === 'super_admin' && <option value="super_admin">Super Admin</option>}
                                                        </select>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        {user.role !== 'regional_manager' && user.role !== 'super_admin' && user.role !== 'accountant' ? (
                                                            <select
                                                                value={user.rm_id || ''}
                                                                onChange={(e) => handleAssignRM(user.id, e.target.value)}
                                                                className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-[10px] font-black text-gray-600 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all appearance-none cursor-pointer"
                                                            >
                                                                <option value="">No RM</option>
                                                                {rms.map((rm) => <option key={rm.id} value={rm.id}>{rm.name}</option>)}
                                                            </select>
                                                        ) : (
                                                            <span className="text-[10px] font-black text-gray-300 uppercase italic">Locked</span>
                                                        )}
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        {user.role !== 'regional_manager' && user.role !== 'super_admin' && user.role !== 'accountant' ? (
                                                            <select
                                                                value={user.accountant_id || ''}
                                                                onChange={(e) => handleAssignAccountant(user.id, e.target.value)}
                                                                className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-[10px] font-black text-gray-600 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all appearance-none cursor-pointer"
                                                            >
                                                                <option value="">No Accountant</option>
                                                                {accountants.map((acc) => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                                                            </select>
                                                        ) : (
                                                            <span className="text-[10px] font-black text-gray-300 uppercase italic">Locked</span>
                                                        )}
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <button
                                                            onClick={() => handleDeleteUser(user.id, user.role)}
                                                            disabled={user.role === 'super_admin'}
                                                            className={`w-10 h-10 rounded-xl transition-all inline-flex items-center justify-center ${user.role === 'super_admin'
                                                                ? 'text-gray-200 cursor-not-allowed'
                                                                : 'bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-100'
                                                                }`}
                                                        >
                                                            <i className={`fas ${user.role === 'super_admin' ? 'fa-shield-alt' : 'fa-trash-alt'} text-xs`}></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="p-6 bg-gray-50 border-t border-gray-100">
                                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Displaying {filteredUsers.length} of {users.length} users
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default Users;
