import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchServices } from './redux/serviceSlice';
import TopBar from './components/layout/TopBar';
import Footer from './components/layout/Footer';
import QuickServicesBar from './components/layout/QuickServicesBar';
import WhatsAppButton from './components/layout/WhatsAppButton';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Cart = lazy(() => import('./pages/Cart'));
const ServiceApplication = lazy(() => import('./pages/ServiceApplication'));
const Account = lazy(() => import('./pages/Account'));
const UserDashboard = lazy(() => import('./pages/Dashboard/UserDashboard'));
const DashboardServices = lazy(() => import('./pages/Dashboard/DashboardServices'));
const DashboardDocuments = lazy(() => import('./pages/Dashboard/DashboardDocuments'));
const DashboardCertificates = lazy(() => import('./pages/Dashboard/DashboardCertificates'));
const DashboardReports = lazy(() => import('./pages/Dashboard/DashboardReports'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));

const Main = () => {
    const dispatch = useDispatch();
    const { data: servicesData, myServices } = useSelector((state) => state.services);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [activeServiceTab, setActiveServiceTab] = useState(0);
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const userDropdownRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();
    const isDashboard = location.pathname.startsWith('/dashboard');
    const isServicePage = location.pathname.startsWith('/services') || location.pathname.startsWith('/service/');
    const isMyServicesPage = location.pathname.startsWith('/my-services');
    const isAccountPage = location.pathname.startsWith('/account');
    const isAuthenticated = !!user;
    const isSuperAdmin = user?.role === 'super_admin';
    const isAccountant = user?.role === 'accountant';
    const showUserPanelLinks = !isSuperAdmin && !isAccountant;

    // Determine if we should use the user panel layout
    const useUserPanelLayout = isAuthenticated && (isDashboard || isMyServicesPage || isAccountPage);

    useEffect(() => {
        dispatch(fetchServices());
    }, [dispatch]);


    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsMenuOpen(false);
        setActiveDropdown(null);
        setUserDropdownOpen(false);
    }, [navigate]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) setUserDropdownOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const toggleDropdown = (idx) => setActiveDropdown(activeDropdown === idx ? null : idx);

    return (
        <div className="app-container">
            {!useUserPanelLayout && (
                <>
                    <TopBar />
                    <header className={`header ${isScrolled ? 'scrolled shadow-lg' : ''} bg-white sticky top-0 z-50 transition-all duration-300`}>
                        <div className="container mx-auto px-4">
                            <div className="flex items-center justify-between h-20">
                                <Link to="/" className="flex items-center gap-3">
                                    <img src="/assets/images/logo.webp" alt="K P Chaudhary & Co." className="h-14 w-auto object-contain" />
                                </Link>

                                <nav className="hidden lg:flex items-center gap-1">
                                    <Link to="/" className="px-4 py-2 text-gray-700 hover:text-blue-900 font-medium transition-colors">Home</Link>
                                    <div className="relative group h-full flex items-center" onMouseEnter={() => setActiveDropdown(0)} onMouseLeave={() => setActiveDropdown(null)}>
                                        <button className={`px-4 py-2 font-medium flex items-center gap-1 transition-colors ${activeDropdown === 0 ? 'text-blue-900 bg-blue-50/50 rounded-lg' : 'text-gray-700 hover:text-blue-900'}`}>
                                            Services <i className={`fas fa-chevron-down text-xs transition-transform duration-200 ${activeDropdown === 0 ? 'rotate-180' : ''}`}></i>
                                        </button>
                                        <div className={`absolute top-full left-1/2 -translate-x-1/2 w-[1000px] bg-white shadow-xl shadow-blue-900/10 rounded-2xl overflow-hidden transition-all duration-300 border border-gray-100/50 ${activeDropdown === 0 ? 'opacity-100 visible translate-y-2' : 'opacity-0 invisible translate-y-4'}`}>
                                            <div className="flex min-h-[450px]">
                                                <div className="w-72 bg-gray-50/50 border-r border-gray-100 py-6">
                                                    <div className="px-6 mb-4"><h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Service Categories</h3></div>
                                                    <div className="flex flex-col">
                                                        {Array.isArray(servicesData) && servicesData.map((category, idx) => (
                                                            <button key={idx} onMouseEnter={() => setActiveServiceTab(idx)}
                                                                className={`px-6 py-3.5 text-left flex items-center justify-between group/tab transition-all duration-200 ${activeServiceTab === idx ? 'bg-white text-blue-900 border-l-4 border-amber-500 shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-blue-800 border-l-4 border-transparent'}`}>
                                                                <div className="flex items-center gap-3">
                                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${activeServiceTab === idx ? 'bg-blue-50 text-blue-600' : 'bg-gray-200/50 text-gray-400 group-hover/tab:bg-blue-50 group-hover/tab:text-blue-600'}`}>
                                                                        <i className={`fas ${category.icon} text-sm`}></i>
                                                                    </div>
                                                                    <span className="font-semibold text-[13px]">{category.category}</span>
                                                                </div>
                                                                <i className={`fas fa-chevron-right text-xs transition-all ${activeServiceTab === idx ? 'text-amber-500 opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`}></i>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex-1 p-8 bg-white relative">
                                                    {Array.isArray(servicesData) && servicesData[activeServiceTab] && (
                                                        <div className="animate-fadeIn">
                                                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                                                                <div>
                                                                    <h3 className="text-xl font-bold text-blue-900 mb-1 flex items-center gap-2">
                                                                        {servicesData[activeServiceTab].category}
                                                                        <span className="text-xs font-normal text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">{servicesData[activeServiceTab].services.length} Services</span>
                                                                    </h3>
                                                                    <p className="text-sm text-gray-500">Explore our professional services in this category</p>
                                                                </div>
                                                                <Link to="/services" className="text-sm font-semibold text-amber-500 hover:text-amber-600 flex items-center gap-1 transition-colors group/link">View All <i className="fas fa-arrow-right text-xs transition-transform group-hover/link:translate-x-1"></i></Link>
                                                            </div>
                                                            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                                                                {servicesData[activeServiceTab].services.map((service, sIdx) => (
                                                                    <Link key={sIdx} to={service.link || `/service/${service.slug}`} className="group/item flex items-start gap-3 p-3 rounded-xl hover:bg-blue-50/30 transition-all duration-200 border border-transparent hover:border-blue-50">
                                                                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-300 group-hover/item:bg-amber-500 transition-colors"></div>
                                                                        <div>
                                                                            <h4 className="text-sm font-bold text-gray-700 group-hover/item:text-blue-900 transition-colors mb-0.5">{service.name}</h4>
                                                                            <p className="text-xs text-gray-400 line-clamp-1 group-hover/item:text-blue-400/80 transition-colors">{service.short_description || 'Expert financial solutions'}</p>
                                                                        </div>
                                                                        <i className="fas fa-external-link-alt text-[10px] text-gray-300 ml-auto opacity-0 group-hover/item:opacity-100 transition-opacity mt-1"></i>
                                                                    </Link>
                                                                ))}
                                                            </div>
                                                            <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-transparent rounded-xl border border-blue-50 flex items-center justify-between">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-blue-600"><i className="fas fa-headset"></i></div>
                                                                    <div>
                                                                        <h5 className="text-sm font-bold text-blue-900">Need specific help with {servicesData[activeServiceTab].category}?</h5>
                                                                        <p className="text-xs text-gray-500">Our experts are ready to assist you.</p>
                                                                    </div>
                                                                </div>
                                                                <Link to="/contact" className="px-4 py-2 bg-blue-900 text-white text-xs font-bold rounded-lg hover:bg-amber-500 transition-colors shadow-lg shadow-blue-900/10">Get Consultation</Link>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <Link to="/about" className="px-4 py-2 text-gray-700 hover:text-blue-900 font-medium transition-colors">About</Link>
                                    <Link to="/contact" className="px-4 py-2 text-gray-700 hover:text-blue-900 font-medium transition-colors">Contact</Link>
                                </nav>

                                <div className="hidden lg:flex items-center gap-4">
                                    <a href="tel:+917949181200" className="w-10 h-10 bg-gray-100 hover:bg-blue-900 hover:text-white rounded-full flex items-center justify-center transition-all" title="Call Us"><i className="fas fa-phone"></i></a>
                                    <a href="mailto:contact@cakpchaudhary.com" className="w-10 h-10 bg-gray-100 hover:bg-blue-900 hover:text-white rounded-full flex items-center justify-center transition-all" title="Email Us"><i className="fas fa-envelope"></i></a>
                                    <a href="https://wa.me/918401626032" className="w-10 h-10 bg-gray-100 hover:bg-green-500 hover:text-white rounded-full flex items-center justify-center transition-all" title="WhatsApp"><i className="fab fa-whatsapp"></i></a>
                                    <div className="flex items-center border-l border-gray-200 pl-6 ml-2 gap-2" ref={userDropdownRef}>
                                        {user ? (
                                            <div className="relative">
                                                <button onClick={() => setUserDropdownOpen(!userDropdownOpen)} className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${userDropdownOpen ? 'bg-blue-50 ring-1 ring-blue-100' : 'hover:bg-gray-50'}`}>
                                                    <div className="w-10 h-10 bg-blue-900 text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">{user.name?.charAt(0).toUpperCase()}</div>
                                                    <div className="text-left hidden xl:block">
                                                        <p className="text-sm font-semibold text-gray-800 leading-tight">{user.name}</p>
                                                        <p className="text-xs text-gray-500">{user.role?.replace('_', ' ')}</p>
                                                    </div>
                                                    <i className={`fas fa-chevron-down text-gray-400 text-xs transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`}></i>
                                                </button>
                                                <div className={`absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 transition-all duration-200 ${userDropdownOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                                                    <div className="px-4 py-3 border-b border-gray-100">
                                                        <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
                                                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                                    </div>
                                                    <div className="py-2">
                                                        {isSuperAdmin && (
                                                            <Link to="/admin/dashboard" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors">
                                                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center"><i className="fas fa-chart-line text-blue-600 text-sm"></i></div>
                                                                <span className="text-sm font-medium">Admin Dashboard</span>
                                                            </Link>
                                                        )}
                                                        {isAccountant && (
                                                            <Link to="/accountant/dashboard" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-emerald-50 hover:text-emerald-900 transition-colors">
                                                                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center"><i className="fas fa-calculator text-emerald-600 text-sm"></i></div>
                                                                <span className="text-sm font-medium">Accountant Dashboard</span>
                                                            </Link>
                                                        )}
                                                        {showUserPanelLinks && (
                                                            <>
                                                                <Link to="/dashboard" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors">
                                                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center"><i className="fas fa-th-large text-blue-600 text-sm"></i></div>
                                                                    <span className="text-sm font-medium">My Dashboard</span>
                                                                </Link>
                                                                <Link to="/dashboard/services" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors">
                                                                    <div className="relative w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                                                                        <i className="fas fa-clipboard-list text-amber-600 text-sm"></i>
                                                                        {myServices?.length > 0 && <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-blue-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{myServices.length}</span>}
                                                                    </div>
                                                                    <span className="text-sm font-medium">My Services</span>
                                                                </Link>
                                                                <Link to="/account" onClick={() => setUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors">
                                                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center"><i className="fas fa-user text-blue-600 text-sm"></i></div>
                                                                    <span className="text-sm font-medium">My Account</span>
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="border-t border-gray-100 pt-2">
                                                        <button onClick={() => { setUserDropdownOpen(false); handleLogout(); }} className="flex items-center gap-3 px-4 py-2.5 w-full text-red-600 hover:bg-red-50 transition-colors">
                                                            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center"><i className="fas fa-sign-out-alt text-red-500 text-sm"></i></div>
                                                            <span className="text-sm font-medium">Logout</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <Link to="/login" className="px-5 py-2 border border-blue-900 text-blue-900 hover:bg-blue-900 hover:text-white rounded-lg font-medium transition-all">Login</Link>
                                                <Link to="/register" className="px-5 py-2 bg-blue-900 text-white hover:bg-amber-500 rounded-lg font-medium transition-all">Get Started</Link>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <button className="lg:hidden w-10 h-10 flex flex-col justify-center items-center gap-1.5" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Menu">
                                    <span className={`w-6 h-0.5 bg-gray-800 transition-all ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                                    <span className={`w-6 h-0.5 bg-gray-800 transition-all ${isMenuOpen ? 'opacity-0' : ''}`}></span>
                                    <span className={`w-6 h-0.5 bg-gray-800 transition-all ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                                </button>
                            </div>
                        </div>

                        <div className={`lg:hidden bg-white border-t transition-all duration-300 ${isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                            <div className="container mx-auto px-4 py-4">
                                <nav className="flex flex-col gap-2">
                                    <Link to="/" className="px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium">Home</Link>
                                    <div>
                                        <button onClick={() => toggleDropdown(0)} className="w-full px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium flex items-center justify-between">
                                            Services <i className={`fas fa-chevron-down transition-transform ${activeDropdown === 0 ? 'rotate-180' : ''}`}></i>
                                        </button>
                                        <div className={`overflow-hidden transition-all ${activeDropdown === 0 ? 'max-h-[600px] overflow-y-auto' : 'max-h-0'}`}>
                                            {Array.isArray(servicesData) && servicesData.map((category, catIdx) => (
                                                <div key={catIdx} className="px-4 py-3 border-l-2 border-amber-500 ml-4 my-2">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <i className={`fas ${category.icon} text-amber-500 text-sm`}></i>
                                                        <h4 className="text-blue-900 font-bold text-sm">{category.category}</h4>
                                                    </div>
                                                    <ul className="space-y-1 pl-2">
                                                        {category.services.map((service, sIdx) => (
                                                            <li key={sIdx}>
                                                                <Link to={service.link || `/service/${service.slug}`} className="text-gray-600 hover:text-blue-900 text-xs py-1 block">{service.name}</Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <Link to="/about" className="px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium">About</Link>
                                    <Link to="/contact" className="px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium">Contact</Link>
                                    <div className="border-t border-gray-100 pt-4 mt-2">
                                        {user ? (
                                            <div className="space-y-2">
                                                <div className="px-4 py-2 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-900 font-bold">{user.name?.charAt(0).toUpperCase()}</div>
                                                    <span className="text-gray-700 font-semibold">Hello, {user.name}</span>
                                                </div>
                                                <div className="bg-gray-50 rounded-xl p-2 space-y-1">
                                                    {isSuperAdmin && (
                                                        <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors shadow-sm">
                                                            <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center"><i className="fas fa-chart-line text-blue-600"></i></div>
                                                            <span>Admin Dashboard</span>
                                                        </Link>
                                                    )}
                                                    {isAccountant && (
                                                        <Link to="/accountant/dashboard" className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-900 transition-colors shadow-sm">
                                                            <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center"><i className="fas fa-calculator text-emerald-600"></i></div>
                                                            <span>Accountant Dashboard</span>
                                                        </Link>
                                                    )}
                                                    {showUserPanelLinks && (
                                                        <>
                                                            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors shadow-sm">
                                                                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center"><i className="fas fa-th-large text-blue-600"></i></div>
                                                                <span>My Dashboard</span>
                                                            </Link>
                                                            <Link to="/dashboard/services" className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors shadow-sm">
                                                                <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center"><i className="fas fa-clipboard-list text-amber-600"></i></div>
                                                                <span>My Services</span>
                                                                {myServices?.length > 0 && <span className="ml-auto bg-blue-900 text-white text-xs font-bold px-2 py-0.5 rounded-full">{myServices.length}</span>}
                                                            </Link>
                                                            <Link to="/account" className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-900 transition-colors shadow-sm">
                                                                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center"><i className="fas fa-user text-blue-600"></i></div>
                                                                <span>My Account</span>
                                                            </Link>
                                                        </>
                                                    )}
                                                </div>
                                                <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-red-200 text-red-600 hover:bg-red-500 hover:text-white hover:border-red-500 rounded-xl font-semibold transition-all">
                                                    <i className="fas fa-sign-out-alt"></i> Logout
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-3">
                                                <Link to="/login" className="flex-1 px-4 py-3 border border-blue-900 text-blue-900 rounded-lg font-medium text-center">Login</Link>
                                                <Link to="/register" className="flex-1 px-4 py-3 bg-blue-900 text-white rounded-lg font-medium text-center">Get Started</Link>
                                            </div>
                                        )}
                                    </div>
                                </nav>
                            </div>
                        </div>
                    </header>
                    <QuickServicesBar />
                </>
            )}

            <main className="min-h-screen">
                <Suspense fallback={<div className="container mx-auto px-4 py-10 text-sm text-gray-500">Loading...</div>}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/services" element={<Home />} />
                        <Route path="/service/:slug" element={<ServiceDetail />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/apply-service" element={<ServiceApplication />} />
                        <Route path="/service-application" element={<ServiceApplication />} />
                        <Route path="/my-services" element={<DashboardServices />} />
                        <Route path="/account" element={<Account />} />
                        <Route path="/dashboard" element={<UserDashboard />} />
                        <Route path="/dashboard/services" element={<DashboardServices />} />
                        <Route path="/dashboard/documents" element={<DashboardDocuments />} />
                        <Route path="/dashboard/certificates" element={<DashboardCertificates />} />
                        <Route path="/dashboard/reports" element={<DashboardReports />} />
                        <Route path="/payment-success" element={<PaymentSuccess />} />
                    </Routes>
                </Suspense>
            </main>

            {!useUserPanelLayout && (
                <>
                    <Footer />
                    <WhatsAppButton />
                </>
            )}
        </div>
    );
};

export default Main;
