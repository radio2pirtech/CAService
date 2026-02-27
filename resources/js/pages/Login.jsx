import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    // Tab state: 'email' or 'mobile'
    const [loginMethod, setLoginMethod] = useState('email');

    // Email/Password state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Mobile/OTP state - Custom country dropdown + plain input
    const [phone, setPhone] = useState(''); // Local phone number only (without country code)
    const [dialCode, setDialCode] = useState('91'); // Default to India
    const [countryIso, setCountryIso] = useState('in'); // For flag display
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);

    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Common countries with dial codes for the dropdown
    const COUNTRIES = [
        { iso: 'in', name: 'India', dialCode: '91', flag: 'https://flagcdn.com/24x18/in.png' },
        { iso: 'us', name: 'United States', dialCode: '1', flag: 'https://flagcdn.com/24x18/us.png' },
        { iso: 'gb', name: 'United Kingdom', dialCode: '44', flag: 'https://flagcdn.com/24x18/gb.png' },
        { iso: 'ae', name: 'UAE', dialCode: '971', flag: 'https://flagcdn.com/24x18/ae.png' },
        { iso: 'sa', name: 'Saudi Arabia', dialCode: '966', flag: 'https://flagcdn.com/24x18/sa.png' },
        { iso: 'kw', name: 'Kuwait', dialCode: '965', flag: 'https://flagcdn.com/24x18/kw.png' },
        { iso: 'qa', name: 'Qatar', dialCode: '974', flag: 'https://flagcdn.com/24x18/qa.png' },
    ];

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Handle country selection
    const handleCountrySelect = (country) => {
        setDialCode(country.dialCode);
        setCountryIso(country.iso);
        setShowCountryDropdown(false);
    };

    // Handle phone input change - only local number
    const handlePhoneChange = (e) => {
        // Remove any non-digit characters and store only local number
        const localNumber = e.target.value.replace(/\D/g, '');
        setPhone(localNumber);
    };

    // Send OTP to mobile
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setOtpLoading(true);
        setError('');

        if (!phone || phone.length < 5) {
            setError('Please enter a valid mobile number');
            setOtpLoading(false);
            return;
        }

        try {
            // Combine dial code and local phone number for API
            const fullMobile = '+' + dialCode + phone;
            const response = await axios.post('/api/user/send-login-otp', { mobile_number: fullMobile });
            setOtpSent(true);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
        } finally {
            setOtpLoading(false);
        }
    };

    // Login with OTP
    const handleOtpLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Combine dial code and local phone number for API
            const fullMobile = '+' + dialCode + phone;
            const response = await axios.post('/api/user/login-with-mobile', {
                mobile_number: fullMobile,
                otp: otp
            });
            const { user, token } = response.data.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            if (user.role === 'super_admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Login with email/password
    const handleEmailLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/api/user/login', { email, password });
            const { user, token } = response.data.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            if (user.role === 'super_admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = loginMethod === 'mobile' ? (otpSent ? handleOtpLogin : handleSendOtp) : handleEmailLogin;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
            {/* Background Pattern */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute top-20 left-20 w-72 h-72 bg-amber-500/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
            </div>

            <div className="relative w-full max-w-5xl flex flex-col md:flex-row bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden">
                {/* Left Side - Image & Info */}
                <div className="md:w-1/2 relative overflow-hidden">
                    {/* Background Image */}
                    <div className="absolute inset-0">
                        <img
                            src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&auto=format&fit=crop"
                            alt="Business Office"
                            className="w-full h-full object-cover"
                        />
                        {/* Dark Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-blue-800/85 to-indigo-900/90"></div>
                    </div>

                    {/* Pattern Overlay */}
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

                    <div className="relative z-10 p-12 text-white flex flex-col justify-between h-full min-h-[400px] md:min-h-[600px]">
                        <div>
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                    <i className="fas fa-chart-line text-2xl"></i>
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold">K P CHAUDHARY</h1>
                                    <p className="text-xs text-blue-200">& CO. | Chartered Accountants</p>
                                </div>
                            </div>

                            <h2 className="text-4xl font-bold mb-4">Welcome Back!</h2>
                            <p className="text-blue-100 text-lg leading-relaxed">
                                Sign in to access your account and explore our comprehensive financial and business advisory services.
                            </p>
                        </div>

                        <div>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex -space-x-3">
                                    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop" alt="Client" className="w-10 h-10 rounded-full object-cover border-2 border-blue-900" />
                                    <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop" alt="Client" className="w-10 h-10 rounded-full object-cover border-2 border-blue-900" />
                                    <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop" alt="Client" className="w-10 h-10 rounded-full object-cover border-2 border-blue-900" />
                                </div>
                                <span className="text-sm text-blue-200">Join 500+ satisfied clients</span>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                    <i className="fas fa-check-circle text-amber-400"></i>
                                    <span>Expert Financial Advisory</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <i className="fas fa-check-circle text-amber-400"></i>
                                    <span>GST & Tax Compliance</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <i className="fas fa-check-circle text-amber-400"></i>
                                    <span>Project Finance & Loans</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="md:w-1/2 p-8 md:p-12">
                    <div className="max-w-sm mx-auto">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Login</h2>
                            <p className="text-gray-500">Enter your credentials to access your account</p>
                        </div>

                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6 text-sm flex items-center gap-2">
                                <i className="fas fa-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        {/* Login Method Tabs */}
                        <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
                            <button
                                type="button"
                                onClick={() => { setLoginMethod('email'); setError(''); setOtpSent(false); }}
                                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${loginMethod === 'email'
                                        ? 'bg-white text-blue-900 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-800'
                                    }`}
                            >
                                <i className="fas fa-envelope mr-2"></i>Email
                            </button>
                            <button
                                type="button"
                                onClick={() => { setLoginMethod('mobile'); setError(''); setOtpSent(false); }}
                                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${loginMethod === 'mobile'
                                        ? 'bg-white text-blue-900 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-800'
                                    }`}
                            >
                                <i className="fas fa-mobile-alt mr-2"></i>Mobile OTP
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {loginMethod === 'email' ? (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                                                placeholder="name@company.com"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full pl-12 pr-12 py-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                                                placeholder="Enter your password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-900 focus:ring-blue-900" />
                                            <span className="text-gray-600">Remember me</span>
                                        </label>
                                        <Link to="/forgot-password" className="text-blue-900 font-semibold hover:underline">
                                            Forgot password?
                                        </Link>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {!otpSent ? (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Mobile Number
                                            </label>
                                            <div className="flex gap-2">
                                                <div className="relative">
                                                    {/* Country Dropdown */}
                                                    <div
                                                        className="absolute left-0 top-0 bottom-0 w-16 flex items-center justify-center border-r border-gray-200 rounded-l-xl bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                                                    >
                                                        <img
                                                            src={`https://flagcdn.com/24x18/${countryIso.toLowerCase()}.png`}
                                                            alt={`${countryIso} flag`}
                                                            className="w-6 h-4 object-contain"
                                                        />
                                                        <i className="fas fa-chevron-down text-xs text-gray-400 ml-1"></i>
                                                    </div>

                                                    {/* Country Dropdown Menu */}
                                                    {showCountryDropdown && (
                                                        <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-y-auto max-h-64">
                                                            {COUNTRIES.map((country) => (
                                                                <div
                                                                    key={country.iso}
                                                                    className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 cursor-pointer transition-colors"
                                                                    onClick={() => handleCountrySelect(country)}
                                                                >
                                                                    <img
                                                                        src={country.flag}
                                                                        alt={country.name}
                                                                        className="w-5 h-3 object-contain"
                                                                    />
                                                                    <span className="flex-1 text-sm font-medium text-gray-700">{country.name}</span>
                                                                    <span className="text-xs text-gray-500">+{country.dialCode}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Mobile Number Input */}
                                                    <input
                                                        type="text"
                                                        value={phone}
                                                        onChange={handlePhoneChange}
                                                        className="w-full pl-18 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                                                        placeholder="Enter mobile number"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2">
                                                OTP will be sent to your registered mobile number
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="text-center mb-4">
                                                <p className="text-sm text-gray-600">
                                                    OTP sent to <span className="font-semibold text-blue-900">+{dialCode} {phone}</span>
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => setOtpSent(false)}
                                                    className="text-xs text-blue-600 hover:underline mt-1"
                                                >
                                                    Change number
                                                </button>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Enter OTP
                                                </label>
                                                <div className="relative">
                                                    <i className="fas fa-key absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                                    <input
                                                        type="text"
                                                        value={otp}
                                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                                        className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white text-center text-lg tracking-widest"
                                                        placeholder="123456"
                                                        maxLength={6}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 text-center">
                                                OTP will be sent to your mobile via SMS
                                            </p>
                                        </>
                                    )}
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={loading || (loginMethod === 'mobile' && otpLoading)}
                                className="w-full bg-gradient-to-r from-blue-900 to-blue-800 hover:from-blue-800 hover:to-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading || otpLoading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        {otpSent ? 'Verifying...' : 'Sending OTP...'}
                                    </>
                                ) : (
                                    <>
                                        {loginMethod === 'mobile' ? (otpSent ? 'Login with OTP' : 'Send OTP') : 'Sign In'}
                                        <i className="fas fa-arrow-right"></i>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-gray-600">
                                Don't have an account?{' '}
                                <Link to="/register" className="text-blue-900 font-bold hover:underline">
                                    Create Account
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
