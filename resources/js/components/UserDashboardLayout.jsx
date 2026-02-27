import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const UserDashboardLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: 'fa-th-large' },
        { path: '/dashboard/services', label: 'Services', icon: 'fa-clipboard-list' },
        { path: '/dashboard/documents', label: 'Documents', icon: 'fa-folder-open' },
        { path: '/dashboard/certificates', label: 'Certificates', icon: 'fa-award' },
        { path: '/dashboard/reports', label: 'Reports', icon: 'fa-file-alt' },
    ];

    const isActive = (path) => {
        if (path === '/dashboard') return location.pathname === path;
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex overflow-x-hidden">
            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar */}
            <aside className={`w-64 bg-white border-r border-gray-100 fixed h-full overflow-y-auto z-50 transition-all duration-300 transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3">
                        <img src="/assets/images/logo.webp" alt="Logo" className="h-10 w-auto" />
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>

                <div className="p-4">
                    {/* User Profile Summary */}
                    <div className="bg-blue-900 rounded-2xl p-4 text-white mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold text-lg">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm truncate">{user?.name}</p>
                                <p className="text-xs text-blue-200">Client Account</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="space-y-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsSidebarOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive(item.path)
                                    ? 'bg-blue-50 text-blue-900 font-semibold'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-blue-900'
                                    }`}
                            >
                                <i className={`fas ${item.icon} w-5 text-center`}></i>
                                <span className="text-sm">{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <Link
                            to="/account"
                            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
                        >
                            <i className="fas fa-user-circle w-5 text-center"></i>
                            <span className="text-sm">My Profile</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                            <i className="fas fa-sign-out-alt w-5 text-center"></i>
                            <span className="text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </div>

                <div className="mt-auto p-4">
                    <Link to="/" className="flex items-center justify-center gap-2 py-3 bg-gray-50 text-xs font-semibold text-gray-500 rounded-xl hover:bg-gray-100 transition-colors">
                        <i className="fas fa-home text-xs"></i> Back to Website
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className={`flex-1 transition-all duration-300 lg:ml-64 w-full`}>
                <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
                    <div className="flex items-center justify-between px-4 lg:px-8 py-4">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsSidebarOpen(true)}
                                className="lg:hidden w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                <i className="fas fa-bars text-xl"></i>
                            </button>
                            <div>
                                <h1 className="text-lg font-bold text-gray-800">My Dashboard</h1>
                                <p className="text-xs text-gray-500 hidden sm:block">Manage your services and documents</p>
                            </div>
                        </div>
                        <Link
                            to="/services"
                            className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors text-sm font-medium"
                        >
                            <i className="fas fa-plus"></i>
                            Apply for Service
                        </Link>
                    </div>
                </header>

                <main className="p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default UserDashboardLayout;
