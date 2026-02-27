import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const THEME = {
    blue: {
        overlay: 'bg-blue-950/40',
        active: 'bg-blue-900 text-white shadow-lg shadow-blue-900/10',
        activeIconWrap: 'bg-white/10',
        inactive: 'text-gray-500 hover:bg-blue-50 hover:text-blue-900',
        inactiveIconWrap: 'bg-gray-50 group-hover:bg-blue-100',
        inactiveIcon: 'text-gray-400 group-hover:text-blue-600',
        statusCard: 'bg-blue-50/50 border-blue-50',
        statusBubble: 'bg-blue-100',
        statusTitle: 'text-blue-800',
        statusText: 'text-blue-600',
        profileTag: 'text-blue-600',
        avatar: 'bg-blue-900 text-white shadow-blue-900/10',
    },
    emerald: {
        overlay: 'bg-emerald-950/40',
        active: 'bg-emerald-900 text-white shadow-lg shadow-emerald-900/10',
        activeIconWrap: 'bg-white/10',
        inactive: 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-900',
        inactiveIconWrap: 'bg-gray-50 group-hover:bg-emerald-100',
        inactiveIcon: 'text-gray-400 group-hover:text-emerald-600',
        statusCard: 'bg-emerald-50/50 border-emerald-50',
        statusBubble: 'bg-emerald-100',
        statusTitle: 'text-emerald-800',
        statusText: 'text-emerald-600',
        profileTag: 'text-emerald-600',
        avatar: 'bg-emerald-900 text-white shadow-emerald-900/10',
    },
};

const RoleDashboardLayout = ({
    children,
    navItems,
    dashboardPath,
    portalTitle,
    roleTag,
    sectionLabel = 'Navigation',
    statusTitle = 'Status',
    statusText = 'Active',
    theme = 'blue',
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const palette = THEME[theme] || THEME.blue;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex overflow-x-hidden font-sans">
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            <aside className={`w-64 bg-white border-r border-gray-200 fixed h-full z-50 transition-transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <Link to={dashboardPath} className="flex items-center gap-3">
                        <img src="/assets/images/logo.webp" alt="Logo" className="h-8 w-auto" />
                        <span className="font-bold text-gray-800 text-sm">{portalTitle}</span>
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400">
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className="p-4 space-y-6">
                    <div>
                        <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{sectionLabel}</p>
                        <nav className="space-y-1">
                            {navItems.map((item) => {
                                const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setIsSidebarOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors group ${isActive ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        <i className={`fas ${item.icon} text-sm ${isActive ? 'text-white' : 'text-gray-400'}`}></i>
                                        <span className="font-semibold text-sm">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{statusTitle}</p>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            <span className="text-xs font-bold text-gray-700">{statusText}</span>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 mt-auto absolute bottom-0 w-full">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors font-bold text-sm"
                    >
                        <i className="fas fa-sign-out-alt"></i>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="flex-1 lg:ml-64 w-full">
                <header className="bg-white border-b border-gray-200 sticky top-0 z-30 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsSidebarOpen(true)}
                                className="lg:hidden w-8 h-8 flex items-center justify-center text-gray-400 border border-gray-200 rounded-lg"
                            >
                                <i className="fas fa-bars"></i>
                            </button>
                            <h2 className="text-lg font-bold text-gray-800">
                                {navItems.find(item => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`))?.label || 'Dashboard'}
                            </h2>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-gray-800 leading-none">{user?.name}</p>
                                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1">{roleTag}</p>
                            </div>
                            <div className="w-10 h-10 rounded-lg bg-blue-900 flex items-center justify-center text-white font-bold shadow-sm">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="p-6 lg:p-8 max-w-[1400px] mx-auto min-h-[calc(100vh-73px)]">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default RoleDashboardLayout;
