import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Alert } from '../components/ui';
import UserDashboardLayout from '../components/UserDashboardLayout';

/**
 * Account Page - Professional UI/UX Redesign
 * 
 * Features:
 * - Clean, corporate design suitable for Chartered Accountant platform
 * - Removed duplicate user profile cards (uses layout sidebar only)
 * - Organized form sections with clear groupings
 * - Consistent 2-column grid layout on desktop
 * - Professional color palette (navy blue, white, soft gray)
 * - Clear CTAs and proper spacing
 */
const Account = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');
    
    // Form states
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        mobile_number: '',
        address: '',
        city: '',
        state: '',
        pincode: ''
    });
    
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
    });

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user') || 'null');
        const token = localStorage.getItem('token');
        
        if (!userData || !token) {
            navigate('/login');
            return;
        }
        
        setUser(userData);
        setProfileData({
            name: userData?.name || '',
            email: userData?.email || '',
            mobile_number: userData?.mobile_number || '',
            address: userData?.address || '',
            city: userData?.city || '',
            state: userData?.state || '',
            pincode: userData?.pincode || ''
        });
        fetchUserProfile();
    }, [navigate]);

    const fetchUserProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/user', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const userData = response?.data?.data || response?.data || {};
            setUser(prev => ({ ...prev, ...userData, regional_manager: userData.regional_manager }));
            setProfileData({
                name: userData.name || '',
                email: userData.email || '',
                mobile_number: userData.mobile_number || '',
                address: userData.address || '',
                city: userData.city || '',
                state: userData.state || '',
                pincode: userData.pincode || ''
            });

            localStorage.setItem('user', JSON.stringify({ ...(JSON.parse(localStorage.getItem('user') || '{}')), ...userData }));
        } catch (error) {
            console.error('Error fetching profile:', error);
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
                return;
            }
            showMessage('error', 'Unable to load latest profile info. Showing saved details.');
        } finally {
            setLoading(false);
        }
    };

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put('/api/user/profile', profileData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            // Update local storage
            const updatedUser = { ...user, ...profileData };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            
            showMessage('success', 'Profile updated successfully!');
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Failed to update profile');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        
        if (passwordData.new_password !== passwordData.new_password_confirmation) {
            showMessage('error', 'New passwords do not match');
            return;
        }
        
        if (passwordData.new_password.length < 8) {
            showMessage('error', 'Password must be at least 8 characters');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/user/change-password', passwordData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setPasswordData({
                current_password: '',
                new_password: '',
                new_password_confirmation: ''
            });
            showMessage('success', 'Password changed successfully!');
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Failed to change password');
        }
    };

    // Tab navigation items - no duplicate profile card, just navigation
    const tabs = [
        { id: 'profile', label: 'Profile', icon: 'fa-user' },
        { id: 'password', label: 'Security', icon: 'fa-shield-alt' },
        { id: 'myRm', label: 'My RM', icon: 'fa-user-tie' },
    ];

    if (loading) {
        return (
            <UserDashboardLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                        <div className="flex gap-2 items-end justify-center mb-4">
                            {[0, 1, 2, 3, 4].map(i => (
                                <span key={i} className="w-2 h-8 bg-blue-900 rounded-sm animate-loading-bar" style={{ animationDelay: `${i * 100}ms` }}></span>
                            ))}
                        </div>
                        <p className="text-gray-500">Loading your account...</p>
                    </div>
                </div>
            </UserDashboardLayout>
        );
    }

    return (
        <UserDashboardLayout>
            <div className="max-w-5xl mx-auto space-y-6">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
                    <p className="text-gray-500 mt-1">Manage your profile and security preferences</p>
                </div>

                {/* Message Alert */}
                {message && <Alert type={message.type} message={message.text} className="mb-6" />}

                {/* Tab Navigation - Clean, no duplicate profile */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1 inline-flex">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                                activeTab === tab.id
                                    ? 'bg-blue-900 text-white shadow-md'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            <i className={`fas ${tab.icon}`}></i>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <div className="p-8">
                            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                    <i className="fas fa-user-circle text-blue-900"></i>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
                                    <p className="text-sm text-gray-500">Update your personal details and contact information</p>
                                </div>
                            </div>

                            <form onSubmit={handleProfileUpdate} className="space-y-8">
                                {/* Section 1: Personal Info */}
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                        <i className="fas fa-id-card text-gray-400"></i>
                                        Personal Details
                                    </h3>
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-gray-700">
                                                Full Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={profileData.name}
                                                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                placeholder="Enter your full name"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-gray-700">
                                                Email Address <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                value={profileData.email}
                                                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                placeholder="Enter your email"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-gray-700">
                                                Mobile Number
                                            </label>
                                            <input
                                                type="tel"
                                                value={profileData.mobile_number}
                                                onChange={(e) => setProfileData({...profileData, mobile_number: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                placeholder="Enter your mobile number"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Address Details */}
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                        <i className="fas fa-map-marker-alt text-gray-400"></i>
                                        Address Details
                                    </h3>
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700">
                                                Street Address
                                            </label>
                                            <input
                                                type="text"
                                                value={profileData.address}
                                                onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                placeholder="Enter your street address"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-gray-700">
                                                City
                                            </label>
                                            <input
                                                type="text"
                                                value={profileData.city}
                                                onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                placeholder="Enter your city"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    State
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profileData.state}
                                                    onChange={(e) => setProfileData({...profileData, state: e.target.value})}
                                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                    placeholder="State"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Pincode
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profileData.pincode}
                                                    onChange={(e) => setProfileData({...profileData, pincode: e.target.value})}
                                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                                    placeholder="Pincode"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                                    <button
                                        type="submit"
                                        className="px-8 py-3 bg-blue-900 text-white font-semibold rounded-lg hover:bg-blue-800 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
                                    >
                                        <i className="fas fa-save"></i>
                                        Save Changes
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => fetchUserProfile()}
                                        className="px-8 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* My RM Tab */}
                    {activeTab === 'myRm' && (
                        <div className="p-8">
                            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                    <i className="fas fa-user-tie text-blue-900"></i>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Regional Manager</h2>
                                    <p className="text-sm text-gray-500">Your assigned relationship manager details</p>
                                </div>
                            </div>

                            {user?.regional_manager ? (
                                <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                    <div className="flex items-start gap-6">
                                        <div className="w-20 h-20 bg-blue-900 text-white rounded-xl flex items-center justify-center text-2xl font-bold shrink-0 shadow-lg">
                                            {user.regional_manager.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="grid grid-cols-2 gap-6 flex-1">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Name</label>
                                                <p className="text-gray-900 font-semibold">{user.regional_manager.name}</p>
                                            </div>
                                            {user.regional_manager.rm_unique_id && (
                                                <div>
                                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">RM ID</label>
                                                    <p className="text-gray-800 font-mono text-sm bg-white px-3 py-1 rounded-lg inline-block">{user.regional_manager.rm_unique_id}</p>
                                                </div>
                                            )}
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Email</label>
                                                <a href={`mailto:${user.regional_manager.email}`} className="text-blue-900 hover:underline font-medium">{user.regional_manager.email}</a>
                                            </div>
                                            {user.regional_manager.mobile_number && (
                                                <div>
                                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Mobile</label>
                                                    <a href={`tel:${user.regional_manager.mobile_number}`} className="text-blue-900 hover:underline font-medium">{user.regional_manager.mobile_number}</a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-amber-50 rounded-xl p-8 border border-amber-100 text-center">
                                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <i className="fas fa-user-slash text-2xl text-amber-600"></i>
                                    </div>
                                    <p className="text-gray-800 font-semibold mb-1">No Regional Manager Assigned</p>
                                    <p className="text-gray-500 text-sm">Contact support to get assigned to a Regional Manager.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Password Tab */}
                    {activeTab === 'password' && (
                        <div className="p-8">
                            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                    <i className="fas fa-shield-alt text-blue-900"></i>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Security Settings</h2>
                                    <p className="text-sm text-gray-500">Update your password to keep your account secure</p>
                                </div>
                            </div>

                            <form onSubmit={handlePasswordChange} className="max-w-lg space-y-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Current Password <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData({...passwordData, current_password: e.target.value})}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                        placeholder="Enter your current password"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        New Password <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={passwordData.new_password}
                                        onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                        placeholder="Enter new password (min 8 characters)"
                                    />
                                    <p className="text-xs text-gray-500">Must be at least 8 characters long</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Confirm New Password <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={passwordData.new_password_confirmation}
                                        onChange={(e) => setPasswordData({...passwordData, new_password_confirmation: e.target.value})}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all"
                                        placeholder="Confirm new password"
                                    />
                                </div>

                                <div className="pt-4 border-t border-gray-100">
                                    <button
                                        type="submit"
                                        className="px-8 py-3 bg-blue-900 text-white font-semibold rounded-lg hover:bg-blue-800 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
                                    >
                                        <i className="fas fa-key"></i>
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </UserDashboardLayout>
    );
};

export default Account;
