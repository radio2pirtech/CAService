import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const AdminLayout = ({ children }) => {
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
        { path: '/admin/dashboard', label: 'Dashboard', icon: 'fa-th-large' },
        { path: '/admin/users', label: 'Users', icon: 'fa-users' },
        { path: '/admin/regional-managers', label: 'Regional Managers', icon: 'fa-user-tie' },
        { path: '/admin/accountants', label: 'Accountants', icon: 'fa-calculator' },
        { path: '/admin/categories', label: 'Categories', icon: 'fa-folder' },
        { path: '/admin/services', label: 'Services', icon: 'fa-briefcase' },
        { path: '/admin/enquiries', label: 'Enquiries', icon: 'fa-envelope-open' },
        { path: '/admin/service-applications', label: 'Applications', icon: 'fa-clipboard-check' },
    ];

    const isActive = (path) => {
        if (path === '/admin/dashboard') return location.pathname === path;
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex overflow-x-hidden">
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            <aside className={`w-64 bg-white border-r border-gray-100 fixed h-full overflow-y-auto z-50 transition-all duration-300 transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} shadow-sm flex flex-col`}>
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <Link to="/admin/dashboard" className="flex items-center gap-3 transition-opacity hover:opacity-80">
                        <img src="/assets/images/logo.webp" alt="K P Chaudhary & Co." className="h-10 w-auto" />
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-gray-600">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>

                <div className="p-4 px-6 mb-2">
                    <Link
                        to="/"
                        className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-100 text-gray-600 hover:text-blue-900 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                        <i className="fas fa-external-link-alt text-xs"></i>
                        Back to Website
                    </Link>
                </div>

                <div className="mx-4 mt-2 rounded-xl bg-gradient-to-br from-blue-900 to-blue-800 text-white p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold text-lg shrink-0">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{user?.name}</p>
                            <p className="text-[10px] text-blue-200 truncate">super admin</p>
                        </div>
                    </div>
                </div>

                <nav className="p-4 space-y-1 mt-2 flex-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsSidebarOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive(item.path)
                                ? 'bg-blue-50 text-blue-900 font-semibold shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-blue-900'
                                }`}
                        >
                            <i className={`fas ${item.icon} w-5 text-center`}></i>
                            <span className="text-sm">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-100 space-y-1">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    >
                        <i className="fas fa-sign-out-alt w-5 text-center"></i>
                        <span className="text-sm font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            <div className={`flex-1 transition-all duration-300 lg:ml-64 w-full`}>
                <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-30">
                    <div className="flex items-center justify-between px-4 lg:px-8 py-4">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsSidebarOpen(true)}
                                className="lg:hidden w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                <i className="fas fa-bars text-xl"></i>
                            </button>
                            <div>
                                <h1 className="text-lg lg:text-xl font-black text-gray-900 tracking-tight">
                                    <Link to="/admin/dashboard" className="hover:text-blue-900 transition-colors">
                                        {navItems.find(item => isActive(item.path))?.label || 'Dashboard'}
                                    </Link>
                                </h1>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hidden sm:block">Control Center</p>
                            </div>
                        </div>
                        <Link
                            to="/admin/services/create"
                            className="flex items-center gap-2 px-3 lg:px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors text-xs lg:text-sm font-medium shrink-0"
                        >
                            <i className="fas fa-plus"></i>
                            <span className="hidden xs:inline">Add Service</span>
                            <span className="xs:hidden">Add</span>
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

export default AdminLayout;
