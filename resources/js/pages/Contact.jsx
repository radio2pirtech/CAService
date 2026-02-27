import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        service: '',
        message: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await axios.post('/api/enquiries', formData);
            setSubmitted(true);
            setFormData({ name: '', email: '', phone: '', service: '', message: '' });
            setTimeout(() => setSubmitted(false), 5000);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const services = [
        'Project Finance & Loans',
        'MSME Government Grants & Subsidies',
        'Direct Tax Consultancy',
        'GST Services',
        'Audit & Assurance',
        'Company Law & Secretarial',
        'Management Consultancy',
        'Investment & Insurance Advisory',
        'Accounting & Bookkeeping',
        'Other'
    ];

    return (
        <div className="bg-gray-50 min-h-screen pt-20">
            {/* Header / Hero Section */}
            <div className="bg-blue-900 text-white py-16">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
                    <p className="text-xl text-blue-200">Get in touch with our expert team</p>
                </div>
            </div>

            <section className="py-16 px-4 md:px-12">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-12">
                        {/* Contact Info */}
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-6">
                                Let's Discuss Your Requirements
                            </h2>
                            <p className="text-gray-600 mb-8 text-lg">
                                Whether you need assistance with taxation, audit, compliance, or financial advisory,
                                our team is here to help. Reach out to us for a free consultation.
                            </p>

                            {/* Contact Cards */}
                            <div className="space-y-6">
                                <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <i className="fas fa-map-marker-alt text-blue-900 text-xl"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-1">Office Address</h3>
                                        <p className="text-gray-600">
                                            A/639, Sun WestBank<br />
                                            Nr. Shiv Cinema, Ashram Road<br />
                                            Navrangpura, Ahmedabad - 380009
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
                                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <i className="fas fa-phone-alt text-green-700 text-xl"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-1">Phone Numbers</h3>
                                        <p className="text-gray-600">
                                            <a href="tel:+917949181200" className="hover:text-blue-900">+91 79491 81200</a><br />
                                            <a href="tel:+918401626032" className="hover:text-blue-900">+91 84016 26032</a>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
                                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <i className="fas fa-envelope text-amber-700 text-xl"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-1">Email Address</h3>
                                        <p className="text-gray-600">
                                            <a href="mailto:contact@cakpchaudhary.com" className="hover:text-blue-900">
                                                contact@cakpchaudhary.com
                                            </a>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
                                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <i className="fab fa-whatsapp text-purple-700 text-xl"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-1">WhatsApp</h3>
                                        <p className="text-gray-600">
                                            <a href="https://wa.me/918401626032" className="hover:text-blue-900" target="_blank" rel="noopener noreferrer">
                                                +91 84016 26032
                                            </a>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Business Hours */}
                            <div className="mt-8 bg-blue-900 text-white p-6 rounded-xl">
                                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                    <i className="far fa-clock"></i>
                                    Business Hours
                                </h3>
                                <div className="space-y-2 text-blue-100">
                                    <div className="flex justify-between">
                                        <span>Monday - Friday</span>
                                        <span>10:00 AM - 7:00 PM</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Saturday</span>
                                        <span>10:00 AM - 4:00 PM</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Sunday</span>
                                        <span>Closed</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">
                                Send Us a Message
                            </h3>

                            {submitted ? (
                                <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-xl text-center">
                                    <i className="fas fa-check-circle text-4xl mb-4"></i>
                                    <h4 className="font-bold text-lg mb-2">Thank You!</h4>
                                    <p>Your message has been sent successfully. We'll get back to you soon.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {error && (
                                        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
                                            {error}
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all"
                                            placeholder="Enter your full name"
                                        />
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Email Address *
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all"
                                                placeholder="your@email.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all"
                                                placeholder="+91 98765 43210"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Service Required
                                        </label>
                                        <select
                                            name="service"
                                            value={formData.service}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all"
                                        >
                                            <option value="">Select a service</option>
                                            {services.map((service, idx) => (
                                                <option key={idx} value={service}>{service}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Your Message *
                                        </label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            rows="5"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all resize-none"
                                            placeholder="Tell us about your requirements..."
                                        ></textarea>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className={`w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold text-lg rounded-lg transition-colors flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    >
                                        {loading ? (
                                            <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <i className="fas fa-paper-plane"></i>
                                        )}
                                        {loading ? 'Sending...' : 'Send Message'}
                                    </button>

                                    <p className="text-xs text-gray-500 text-center">
                                        By submitting this form, you agree to our privacy policy.
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Map Section */}
                    <div className="mt-16 mb-8">
                        <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Find Us on Map</h3>
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.564362251!2d72.5673!3d23.0360!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDAyJzA5LjYiTiA3MsKwMzQnMDIuMyJF!5e0!3m2!1sen!2sin!4v1234567890"
                                width="100%"
                                height="400"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Office Location"
                                className="w-full"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
