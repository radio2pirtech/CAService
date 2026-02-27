import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import TestimonialSlider from '../components/TestimonialSlider';

const Home = () => {
    const servicesData = useSelector((state) => state.services.data);

    // Services Data
    const [activeTab, setActiveTab] = useState(servicesData?.[0]?.slug || '');

    useEffect(() => {
        // Counter Animation
        const counters = document.querySelectorAll('.counter');
        const observerOptions = {
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-target'));

                    if (isNaN(target)) return;

                    let count = 0;
                    const duration = 2000; // 2 seconds
                    const startTime = performance.now();

                    const updateCount = (currentTime) => {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);

                        // Ease out quad
                        const easeProgress = progress * (2 - progress);
                        const currentCount = Math.floor(easeProgress * target);

                        counter.innerText = currentCount;

                        if (progress < 1) {
                            requestAnimationFrame(updateCount);
                        } else {
                            counter.innerText = target;
                        }
                    };

                    requestAnimationFrame(updateCount);
                    observer.unobserve(counter);
                }
            });
        }, observerOptions);

        counters.forEach(counter => observer.observe(counter));

        return () => observer.disconnect();
    }, []);

    // Stats data for the stats section
    const stats = [
        { number: 500, suffix: '+', label: 'Happy Clients' },
        { number: 15, suffix: '+', label: 'Years Experience' },
        { number: 1000, suffix: '+', label: 'Projects Completed' },
        { number: 50, suffix: '+', label: 'Expert Team' }
    ];

    // Testimonials data
    const testimonials = [
        {
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop",
            name: "Rajesh Patel",
            designation: "CEO, Patel Enterprises",
            quote: "K P Chaudhary & Co. has been instrumental in our company's growth. Their GST and tax planning expertise saved us significant time and money. Highly recommended!"
        },
        {
            image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop",
            name: "Priya Sharma",
            designation: "Director, Sharma & Co.",
            quote: "Professional, responsive, and knowledgeable. They handled our company registration and compliance with utmost care. A trusted partner for our business."
        },
        {
            image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop",
            name: "Amit Gupta",
            designation: "Founder, TechStart India",
            quote: "Excellent service! They helped us secure government subsidies and project finance. Their expertise in MSME schemes is unparalleled."
        },
        {
            image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop",
            name: "Suresh Mehta",
            designation: "Managing Director, Mehta Industries",
            quote: "Outstanding financial advisory services! Their team guided us through complex tax regulations and helped optimize our business structure."
        },
        {
            image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop",
            name: "Neha Desai",
            designation: "Founder, Desai Exports",
            quote: "Exceptional service and attention to detail. They made our audit process smooth and hassle-free. Truly a reliable partner for any business."
        }
    ];

    // Get active content based on slug
    const activeCategory = servicesData?.find(cat => cat.slug === activeTab) || servicesData?.[0];

    if (!activeCategory) {
        return <div className="p-10 text-center">Loading services...</div>;
    }

    return (
        <div className="font-sans text-gray-800">
            {/* Hero Section - Modern Premium Financial Aesthetic */}
            <section className="relative min-h-screen flex items-center overflow-hidden bg-slate-950">
                {/* Animated Background Layer */}
                <div className="absolute inset-0">
                    {/* Base gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"></div>

                    {/* Animated gradient orbs */}
                    <div className="absolute top-1/4 -left-32 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] animate-blob"></div>
                    <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-amber-500/15 rounded-full blur-[100px] animate-blob delay-500"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[150px]"></div>

                    {/* Grid pattern overlay */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]"></div>

                    {/* Diagonal lines */}
                    <div className="absolute inset-0 opacity-30" style={{
                        background: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(251,191,36,0.03) 35px, rgba(251,191,36,0.03) 70px)'
                    }}></div>
                </div>

                {/* Content Container */}
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20 py-24 lg:py-32">
                    <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
                        {/* Left Column: Text Content */}
                        <div className="w-full lg:w-[55%] text-left">
                            {/* Trust Badge */}
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-6 animate-fade-in-up">
                                <span className="flex h-2 w-2 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                </span>
                                <span className="text-amber-400 text-xs font-semibold tracking-wider uppercase">
                                    India's Trusted Financial Partner
                                </span>
                            </div>

                            {/* Main Heading */}
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.1] mb-6 animate-fade-in-up delay-100">
                                Mastering The Art of
                                <span className="block mt-2 text-gradient-animated bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
                                    Financial Excellence
                                </span>
                            </h1>

                            {/* Subheading */}
                            <p className="text-lg sm:text-xl text-slate-400 mb-8 max-w-2xl leading-relaxed animate-fade-in-up delay-200">
                                We bridge the gap between complex regulations and business success.
                                Expert guidance for taxation, compliance, and strategic growth that drives results.
                            </p>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap gap-4 mb-10 animate-fade-in-up delay-300">
                                <Link
                                    to="/contact"
                                    className="group relative px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-lg rounded-xl overflow-hidden transition-all duration-300 shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:-translate-y-0.5"
                                >
                                    <span className="relative z-10 flex items-center gap-2">
                                        Get Free Consultation
                                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                    </span>
                                    <div className="absolute inset-0 bg-gradient-to-r from-amber-600 to-amber-700 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                </Link>
                                <button className="group px-8 py-4 bg-white/5 backdrop-blur-sm border border-slate-700 text-white font-semibold text-lg rounded-xl hover:bg-white/10 hover:border-slate-600 transition-all duration-300 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center group-hover:bg-amber-500/30 transition-colors">
                                        <svg className="w-4 h-4 text-amber-400 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                    </div>
                                    Watch Our Story
                                </button>
                            </div>

                            {/* Trust Indicators */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-8 border-t border-slate-800/50 animate-fade-in-up delay-400">
                                {/* Client Avatars */}
                                <div className="flex -space-x-3">
                                    {[
                                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop',
                                        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop',
                                        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop',
                                        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop'
                                    ].map((src, i) => (
                                        <img
                                            key={i}
                                            src={src}
                                            alt="Client"
                                            className="w-12 h-12 rounded-full object-cover border-2 border-slate-950 hover:scale-110 hover:z-10 transition-transform"
                                        />
                                    ))}
                                    <div className="w-12 h-12 rounded-full bg-amber-500 border-2 border-slate-950 flex items-center justify-center text-xs text-white font-bold hover:scale-110 transition-transform">
                                        500+
                                    </div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-1 mb-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <svg key={star} className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        ))}
                                        <span className="text-white font-semibold ml-2">4.9/5</span>
                                    </div>
                                    <p className="text-slate-500 text-sm">Trusted by 500+ businesses across India</p>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Professional Image with Overlays */}
                        <div className="w-full lg:w-[45%] relative hidden lg:block">
                            <div className="relative">
                                {/* Background Glow */}
                                <div className="absolute -inset-8 bg-gradient-to-r from-amber-500/30 via-amber-600/20 to-blue-600/20 rounded-[3rem] blur-3xl"></div>

                                {/* Main Image Container */}
                                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50">
                                    {/* Professional Business Image */}
                                    <img
                                        src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&auto=format&fit=crop&q=80"
                                        alt="Professional financial consultation"
                                        className="w-full h-[500px] object-cover"
                                    />

                                    {/* Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 to-transparent"></div>

                                    {/* Content Overlay at Bottom */}
                                    <div className="absolute bottom-0 left-0 right-0 p-8">
                                        <div className="glass-dark rounded-2xl p-6 backdrop-blur-md">
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white shadow-lg">
                                                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-slate-400 text-sm">Revenue Managed</p>
                                                    <p className="text-2xl font-bold text-white">₹500+ Crores</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">GST</span>
                                                <span className="px-3 py-1 bg-amber-500/20 text-amber-400 text-xs font-semibold rounded-full">Tax</span>
                                                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-full">Audit</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Stats Card - Top Right */}
                                <div className="absolute -top-6 -right-6 bg-white rounded-2xl p-5 shadow-2xl animate-float">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs font-semibold uppercase">Success Rate</p>
                                            <p className="text-2xl font-bold text-gray-900">99.9%</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Experience Card - Bottom Left */}
                                <div className="absolute -bottom-4 -left-6 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 shadow-2xl animate-float-delayed text-white">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-white/80 text-xs font-semibold uppercase">Experience</p>
                                            <p className="text-2xl font-bold">15+ Years</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Decorative Elements */}
                                <div className="absolute top-1/2 -right-12 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl"></div>
                                <div className="absolute bottom-1/4 -left-8 w-20 h-20 bg-blue-500/20 rounded-full blur-xl"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 animate-bounce">
                    <span className="text-slate-500 text-xs uppercase tracking-widest">Scroll</span>
                    <div className="w-6 h-10 border-2 border-slate-600 rounded-full flex justify-center p-1">
                        <div className="w-1.5 h-3 bg-amber-500 rounded-full animate-pulse"></div>
                    </div>
                </div>
            </section>

            {/* Stats Section - Minimalist */}
            <section className="bg-white py-16 border-b border-gray-100">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center group">
                                <h3 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-2 group-hover:text-amber-500 transition-colors">
                                    <span className="counter" data-target={stat.number}>0</span>{stat.suffix}
                                </h3>
                                <p className="text-gray-500 uppercase tracking-wider text-xs font-bold">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Services Section - Vertical Tabs UI */}
            <section className="py-20 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Core Services</h2>
                        <p className="text-xl text-gray-600">
                            Comprehensive financial, legal, and compliance solutions for your business.
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Left Tab Panel */}
                        <div className="w-full lg:w-1/3">
                            <div className="flex flex-col space-y-2">
                                {Array.isArray(servicesData) && servicesData.map((tab) => (
                                    <button
                                        key={tab.slug}
                                        onClick={() => setActiveTab(tab.slug)}
                                        className={`flex items-center gap-4 p-4 text-left transition-all duration-300 border-l-4 rounded-r-lg ${activeTab === tab.slug
                                            ? 'bg-blue-900 text-white border-amber-500 shadow-xl'
                                            : 'bg-white text-gray-700 border-transparent hover:bg-gray-100 hover:border-gray-300'
                                            }`}
                                    >
                                        <div className={`shrink-0 w-10 h-10 flex items-center justify-center rounded-lg ${activeTab === tab.slug ? 'bg-white/20' : 'bg-gray-100'
                                            }`}>
                                            <i className={`fas ${tab.icon} text-lg ${activeTab === tab.slug ? 'text-white' : 'text-gray-500'}`}></i>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">{tab.category}</h4>
                                            <p className={`text-xs ${activeTab === tab.slug ? 'text-blue-200' : 'text-gray-500'}`}>
                                                Explore Services
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Right Content Panel */}
                        <div className="w-full lg:w-2/3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                                {activeCategory.services.map((item, index) => (
                                    <div key={index} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center">
                                                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center relative border-2 border-white shadow-sm group-hover:bg-amber-500 transition-colors">
                                                    <i className={`fas ${activeCategory.icon} text-amber-500 group-hover:text-white`}></i>
                                                </div>
                                                <h3 className="ml-4 text-lg font-bold text-gray-900 group-hover:text-blue-900 transition-colors">
                                                    <Link to={item.link || `/service/${item.slug}`}>{item.name}</Link>
                                                </h3>
                                            </div>
                                            {item.price && (
                                                <div className="text-right">
                                                    <div className="text-amber-600 font-bold text-lg">
                                                        ₹{item.price}
                                                    </div>
                                                    <div className="text-xs text-gray-400">+ GST | Govt. fee extra</div>
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-gray-600 text-sm mb-4 leading-relaxed line-clamp-2">
                                            {item.short_description || `Expert ${item.name} services for your business compliance.`}
                                        </p>
                                        <Link
                                            to={item.link || `/service/${item.slug}`}
                                            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-50 text-gray-400 group-hover:bg-blue-900 group-hover:text-white transition-all ml-auto"
                                        >
                                            <i className="fas fa-chevron-right"></i>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Insight / CTA - Corporate Style */}
            <section className="py-20 bg-blue-900 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-white/5 skew-x-12 transform origin-top-right"></div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-12">
                        <div className="lg:w-1/2">
                            <h2 className="text-3xl md:text-4xl font-bold mb-6">Partnering for Your Success</h2>
                            <p className="text-blue-200 text-lg mb-8 leading-relaxed">
                                We don't just balance books; we build businesses. Our proactive approach ensures you are always ahead of regulatory changes and market shifts.
                            </p>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs">
                                        <i className="fas fa-check"></i>
                                    </div>
                                    <span className="text-lg">Data-Driven Financial Advice</span>
                                </li>
                                <li className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs">
                                        <i className="fas fa-check"></i>
                                    </div>
                                    <span className="text-lg">Risk Mitigation & Compliance</span>
                                </li>
                                <li className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs">
                                        <i className="fas fa-check"></i>
                                    </div>
                                    <span className="text-lg">Strategic Growth Planning</span>
                                </li>
                            </ul>
                        </div>
                        <div className="lg:w-1/2 bg-white rounded-2xl p-8 shadow-2xl text-gray-800">
                            <h3 className="text-2xl font-bold mb-6">Request a Consultation</h3>
                            <form className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">First Name</label>
                                        <input type="text" className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-3 focus:outline-none focus:border-blue-900" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Last Name</label>
                                        <input type="text" className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-3 focus:outline-none focus:border-blue-900" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                    <input type="email" className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-3 focus:outline-none focus:border-blue-900" />
                                </div>
                                <button className="w-full py-4 bg-amber-500 text-white font-bold rounded hover:bg-amber-600 transition-colors text-lg">
                                    Submit Request
                                </button>
                                <p className="text-xs text-center text-gray-400 mt-4">
                                    We respect your privacy. No spam, ever.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials Section with Slider */}
            <TestimonialSlider testimonials={testimonials} />

            {/* Clients & Trust */}
            <section className="py-16 bg-white">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-sm mb-8">Trusted by industry leaders across sectors</p>
                    <div className="flex flex-wrap justify-center items-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Placeholders for client logos */}
                        <i className="fas fa-building text-5xl hover:text-blue-900"></i>
                        <i className="fas fa-landmark text-5xl hover:text-blue-900"></i>
                        <i className="fas fa-hospital text-5xl hover:text-blue-900"></i>
                        <i className="fas fa-industry text-5xl hover:text-blue-900"></i>
                        <i className="fas fa-shopping-cart text-5xl hover:text-blue-900"></i>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
