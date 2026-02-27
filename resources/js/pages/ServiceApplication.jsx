import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { applyForService, clearApplyStatus, fetchServices } from '../redux/serviceSlice';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';

const ServiceApplication = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { applyLoading, applyError, applySuccess, data: services } = useSelector((state) => state.services);

    const [selectedService, setSelectedService] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
    const [slotAvailability, setSlotAvailability] = useState({});
    const [slotLoading, setSlotLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        notes: ''
    });
    const [uploadedFiles, setUploadedFiles] = useState({});
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        // Fetch all services
        dispatch(fetchServices());

        // Pre-fill user data
        setFormData(prev => ({
            ...prev,
            fullName: user?.name || '',
            email: user?.email || '',
            phone: user?.mobile_number || '',
            address: user?.address || '',
            city: user?.city || '',
            state: user?.state || '',
            pincode: user?.pincode || ''
        }));

        // Get selected service from localStorage
        const serviceData = localStorage.getItem('selectedService');
        if (serviceData) {
            const service = JSON.parse(serviceData);
            setSelectedService(service);
        }
    }, [user, navigate, dispatch]);

    useEffect(() => {
        if (applySuccess) {
            setShowSuccessModal(true);
            localStorage.removeItem('selectedService');
            dispatch(clearApplyStatus());
        }
    }, [applySuccess, dispatch]);

    // Generate time slots from 10 AM to 10 PM with 30-minute intervals
    const generateTimeSlots = () => {
        const slots = [];
        const startHour = 10;
        const endHour = 22;

        for (let hour = startHour; hour < endHour; hour++) {
            // Add 00 minutes
            slots.push(`${hour.toString().padStart(2, '0')}:00`);
            // Add 30 minutes
            slots.push(`${hour.toString().padStart(2, '0')}:30`);
        }

        // Add 22:00 (10 PM) as the last slot
        slots.push('22:00');

        return slots;
    };

    // Format time slot for display
    const formatTimeSlot = (time) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        return `${displayHour}:${minutes} ${ampm}`;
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
        if (!selectedService?.id || !selectedDate) {
            setSlotAvailability({});
            return;
        }
        fetchSlotAvailability(selectedService.id, selectedDate);
    }, [selectedService?.id, selectedDate]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleFileChange = (docId, file) => {
        setUploadedFiles(prev => ({
            ...prev,
            [docId]: file
        }));
    };

    const validateForm = () => {
        if (!selectedService) return false;
        if (!selectedDate) return false;
        if (!selectedTimeSlot) return false;
        if (!formData.fullName?.trim()) return false;
        if (!formData.email?.trim()) return false;
        if (!formData.phone?.trim()) return false;
        if (!formData.address?.trim()) return false;
        if (!formData.city?.trim()) return false;
        if (!formData.state?.trim()) return false;
        if (!formData.pincode?.trim()) return false;
        if (slotAvailability[selectedTimeSlot]?.is_full) return false;

        // Check required documents
        if (selectedService?.documents) {
            for (const doc of selectedService.documents) {
                if (doc.is_required && !uploadedFiles[doc.id]) {
                    return false;
                }
            }
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            alert('Please fill in all required fields, select a date and time slot, and upload required documents.');
            return;
        }

        const submitFormData = new FormData();
        submitFormData.append('service_id', selectedService.id);
        submitFormData.append('form_data', JSON.stringify({
            ...formData,
            scheduled_date: formatDateForApi(selectedDate),
            scheduled_time: selectedTimeSlot
        }));
        submitFormData.append('notes', formData.notes || '');

        // Append documents
        if (selectedService.documents) {
            selectedService.documents.forEach(doc => {
                const file = uploadedFiles[doc.id];
                if (file) {
                    submitFormData.append(`documents[${doc.id}]`, file);
                }
            });
        }

        try {
            await dispatch(applyForService(submitFormData)).unwrap();
        } catch (error) {
            console.error('Submission error:', error);
        }
    };

    const handleFinish = () => {
        setShowSuccessModal(false);
        navigate('/my-services');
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

    const timeSlots = generateTimeSlots();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-blue-900 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">Service Application</h1>
                    <p className="text-blue-200">Complete your service application</p>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-3">
                    <p className="text-sm text-gray-500">
                        <Link to="/" className="hover:text-amber-500">Home</Link> /
                        <Link to="/services" className="hover:text-amber-500"> Services</Link> /
                        <span className="text-gray-800"> Application</span>
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Application Form */}
                    <div className="lg:w-2/3">
                        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                            {/* Service Selection */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <i className="fas fa-briefcase text-blue-900"></i>
                                    Select Service
                                </h3>
                                <select
                                    value={selectedService?.id || ''}
                                    onChange={(e) => {
                                        const service = services.find(s => s.id === parseInt(e.target.value));
                                        setSelectedService(service);
                                    }}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                >
                                    <option value="">-- Select a service --</option>
                                    {services.map(service => (
                                        <option key={service.id} value={service.id}>
                                            {service.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Scheduling */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <i className="fas fa-calendar-alt text-blue-900"></i>
                                    Schedule Appointment
                                </h3>

                                <div className="grid md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-800 mb-2">Slot Availability</h4>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Select Preferred Date <span className="text-red-500">*</span>
                                        </label>
                                        <DatePicker
                                            selected={selectedDate}
                                            onChange={(date) => {
                                                setSelectedDate(date);
                                                setSelectedTimeSlot('');
                                            }}
                                            minDate={new Date()}
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="Choose appointment date"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Select Preferred Time Slot (10:00 AM - 10:00 PM) <span className="text-red-500">*</span>
                                    </label>
                                    {slotLoading && <p className="text-xs text-gray-500 mb-2">Loading slot availability...</p>}
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                                        {timeSlots.map(slot => (
                                            <button
                                                type="button"
                                                key={slot}
                                                disabled={slotAvailability[slot]?.is_full}
                                                onClick={() => setSelectedTimeSlot(slot)}
                                                className={`px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${selectedTimeSlot === slot
                                                        ? 'bg-blue-900 text-white border-blue-900'
                                                        : slotAvailability[slot]?.is_full
                                                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {formatTimeSlot(slot)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Service Header */}
                            {selectedService && (
                                <div className="mb-8 pb-6 border-b border-gray-100">
                                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full mb-3">
                                        {selectedService.category?.name}
                                    </span>
                                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                        {selectedService.name}
                                    </h2>
                                    {selectedService.description && (
                                        <p className="text-gray-600">{selectedService.description}</p>
                                    )}
                                </div>
                            )}

                            {applyError && (
                                <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg flex items-center gap-2">
                                    <i className="fas fa-exclamation-circle"></i>
                                    {applyError}
                                </div>
                            )}

                            {/* Personal Information */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <i className="fas fa-user text-blue-900"></i>
                                    Personal Information
                                </h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Full Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.fullName}
                                            onChange={(e) => handleInputChange('fullName', e.target.value)}
                                            readOnly
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                            placeholder="Enter your full name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email Address <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                            readOnly
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                            placeholder="Enter your email"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Phone Number <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={(e) => handleInputChange('phone', e.target.value)}
                                            readOnly
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                            placeholder="Enter your phone number"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Address
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.address}
                                            onChange={(e) => handleInputChange('address', e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                            placeholder="Enter your address"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            City
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.city}
                                            onChange={(e) => handleInputChange('city', e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                            placeholder="Enter your city"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                State
                                            </label>
                                            <input
                                                required
                                                type="text"
                                                value={formData.state}
                                                onChange={(e) => handleInputChange('state', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                                placeholder="State"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Pincode
                                            </label>
                                            <input
                                                required
                                                type="text"
                                                value={formData.pincode}
                                                onChange={(e) => handleInputChange('pincode', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                                placeholder="Pincode"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Document Upload */}
                            {selectedService?.documents && selectedService.documents.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <i className="fas fa-folder-open text-blue-900"></i>
                                        Document Upload
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Please upload the required documents.
                                        <span className="text-red-500">*</span> indicates mandatory documents.
                                    </p>
                                    <div className="space-y-4">
                                        {selectedService.documents.map((doc) => {
                                            const hasFile = uploadedFiles[doc.id];

                                            return (
                                                <div
                                                    key={doc.id}
                                                    className={`p-4 rounded-xl border-2 transition-all ${hasFile
                                                            ? 'border-green-200 bg-green-50'
                                                            : doc.is_required
                                                                ? 'border-amber-200 bg-amber-50/30'
                                                                : 'border-gray-200'
                                                        }`}
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${hasFile
                                                                ? 'bg-green-100 text-green-600'
                                                                : doc.is_required
                                                                    ? 'bg-amber-100 text-amber-600'
                                                                    : 'bg-gray-100 text-gray-600'
                                                            }`}>
                                                            <i className={`fas ${hasFile ? 'fa-check' : getDocumentIcon(doc.document_type)} text-lg`}></i>
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <h4 className="font-semibold text-gray-800">
                                                                    {doc.document_name}
                                                                </h4>
                                                                {doc.is_required && (
                                                                    <span className="text-red-500 text-xs">*</span>
                                                                )}
                                                            </div>
                                                            {doc.description && (
                                                                <p className="text-sm text-gray-500 mb-2">{doc.description}</p>
                                                            )}

                                                            {hasFile ? (
                                                                <div className="flex items-center gap-2 text-sm text-green-600">
                                                                    <i className="fas fa-check-circle"></i>
                                                                    <span>{hasFile.name}</span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const newFiles = { ...uploadedFiles };
                                                                            delete newFiles[doc.id];
                                                                            setUploadedFiles(newFiles);
                                                                        }}
                                                                        className="text-red-400 hover:text-red-600 ml-2"
                                                                    >
                                                                        <i className="fas fa-times"></i>
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer">
                                                                    <i className="fas fa-cloud-upload-alt text-blue-900"></i>
                                                                    <span className="text-sm font-medium text-gray-700">Choose File</span>
                                                                    <input
                                                                        type="file"
                                                                        className="hidden"
                                                                        onChange={(e) => handleFileChange(doc.id, e.target.files[0])}
                                                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                                                    />
                                                                </label>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Additional Notes */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <i className="fas fa-sticky-note text-blue-900"></i>
                                    Additional Notes
                                </h3>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => handleInputChange('notes', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    rows="4"
                                    placeholder="Any additional information you'd like to share..."
                                ></textarea>
                            </div>

                            {/* Submit Button */}
                            <div className="flex gap-4">
                                <Link
                                    to="/services"
                                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={applyLoading}
                                    className="flex-1 px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {applyLoading ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin"></i>
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            Submit Application
                                            <i className="fas fa-check"></i>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Summary Sidebar */}
                    <div className="lg:w-1/3">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Application Summary</h3>

                            {selectedService && (
                                <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 mb-6">
                                    <div className="flex items-center gap-2">
                                        <i className="fas fa-circle text-amber-500 text-xs"></i>
                                        <span className="text-sm font-medium text-amber-700">
                                            {selectedService.name}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {selectedDate && selectedTimeSlot && (
                                <div className="p-4 rounded-lg border border-blue-200 bg-blue-50 mb-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <i className="fas fa-calendar text-blue-500"></i>
                                        <span className="text-sm font-medium text-blue-700">
                                            {selectedDate.toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <i className="fas fa-clock text-blue-500"></i>
                                        <span className="text-sm font-medium text-blue-700">
                                            {formatTimeSlot(selectedTimeSlot)}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-sm text-gray-600 mb-2">
                                    <i className="fas fa-info-circle text-blue-500 mr-1"></i>
                                    Your information is secure and will only be used for processing your application.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center animate-fadeIn">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="fas fa-check text-green-600 text-3xl"></i>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Application Submitted!</h3>
                        <p className="text-gray-600 mb-6">
                            Your service application has been submitted successfully. You can track the status in your "My Services" page.
                        </p>
                        <button
                            onClick={handleFinish}
                            className="w-full px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition-colors font-semibold"
                        >
                            View My Services
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServiceApplication;