import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

// Common countries with dial codes for the dropdown
const COUNTRIES = [
    { iso: 'in', name: 'India', dialCode: '91', flag: 'https://flagcdn.com/24x18/in.png' },
    { iso: 'us', name: 'United States', dialCode: '1', flag: 'https://flagcdn.com/24x18/us.png' },
    { iso: 'gb', name: 'United Kingdom', dialCode: '44', flag: 'https://flagcdn.com/24x18/gb.png' },
    { iso: 'au', name: 'Australia', dialCode: '61', flag: 'https://flagcdn.com/24x18/au.png' },
    { iso: 'ca', name: 'Canada', dialCode: '1', flag: 'https://flagcdn.com/24x18/ca.png' },
    { iso: 'de', name: 'Germany', dialCode: '49', flag: 'https://flagcdn.com/24x18/de.png' },
    { iso: 'fr', name: 'France', dialCode: '33', flag: 'https://flagcdn.com/24x18/fr.png' },
    { iso: 'jp', name: 'Japan', dialCode: '81', flag: 'https://flagcdn.com/24x18/jp.png' },
    { iso: 'sg', name: 'Singapore', dialCode: '65', flag: 'https://flagcdn.com/24x18/sg.png' },
    { iso: 'ae', name: 'United Arab Emirates', dialCode: '971', flag: 'https://flagcdn.com/24x18/ae.png' },
];

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile_number: '', // Will store only the local part for display
        dial_code: '91',   // Store dial code separately
        country_iso: 'in', // Store ISO for flag display
        password: '',
        password_confirmation: '',
        referral_code: '',
        rm_id: ''
    });
    const [verification, setVerification] = useState({
        emailSent: false,
        emailVerified: false,
        emailOtp: '',
        mobileSent: false,
        mobileVerified: false,
        mobileOtp: '',
        loading: { email: false, mobile: false, verify: false }
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const navigate = useNavigate();

    const handleCountrySelect = (country) => {
        setFormData({
            ...formData,
            country_iso: country.iso,
            dial_code: country.dialCode
        });
        setShowCountryDropdown(false);
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error when user types
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Full name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (!formData.mobile_number || formData.mobile_number.length < 5) { // Changed from < 10 to < 5
            newErrors.mobile_number = 'Please enter a valid mobile number';
        }

        if (!verification.emailVerified) {
            newErrors.email = 'Please verify your email address';
        }

        if (!verification.mobileVerified) {
            newErrors.mobile_number = 'Please verify your mobile number';
        }

        if (formData.password !== formData.password_confirmation) {
            newErrors.password_confirmation = 'Passwords do not match';
        }

        if (!agreedToTerms) {
            newErrors.terms = 'You must agree to the terms and conditions';
        }

        return newErrors;
    };

    const sendOtp = async (type) => {
        // Combine dial_code and local mobile_number for API calls
        let value = type === 'email' ? formData.email : formData.dial_code + formData.mobile_number;
        if (type === 'mobile' && value && !value.startsWith('+')) {
            value = '+' + value;
        }

        if (!value) {
            setErrors({ ...errors, [type === 'email' ? 'email' : 'mobile_number']: `${type.charAt(0).toUpperCase() + type.slice(1)} is required` });
            return;
        }

        setVerification(prev => ({ ...prev, loading: { ...prev.loading, [type]: true } }));
        try {
            const response = await axios.post('/api/user/send-otp', { type, value });
            setVerification(prev => ({ ...prev, [`${type}Sent`]: true, [`${type}Otp`]: '' }));
            // Note: Don't auto-fill OTP - user must type it manually
        } catch (err) {
            setErrors({ ...errors, [type === 'email' ? 'email' : 'mobile_number']: err.response?.data?.message || 'Failed to send OTP' });
        } finally {
            setVerification(prev => ({ ...prev, loading: { ...prev.loading, [type]: false } }));
        }
    };

    const verifyOtp = async (type) => {
        // Combine dial_code and local mobile_number for API calls
        let value = type === 'email' ? formData.email : formData.dial_code + formData.mobile_number;
        if (type === 'mobile' && value && !value.startsWith('+')) {
            value = '+' + value;
        }

        const otp = verification[`${type}Otp`];

        if (!otp) return;

        setVerification(prev => ({ ...prev, loading: { ...prev.loading, verify: true } }));
        try {
            const response = await axios.post('/api/user/verify-otp', { type, value, otp });
            if (response.data.success) {
                setVerification(prev => ({ ...prev, [`${type}Verified`]: true }));
                // Clear error for this field
                const newErrors = { ...errors };
                delete newErrors[type === 'email' ? 'email' : 'mobile_number'];
                setErrors(newErrors);
            }
        } catch (err) {
            setErrors({ ...errors, [type === 'email' ? 'email' : 'mobile_number']: 'Invalid OTP' });
        } finally {
            setVerification(prev => ({ ...prev, loading: { ...prev.loading, verify: false } }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        setErrors({});

        // Prepare data for submission: combine dial_code and local mobile_number
        const fullMobile = '+' + formData.dial_code + formData.mobile_number;

        const submissionData = {
            ...formData,
            mobile_number: fullMobile
        };

        try {
            const response = await axios.post('/api/user/register', submissionData);
            const { user, token } = response.data.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            navigate('/');
        } catch (err) {
            setErrors(err.response?.data?.errors || { message: err.response?.data?.message || 'Registration failed. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
            {/* Background Pattern */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute top-20 right-20 w-72 h-72 bg-amber-500/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
            </div>

            <div className="relative w-full max-w-5xl flex flex-col md:flex-row bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden">
                {/* Left Side - Form */}
                <div className="md:w-1/2 p-8 md:p-12 order-2 md:order-1">
                    <div className="max-w-sm mx-auto">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
                            <p className="text-gray-500">Join us for expert financial services</p>
                        </div>

                        {errors.message && (
                            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-6 text-sm flex items-center gap-2">
                                <i className="fas fa-exclamation-circle"></i>
                                {errors.message}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className={`w-full pl-12 pr-4 py-3.5 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                                        placeholder="John Doe"
                                    />
                                </div>
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Email Address
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                        <input
                                            type="email"
                                            name="email"
                                            disabled={verification.emailVerified}
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={`w-full pl-12 pr-4 py-3.5 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white ${errors.email ? 'border-red-300' : 'border-gray-200'} ${verification.emailVerified ? 'bg-green-50' : ''}`}
                                            placeholder="name@company.com"
                                        />
                                        {verification.emailVerified && (
                                            <i className="fas fa-check-circle absolute right-4 top-1/2 -translate-y-1/2 text-green-500"></i>
                                        )}
                                    </div>
                                    {!verification.emailVerified && (
                                        <button
                                            type="button"
                                            onClick={() => sendOtp('email')}
                                            disabled={verification.loading.email}
                                            className="px-4 py-2 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 min-w-20"
                                        >
                                            {verification.loading.email ? '...' : verification.emailSent ? 'Resend' : 'Verify'}
                                        </button>
                                    )}
                                </div>
                                {verification.emailSent && !verification.emailVerified && (
                                    <div className="mt-2 flex gap-2">
                                        <input
                                            type="text"
                                            maxLength="6"
                                            placeholder="Enter 6-digit OTP"
                                            value={verification.emailOtp}
                                            onChange={(e) => setVerification({ ...verification, emailOtp: e.target.value })}
                                            className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => verifyOtp('email')}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700"
                                        >
                                            Verify OTP
                                        </button>
                                    </div>
                                )}
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Mobile Number
                                </label>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <div className="relative">
                                            {/* Country Dropdown */}
                                            <div
                                                className="absolute left-0 top-0 bottom-0 w-16 flex items-center justify-center border-r border-gray-200 rounded-l-xl bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                                                onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                                            >
                                                <img
                                                    src={`https://flagcdn.com/24x18/${formData.country_iso.toLowerCase()}.png`}
                                                    alt={`${formData.country_iso} flag`}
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
                                                name="mobile_number"
                                                value={formData.mobile_number}
                                                onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value.replace(/[^\d]/g, '') })}
                                                disabled={verification.mobileVerified}
                                                className={`w-full pl-18 pr-4 py-3.5 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white ${errors.mobile_number ? 'border-red-300' : 'border-gray-200'} ${verification.mobileVerified ? 'bg-green-50' : ''}`}
                                                placeholder="Enter mobile number"
                                                required
                                            />
                                            {verification.mobileVerified && (
                                                <i className="fas fa-check-circle absolute right-4 top-1/2 -translate-y-1/2 text-green-500"></i>
                                            )}
                                        </div>
                                    </div>
                                    {!verification.mobileVerified && (
                                        <button
                                            type="button"
                                            onClick={() => sendOtp('mobile')}
                                            disabled={verification.loading.mobile}
                                            className="px-4 py-2 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 min-w-20"
                                        >
                                            {verification.loading.mobile ? '...' : verification.mobileSent ? 'Resend' : 'Verify'}
                                        </button>
                                    )}
                                </div>
                                {verification.mobileSent && !verification.mobileVerified && (
                                    <div className="mt-2 flex gap-2">
                                        <input
                                            type="text"
                                            maxLength="6"
                                            placeholder="Enter 6-digit OTP"
                                            value={verification.mobileOtp}
                                            onChange={(e) => setVerification({ ...verification, mobileOtp: e.target.value })}
                                            className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => verifyOtp('mobile')}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700"
                                        >
                                            Verify OTP
                                        </button>
                                    </div>
                                )}
                                {errors.mobile_number && <p className="text-red-500 text-xs mt-1">{errors.mobile_number}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={`w-full pl-12 pr-12 py-3.5 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white ${errors.password ? 'border-red-300' : 'border-gray-200'}`}
                                        placeholder="Min. 8 characters"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="password_confirmation"
                                        value={formData.password_confirmation}
                                        onChange={handleChange}
                                        className={`w-full pl-12 pr-12 py-3.5 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white ${errors.password_confirmation ? 'border-red-300' : 'border-gray-200'}`}
                                        placeholder="Confirm your password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                                {errors.password_confirmation && <p className="text-red-500 text-xs mt-1">{errors.password_confirmation}</p>}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Referral Code (Optional)
                                    </label>
                                    <div className="relative">
                                        <i className="fas fa-ticket-alt absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                        <input
                                            type="text"
                                            name="referral_code"
                                            value={formData.referral_code}
                                            onChange={handleChange}
                                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                                            placeholder="REF123"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        RM ID (Optional)
                                    </label>
                                    <div className="relative">
                                        <i className="fas fa-id-badge absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                        <input
                                            type="text"
                                            name="rm_id"
                                            value={formData.rm_id}
                                            onChange={handleChange}
                                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all bg-gray-50 focus:bg-white"
                                            placeholder="RM001"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start gap-2">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    checked={agreedToTerms}
                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                    className="w-4 h-4 mt-0.5 rounded border-gray-300 text-blue-900 focus:ring-blue-900"
                                />
                                <label htmlFor="terms" className="text-sm text-gray-600">
                                    I agree to the{' '}
                                    <Link to="/terms" className="text-blue-900 font-semibold hover:underline">Terms of Service</Link>
                                    {' '}and{' '}
                                    <Link to="/privacy" className="text-blue-900 font-semibold hover:underline">Privacy Policy</Link>
                                </label>
                            </div>
                            {errors.terms && <p className="text-red-500 text-xs">{errors.terms}</p>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-blue-900 to-blue-800 hover:from-blue-800 hover:to-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                            >
                                {loading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <i className="fas fa-user-plus"></i>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-gray-600">
                                Already have an account?{' '}
                                <Link to="/login" className="text-blue-900 font-bold hover:underline">
                                    Login
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Side - Image & Info */}
                <div className="md:w-1/2 relative overflow-hidden p-12 text-white flex flex-col justify-between order-1 md:order-2 min-h-[400px] md:min-h-[600px]">
                    {/* Background Image */}
                    <div className="absolute inset-0">
                        <img
                            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&auto=format&fit=crop"
                            alt="Business Office Team"
                            className="w-full h-full object-cover"
                        />
                        {/* Dark Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-blue-800/85 to-indigo-900/90"></div>
                    </div>

                    {/* Pattern Overlay */}
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                <i className="fas fa-chart-line text-2xl"></i>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">K P CHAUDHARY</h1>
                                <p className="text-xs text-blue-200">& CO. | Chartered Accountants</p>
                            </div>
                        </div>

                        <h2 className="text-4xl font-bold mb-4">Start Your Journey!</h2>
                        <p className="text-blue-100 text-lg leading-relaxed">
                            Create an account today and unlock access to our premium financial, taxation, and business advisory services.
                        </p>
                    </div>

                    <div className="relative z-10 mt-8">
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-6">
                            <div className="flex items-center gap-4 mb-4">
                                <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop" alt="Client" className="w-12 h-12 rounded-full object-cover border-2 border-amber-500" />
                                <div>
                                    <p className="font-semibold">Rahul Sharma</p>
                                    <p className="text-sm text-blue-200">Business Owner</p>
                                </div>
                            </div>
                            <p className="text-blue-100 italic">
                                "K P Chaudhary & Co. helped me streamline my business finances. Their expertise in GST and tax planning saved me both time and money!"
                            </p>
                            <div className="flex gap-1 mt-3">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <i key={star} className="fas fa-star text-amber-400 text-sm"></i>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm">
                                <i className="fas fa-check-circle text-amber-400"></i>
                                <span>Free Initial Consultation</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <i className="fas fa-check-circle text-amber-400"></i>
                                <span>Expert CA Guidance</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <i className="fas fa-check-circle text-amber-400"></i>
                                <span>24/7 Online Support</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
