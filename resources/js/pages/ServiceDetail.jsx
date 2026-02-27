import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchServiceDetails, addToCart, applyForService, clearApplyStatus, clearServiceDetails } from '../redux/serviceSlice';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-quill-new/dist/quill.snow.css';
import axios from 'axios';

const ServiceDetail = () => {
    const { slug } = useParams();
    const dispatch = useDispatch();
    const { serviceDetails, loading, error, cartError, applyLoading, applyError } = useSelector((state) => state.services);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);
    const [applySuccessMessage, setApplySuccessMessage] = useState('');
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
    const [slotAvailability, setSlotAvailability] = useState({});
    const [slotLoading, setSlotLoading] = useState(false);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [includeAppointment, setIncludeAppointment] = useState(false);
    const [applyFormData, setApplyFormData] = useState({
        fullName: '',
        email: '',
        phone: '', // Local phone number only (without country code)
        dialCode: '91', // Default to India
        countryIso: 'in', // For flag display
        address: '',
        city: '',
        state: '',
        pincode: '',
        notes: '',
    });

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

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    useEffect(() => {
        window.scrollTo(0, 0);
        if (slug) {
            dispatch(fetchServiceDetails(slug));
        }
        return () => {
            dispatch(clearServiceDetails());
        };
    }, [slug, dispatch]);

    const handleAddToCart = () => {
        if (!user) {
            setShowLoginModal(true);
            return;
        }

        if (serviceDetails) {
            dispatch(addToCart(serviceDetails.id))
                .unwrap()
                .then(() => {
                    setAddedToCart(true);
                    setTimeout(() => setAddedToCart(false), 3000);
                });
        }
    };

    // Helper function to map dial codes to country ISO codes
    const dialCodeToIso = (dialCode) => {
        const mapping = {
            '91': 'in',
            '1': 'us',
            '44': 'gb',
            '971': 'ae',
            '966': 'sa',
            '965': 'kw',
            '974': 'qa',
            '61': 'au',
            '49': 'de',
            '33': 'fr',
            '81': 'jp',
            '65': 'sg',
        };
        return mapping[dialCode] || 'in';
    };

    // Helper function to extract local phone number and dial code from full number
    const parsePhoneNumber = (fullNumber) => {
        if (!fullNumber) return { phone: '', dialCode: '91', countryIso: 'in' };

        // Remove + prefix if present
        const cleanNumber = fullNumber.startsWith('+') ? fullNumber.slice(1) : fullNumber;

        // Common dial codes and their lengths
        const dialCodes = ['1', '7', '20', '27', '30', '31', '32', '33', '34', '36', '39', '40', '41', '43', '44', '45', '46', '47', '48', '49', '51', '52', '53', '54', '55', '56', '57', '58', '60', '61', '62', '63', '64', '65', '66', '81', '82', '84', '86', '90', '91', '92', '93', '94', '95', '98'];

        // Try to match dial code (start with common codes first)
        for (const code of dialCodes) {
            if (cleanNumber.startsWith(code)) {
                return {
                    dialCode: code,
                    phone: cleanNumber.slice(code.length),
                    countryIso: dialCodeToIso(code)
                };
            }
        }

        // Default: assume first digit is dial code or all is local number
        const defaultDialCode = cleanNumber.length > 10 ? cleanNumber.slice(0, 2) : '91';
        return {
            dialCode: defaultDialCode,
            phone: cleanNumber.length > 10 ? cleanNumber.slice(2) : cleanNumber,
            countryIso: dialCodeToIso(defaultDialCode)
        };
    };

    const handleApplyNow = () => {
        const token = localStorage.getItem('token');
        if (!user || !token) {
            setShowLoginModal(true);
            return;
        }

        if (serviceDetails) {
            // Parse user's mobile number to extract local part and dial code
            const parsed = parsePhoneNumber(user?.mobile_number);

            setApplyFormData({
                fullName: user?.name || '',
                email: user?.email || '',
                phone: parsed.phone,
                dialCode: parsed.dialCode,
                countryIso: parsed.countryIso,
                address: user?.address || '',
                city: user?.city || '',
                state: user?.state || '',
                pincode: user?.pincode || '',
                notes: '',
            });
            setSelectedDate(null);
            setSelectedTimeSlot('');
            setIncludeAppointment(true);
            setApplySuccessMessage('');
            dispatch(clearApplyStatus());
            setShowApplyModal(true);
        }
    };

    const formatDateForApi = (date) => {
        if (!date) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const fetchSlotAvailability = async (serviceId, date) => {
        if (!serviceId || !date) {
            setSlotAvailability({});
            return;
        }

        try {
            setSlotLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/service/slot-availability', {
                params: {
                    service_id: serviceId,
                    date: formatDateForApi(date),
                },
                headers: { Authorization: `Bearer ${token}` },
            });

            const data = response?.data?.data || [];
            const mapped = data.reduce((acc, slot) => {
                acc[slot.time] = slot;
                return acc;
            }, {});
            setSlotAvailability(mapped);
        } catch (err) {
            setSlotAvailability({});
        } finally {
            setSlotLoading(false);
        }
    };

    useEffect(() => {
        if (!showApplyModal || !serviceDetails?.id || !selectedDate) {
            setSlotAvailability({});
            return;
        }

        fetchSlotAvailability(serviceDetails.id, selectedDate);
    }, [showApplyModal, serviceDetails?.id, selectedDate]);

    const generateTimeSlots = () => {
        const slots = [];
        for (let hour = 10; hour < 22; hour++) {
            slots.push(`${hour.toString().padStart(2, '0')}:00`);
            slots.push(`${hour.toString().padStart(2, '0')}:30`);
        }
        slots.push('22:00');
        return slots;
    };

    const formatTimeSlot = (time) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const handleApplyInputChange = (field, value) => {
        setApplyFormData((prev) => ({ ...prev, [field]: value }));
    };

    const closeApplyModal = () => {
        setShowApplyModal(false);
        setApplySuccessMessage('');
        dispatch(clearApplyStatus());
    };

    const handleApplySubmit = async (e) => {
        e.preventDefault();

        const isAppointmentValid = includeAppointment ? (selectedDate && selectedTimeSlot) : true;

        if (!serviceDetails?.id || !isAppointmentValid || !applyFormData.fullName?.trim() || !applyFormData.email?.trim() || !applyFormData.phone?.trim() || !applyFormData.address?.trim() || !applyFormData.city?.trim() || !applyFormData.state?.trim() || !applyFormData.pincode?.trim()) {
            return;
        }

        // Combine dial code and local phone number for full mobile number
        const fullMobile = '+' + applyFormData.dialCode + applyFormData.phone;

        const submitFormData = new FormData();
        submitFormData.append('service_id', serviceDetails.id);
        submitFormData.append('form_data', JSON.stringify({
            fullName: applyFormData.fullName,
            email: applyFormData.email,
            phone: fullMobile,
            address: applyFormData.address,
            city: applyFormData.city,
            state: applyFormData.state,
            pincode: applyFormData.pincode,
            scheduled_date: includeAppointment ? formatDateForApi(selectedDate) : null,
            scheduled_time: includeAppointment ? selectedTimeSlot : null,
        }));
        submitFormData.append('notes', applyFormData.notes || '');

        try {
            await dispatch(applyForService(submitFormData)).unwrap();
            setApplySuccessMessage('Application submitted successfully. We will contact you soon.');
        } catch (err) {
            if (typeof err === 'string' && (err.toLowerCase().includes('unauthorized') || err.toLowerCase().includes('login'))) {
                setShowApplyModal(false);
                setShowLoginModal(true);
            }
        }
    };

    const getDocumentIcon = (type) => {
        switch (type) {
            case 'pdf':
                return 'fa-file-pdf';
            case 'image':
                return 'fa-file-image';
            case 'document':
                return 'fa-file-word';
            default:
                return 'fa-file';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading service details...</p>
                </div>
            </div>
        );
    }

    if (error && !serviceDetails) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto px-4">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <i className="fas fa-exclamation-triangle text-red-500 text-3xl"></i>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Service Not Found</h2>
                    <p className="text-gray-600 mb-6">{error || 'The requested service does not exist or has been removed.'}</p>
                    <Link
                        to="/services"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors"
                    >
                        <i className="fas fa-arrow-left"></i>
                        Back to Services
                    </Link>
                </div>
            </div>
        );
    }

    const service = serviceDetails || {
        name: slug ? slug.replace(/-/g, ' ').toUpperCase() : "Service Detail",
        description: "We provide top-notch financial and compliance services tailored to your needs.",
        features: [
            "Expert Consultation",
            "Timely Execution",
            "Compliance Assurance",
            "Cost-Effective Solutions"
        ],
        benefits: [
            "Reduce Tax Liability",
            "Avoid Penalties",
            "Streamline Operations",
            "Focus on Core Business"
        ],
        documents: []
    };

    return (
        <div className="service-detail-container bg-gray-50 min-h-screen">
            <div className="bg-blue-900 text-white py-20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
                </div>
                <div className="container mx-auto px-4 relative z-10 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">{service.name}</h1>
                    <p className="text-xl text-blue-200 max-w-2xl mx-auto">
                        Professional handling of your {service.name?.toLowerCase()} needs with precision and care.
                    </p>
                </div>
            </div>

            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-3">
                    <p className="text-sm text-gray-500">
                        <Link to="/" className="hover:text-amber-500">Home</Link> /
                        <Link to="/services" className="hover:text-amber-500"> Services</Link> /
                        <span className="text-gray-800">{service.name}</span>
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    <div className="lg:w-2/3">
                        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <i className="fas fa-align-left text-blue-900"></i>
                                Service Overview
                            </h2>
                            {service.long_description ? (
                                <div
                                    className="prose prose-blue max-w-none text-gray-600 leading-relaxed quill-content"
                                    dangerouslySetInnerHTML={{ __html: service.long_description }}
                                />
                            ) : (
                                <p className="text-gray-600 leading-relaxed">
                                    {service.short_description || "Professional handling of your requirements with precision and care."}
                                </p>
                            )}
                        </div>

                        {service.pricing_plans && service.pricing_plans.length > 0 && (
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <i className="fas fa-tags text-blue-900"></i>
                                    Pricing Plans
                                </h2>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {service.pricing_plans.map((plan, index) => (
                                        <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-all">
                                            <div className="p-6 bg-blue-900 text-white text-center">
                                                <h4 className="font-bold text-lg mb-1">{plan.name}</h4>
                                                <div className="text-2xl font-black text-amber-400">{plan.price || 'Contact Us'}</div>
                                            </div>
                                            <div className="p-6 flex-1 flex flex-col">
                                                <ul className="space-y-3 mb-6 flex-1">
                                                    {(plan.features || []).map((feature, fIndex) => (
                                                        <li key={fIndex} className="flex items-start gap-2 text-sm text-gray-600">
                                                            <i className="fas fa-check text-green-500 mt-1"></i>
                                                            <span>{feature}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                <button onClick={handleApplyNow} className="w-full py-2 bg-blue-50 text-blue-900 font-bold rounded-lg hover:bg-blue-900 hover:text-white transition-colors">
                                                    Select Plan
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(service.required_documents_list?.length > 0 || service.documents?.length > 0) && (
                            <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <i className="fas fa-file-alt text-amber-500"></i>
                                    Required Documents
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    Please prepare the following documents. Items marked with <span className="text-red-500">*</span> are mandatory.
                                </p>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {service.required_documents_list?.map((doc, index) => (
                                        <div key={`json-${index}`} className={`p-4 rounded-xl border transition-all ${doc.is_required ? 'border-amber-100 bg-amber-50/30' : 'border-gray-100 bg-gray-50/50'}`}>
                                            <div className="flex items-start gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${doc.is_required ? 'bg-amber-100 text-amber-600' : 'bg-gray-200 text-gray-600'}`}>
                                                    <i className="fas fa-file"></i>
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-gray-800 text-sm">
                                                        {doc.name} {doc.is_required && <span className="text-red-500">*</span>}
                                                    </h4>
                                                    {doc.description && <p className="text-xs text-gray-500 mt-1">{doc.description}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {!service.required_documents_list?.length && service.documents?.map((doc, index) => (
                                        <div key={`rel-${index}`} className={`p-4 rounded-xl border transition-all ${doc.is_required ? 'border-amber-100 bg-amber-50/30' : 'border-gray-100 bg-gray-50/50'}`}>
                                            <div className="flex items-start gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${doc.is_required ? 'bg-amber-100 text-amber-600' : 'bg-gray-200 text-gray-600'}`}>
                                                    <i className={`fas ${getDocumentIcon(doc.document_type)}`}></i>
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-gray-800 text-sm">{doc.document_name}</h4>
                                                    {doc.description && <p className="text-xs text-gray-500 mt-1">{doc.description}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {service.faqs && service.faqs.length > 0 && (
                            <div className="bg-white rounded-2xl shadow-sm p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <i className="fas fa-question-circle text-blue-900"></i>
                                    Frequently Asked Questions
                                </h2>
                                <div className="space-y-4">
                                    {service.faqs.map((faq, index) => (
                                        <details key={index} className="group border border-gray-100 rounded-xl open:bg-gray-50 transition-all">
                                            <summary className="flex cursor-pointer items-center justify-between p-4 font-bold text-gray-800">
                                                {faq.question}
                                                <span className="ml-auto shrink-0 transition duration-300 group-open:-rotate-180 text-blue-900">
                                                    <i className="fas fa-chevron-down"></i>
                                                </span>
                                            </summary>
                                            <div className="px-4 pb-4 pt-0 text-gray-600 text-sm leading-relaxed border-t border-gray-50 mt-1 pt-3">
                                                {faq.answer}
                                            </div>
                                        </details>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:w-1/3">
                        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-t-4 border-amber-500 sticky top-24">
                            {service.price && (
                                <div className="mb-4 text-center">
                                    <p className="text-gray-500 text-sm">Starting from</p>
                                    <p className="text-4xl font-bold text-blue-900">₹{service.price}</p>
                                    <p className="text-xs text-gray-400">+ GST | Govt. fee extra</p>
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Apply for Service</h3>
                            <p className="text-gray-600 mb-6 text-sm">
                                Get started with your {service.name?.toLowerCase()} application today.
                            </p>

                            {addedToCart && (
                                <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm flex items-center gap-2">
                                    <i className="fas fa-check-circle"></i>
                                    Added to cart successfully!
                                </div>
                            )}

                            {cartError && (
                                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm flex items-center gap-2">
                                    <i className="fas fa-exclamation-circle"></i>
                                    {cartError}
                                </div>
                            )}

                            <div className="space-y-3">
                                <button
                                    onClick={handleApplyNow}
                                    className="w-full bg-amber-500 text-white font-bold py-3 rounded-lg hover:bg-amber-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <i className="fas fa-bolt"></i>
                                    Apply Now
                                </button>
                                <Link
                                    to="/contact"
                                    className="w-full block text-center px-4 py-3 border-2 border-blue-900 text-blue-900 font-bold rounded-lg hover:bg-blue-900 hover:text-white transition-colors"
                                >
                                    <i className="fas fa-phone mr-2"></i>
                                    Contact Us
                                </Link>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                    <i className="fas fa-shield-alt text-green-500"></i>
                                    <span>Secure Application Process</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                    <i className="fas fa-clock text-blue-500"></i>
                                    <span>Fast Processing</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <i className="fas fa-headset text-amber-500"></i>
                                    <span>24/7 Support</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-900 to-indigo-800 rounded-2xl shadow-lg p-6 text-white mb-6">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <i className="fas fa-headset"></i>
                                Need Help?
                            </h3>
                            <p className="text-blue-100 text-sm mb-4">
                                Our experts are available to answer your questions about this service.
                            </p>
                            <a
                                href="tel:+917949181200"
                                className="flex items-center gap-3 bg-white/10 rounded-lg p-3 hover:bg-white/20 transition-colors"
                            >
                                <i className="fas fa-phone-alt text-amber-400"></i>
                                <span className="font-semibold">+91 79491 81200</span>
                            </a>
                        </div>

                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Key Benefits</h3>
                            <ul className="space-y-3">
                                {(service.benefits || [
                                    "Reduce Tax Liability",
                                    "Avoid Penalties",
                                    "Streamline Operations",
                                    "Focus on Core Business"
                                ]).map((benefit, index) => (
                                    <li key={index} className="flex items-center gap-3 text-sm text-gray-600">
                                        <i className="fas fa-star text-amber-400 text-xs"></i>
                                        {benefit}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {showLoginModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full animate-fadeIn">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-lock text-blue-900 text-2xl"></i>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Login Required</h3>
                            <p className="text-gray-600 mb-6">
                                Please login or create an account to add services to your cart and apply.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowLoginModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <Link
                                    to="/login"
                                    className="flex-1 px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors text-center"
                                >
                                    Login
                                </Link>
                            </div>
                            <p className="mt-4 text-sm text-gray-500">
                                Don't have an account?{' '}
                                <Link to="/register" className="text-blue-900 font-semibold hover:underline">
                                    Register here
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {showApplyModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h3 className="text-xl font-bold text-gray-800">Apply for {service.name}</h3>
                            <button
                                onClick={closeApplyModal}
                                className="w-10 h-10 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all flex items-center justify-center"
                            >
                                <i className="fas fa-times text-lg"></i>
                            </button>
                        </div>

                        <form onSubmit={handleApplySubmit} className="p-4 md:p-8">
                            {applySuccessMessage && (
                                <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
                                    {applySuccessMessage}
                                </div>
                            )}

                            {applyError && (
                                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                                    {applyError}
                                </div>
                            )}

                            {/* Service Info Section */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
                                <input
                                    type="text"
                                    value={service.name || ''}
                                    readOnly
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                />
                            </div>

                            {/* Personal Information Section */}
                            <div className="mb-6">
                                <h4 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2 pb-2 border-b">
                                    <i className="fas fa-user text-blue-900"></i>
                                    Personal Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-semibold text-gray-700">Full Name <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                            <input
                                                type="text"
                                                required
                                                value={applyFormData.fullName}
                                                onChange={(e) => handleApplyInputChange('fullName', e.target.value)}
                                                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-semibold text-gray-700">Email <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                            <input
                                                type="email"
                                                required
                                                value={applyFormData.email}
                                                onChange={(e) => handleApplyInputChange('email', e.target.value)}
                                                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700">Mobile Number <span className="text-red-500">*</span></label>
                                        <div className="flex gap-0 border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-900 focus-within:border-blue-900 transition-all">
                                            <div className="relative border-r border-gray-200">
                                                <button
                                                    type="button"
                                                    className="h-full px-3 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors gap-2 min-w-[70px]"
                                                    onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                                                >
                                                    <img
                                                        src={`https://flagcdn.com/24x18/${applyFormData.countryIso.toLowerCase()}.png`}
                                                        alt="flag"
                                                        className="w-5 h-3.5 object-contain"
                                                    />
                                                    <i className="fas fa-chevron-down text-[10px] text-gray-400"></i>
                                                </button>

                                                {showCountryDropdown && (
                                                    <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-[60] overflow-y-auto max-h-64 py-2">
                                                        {COUNTRIES.map((country) => (
                                                            <button
                                                                key={country.iso}
                                                                type="button"
                                                                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                                                                onClick={() => {
                                                                    handleApplyInputChange('dialCode', country.dialCode);
                                                                    handleApplyInputChange('countryIso', country.iso);
                                                                    setShowCountryDropdown(false);
                                                                }}
                                                            >
                                                                <img
                                                                    src={country.flag}
                                                                    alt={country.name}
                                                                    className="w-5 h-3.5 object-contain shadow-sm"
                                                                />
                                                                <span className="flex-1 text-sm font-medium text-gray-700">{country.name}</span>
                                                                <span className="text-xs font-bold text-gray-400">+{country.dialCode}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                                                    +{applyFormData.dialCode}
                                                </span>
                                                <input
                                                    type="text"
                                                    value={applyFormData.phone}
                                                    onChange={(e) => handleApplyInputChange('phone', e.target.value.replace(/\D/g, ''))}
                                                    className="w-full pl-12 pr-4 py-3 border-none focus:ring-0 outline-none text-gray-700 font-medium"
                                                    placeholder="Enter mobile number"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Address Section */}
                            <div className="mb-6">
                                <h4 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2 pb-2 border-b">
                                    <i className="fas fa-map-marker-alt text-blue-900"></i>
                                    Address Details
                                </h4>
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-semibold text-gray-700">Detailed Address <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <i className="fas fa-map-pin absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                            <input
                                                type="text"
                                                required
                                                value={applyFormData.address}
                                                onChange={(e) => handleApplyInputChange('address', e.target.value)}
                                                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all"
                                                placeholder="Flat no, Street, Locality"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="block text-sm font-semibold text-gray-700">City <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                required
                                                value={applyFormData.city}
                                                onChange={(e) => handleApplyInputChange('city', e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all"
                                                placeholder="City"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-sm font-semibold text-gray-700">State <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                required
                                                value={applyFormData.state}
                                                onChange={(e) => handleApplyInputChange('state', e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all"
                                                placeholder="State"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="block text-sm font-semibold text-gray-700">Pincode <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                required
                                                value={applyFormData.pincode}
                                                onChange={(e) => handleApplyInputChange('pincode', e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all"
                                                placeholder="123456"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Appointment Schedule Section */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-5 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-900 text-white rounded-xl flex items-center justify-center shadow-md">
                                            <i className="fas fa-calendar-check"></i>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-800">Appointment Request?</h4>
                                            <p className="text-[10px] text-blue-700 font-medium">Schedule a call with our experts</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center bg-white p-1 rounded-lg border border-blue-100 shadow-sm">
                                        <button
                                            type="button"
                                            onClick={() => setIncludeAppointment(true)}
                                            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${includeAppointment ? 'bg-blue-900 text-white shadow-md' : 'text-gray-400 hover:text-blue-900'
                                                }`}
                                        >
                                            Yes
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIncludeAppointment(false);
                                                setSelectedDate(null);
                                                setSelectedTimeSlot('');
                                            }}
                                            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${!includeAppointment ? 'bg-blue-900 text-white shadow-md' : 'text-gray-400 hover:text-blue-900'
                                                }`}
                                        >
                                            No
                                        </button>
                                    </div>
                                </div>

                                {includeAppointment && (
                                    <div className="space-y-4 animate-fadeIn">
                                        {/* Date Selection - Full Width */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Date <span className="text-red-500">*</span></label>
                                            <div className="relative w-full">
                                                <i className="fas fa-calendar-alt absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10"></i>
                                                <DatePicker
                                                    selected={selectedDate}
                                                    onChange={(date) => {
                                                        setSelectedDate(date);
                                                        setSelectedTimeSlot('');
                                                    }}
                                                    minDate={new Date()}
                                                    dateFormat="dd/MM/yyyy"
                                                    placeholderText="Choose appointment date"
                                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                                    wrapperClassName="w-full"
                                                />
                                            </div>
                                        </div>

                                        {/* Time Slot Selection - Separate Row */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Available Slots <span className="text-red-500">*</span></label>
                                            {selectedDate ? (
                                                <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                                    {generateTimeSlots().map((slot) => (
                                                        <button
                                                            key={slot}
                                                            type="button"
                                                            onClick={() => setSelectedTimeSlot(slot)}
                                                            disabled={slotAvailability[slot]?.is_full}
                                                            className={`py-3 px-2 rounded-xl text-[10px] xs:text-xs font-bold transition-all border-2 ${selectedTimeSlot === slot
                                                                ? 'bg-blue-900 border-blue-900 text-white shadow-lg transform scale-[1.02]'
                                                                : slotAvailability[slot]?.is_full
                                                                    ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed opacity-40'
                                                                    : 'bg-white border-gray-100 text-gray-600 hover:border-blue-200 hover:text-blue-900 hover:bg-blue-50/30'
                                                                }`}
                                                        >
                                                            {formatTimeSlot(slot)}
                                                        </button>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-sm text-blue-800 p-6 bg-blue-50/30 rounded-2xl border border-blue-100 flex flex-col items-center gap-3 text-center">
                                                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                                                        <i className="fas fa-arrow-up text-blue-900"></i>
                                                    </div>
                                                    <p className="font-medium">Please select a date above to view available time slots</p>
                                                </div>
                                            )}
                                            {slotLoading && (
                                                <div className="flex items-center justify-center p-4">
                                                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-900/5 rounded-full text-blue-900 text-xs font-bold animate-pulse">
                                                        <i className="fas fa-spinner fa-spin"></i>
                                                        Checking real-time availability...
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Additional Notes Section */}
                            <div className="mb-6">
                                <h4 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2 pb-2 border-b">
                                    <i className="fas fa-sticky-note text-blue-900"></i>
                                    Additional Information
                                </h4>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Additional Notes</label>
                                    <textarea
                                        rows="3"
                                        value={applyFormData.notes}
                                        onChange={(e) => handleApplyInputChange('notes', e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition-all resize-none"
                                        placeholder="Tell us more about your needs or specifically what you're looking for..."
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={closeApplyModal}
                                    className="w-full sm:w-auto px-8 py-3.5 border-2 border-gray-200 text-gray-500 font-bold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={applyLoading}
                                    className="w-full sm:w-auto px-10 py-3.5 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 shadow-lg shadow-blue-900/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    {applyLoading ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin mr-1"></i>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-paper-plane mr-1 text-amber-400"></i>
                                            Submit Application
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceDetail;

