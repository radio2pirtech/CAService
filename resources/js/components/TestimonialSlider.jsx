import React, { useState, useEffect, useRef } from 'react';

const TestimonialSlider = ({ testimonials }) => {
    const itemsPerView = 2;
    const containerRef = useRef(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    
    // Create extended array for seamless looping - only need 1 extra slide at each end
    const extendedTestimonials = [
        ...testimonials.slice(-itemsPerView), // Last 2 items first
        ...testimonials,                      // Original items
        ...testimonials.slice(0, itemsPerView) // First 2 items last
    ];
    
    const totalSlides = Math.ceil(extendedTestimonials.length / itemsPerView);
    const totalOriginalGroups = Math.ceil(testimonials.length / itemsPerView);

    // Auto-scroll with smooth transition
    useEffect(() => {
        if (isPaused || isTransitioning) return;
        
        const interval = setInterval(() => {
            setIsTransitioning(true);
            setCurrentIndex(prev => {
                const nextIndex = prev + 1;
                // If we're at the last cloned slide, jump to original without animation
                if (nextIndex >= totalSlides - 1) {
                    setTimeout(() => {
                        setCurrentIndex(1); // Jump to first original slide
                        setIsTransitioning(false);
                    }, 700);
                    return nextIndex;
                }
                return nextIndex;
            });
            
            // Reset transition flag after animation
            setTimeout(() => {
                setIsTransitioning(false);
            }, 700);
            
        }, 3000);
        
        return () => clearInterval(interval);
    }, [isPaused, isTransitioning, totalSlides]);

    // Handle seamless jump when reaching edges
    useEffect(() => {
        // Jump to corresponding original slide when at cloned positions
        if (currentIndex === 0) {
            const timer = setTimeout(() => {
                setCurrentIndex(totalSlides - 2);
                setIsTransitioning(false);
            }, 50);
            return () => clearTimeout(timer);
        }
        
        if (currentIndex === totalSlides - 1) {
            const timer = setTimeout(() => {
                setCurrentIndex(1);
                setIsTransitioning(false);
            }, 50);
            return () => clearTimeout(timer);
        }
    }, [currentIndex, totalSlides]);

    const handleNext = () => {
        setIsTransitioning(true);
        setCurrentIndex(prev => prev + 1);
        setIsPaused(true);
        
        setTimeout(() => {
            setIsTransitioning(false);
        }, 700);
    };

    const handlePrev = () => {
        setIsTransitioning(true);
        setCurrentIndex(prev => prev - 1);
        setIsPaused(true);
        
        setTimeout(() => {
            setIsTransitioning(false);
        }, 700);
    };

    // Get display index for dots
    const getDisplayIndex = () => {
        let idx = currentIndex - 1; // Account for the extra slide at start
        if (idx < 0) idx = totalOriginalGroups - 1;
        if (idx >= totalOriginalGroups) idx = 0;
        return idx;
    };

    const goToSlide = (slideIndex) => {
        setIsTransitioning(true);
        setIsPaused(true);
        setCurrentIndex(slideIndex + 1); // +1 for the extra starting slide
        
        setTimeout(() => {
            setIsTransitioning(false);
        }, 700);
    };

    // Calculate transform for smooth slide - FIXED
    const getTransform = () => {
        // Each slide group takes 100% width since we only show 1 group at a time
        const slideWidth = 100;
        const offset = -(currentIndex * slideWidth);
        return `translateX(${offset}%)`;
    };

    return (
        <section className="py-20 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-4">
                        <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                        <span className="text-amber-600 text-sm font-semibold tracking-wider uppercase">Testimonials</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        What Our Clients Say
                    </h2>
                    <p className="text-xl text-gray-600">
                        Trusted by 500+ businesses across India
                    </p>
                </div>

                {/* Slider Container */}
                <div 
                    className="relative max-w-6xl mx-auto"
                    ref={containerRef}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setTimeout(() => setIsPaused(false), 300)}
                >
                    {/* Main Slider */}
                    <div className="overflow-hidden rounded-2xl">
                        <div 
                            className="flex"
                            style={{ 
                                transform: getTransform(),
                                transition: isTransitioning ? 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
                            }}
                        >
                            {Array.from({ length: totalSlides }).map((_, groupIndex) => (
                                <div 
                                    key={groupIndex} 
                                    className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2 flex-shrink-0"
                                    style={{ 
                                        width: '100%', // Each slide takes full width
                                        minWidth: '100%' // Ensures only one slide is visible
                                    }}
                                >
                                    {extendedTestimonials
                                        .slice(groupIndex * itemsPerView, (groupIndex + 1) * itemsPerView)
                                        .map((testimonial, idx) => (
                                        <div 
                                            key={`${groupIndex}-${idx}`}
                                            className="bg-white rounded-2xl p-6 md:p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 group h-full"
                                        >
                                            {/* Quote Icon */}
                                            <div className="mb-6">
                                                <svg className="w-10 h-10 text-amber-200 group-hover:text-amber-300 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
                                                </svg>
                                            </div>

                                            {/* Quote Text */}
                                            <p className="text-gray-600 text-lg leading-relaxed mb-6 italic">
                                                "{testimonial.quote}"
                                            </p>

                                            {/* Star Rating */}
                                            <div className="flex gap-1 mb-6">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <svg key={star} className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20">
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                                                    </svg>
                                                ))}
                                            </div>

                                            {/* Author Info */}
                                            <div className="flex items-center gap-4 pt-6 border-t border-gray-100 mt-auto">
                                                <img 
                                                    src={testimonial.image}
                                                    alt={testimonial.name}
                                                    className="w-14 h-14 rounded-full object-cover border-2 border-amber-500 shadow-md group-hover:scale-110 transition-transform duration-300"
                                                />
                                                <div>
                                                    <h4 className="font-bold text-gray-900 text-lg">{testimonial.name}</h4>
                                                    <p className="text-gray-500 text-sm">{testimonial.designation}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Arrows */}
                    <button 
                        onClick={handlePrev}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-6 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center text-blue-900 hover:bg-blue-900 hover:text-white transition-all duration-300 z-10 border border-gray-100 group"
                        aria-label="Previous slide"
                    >
                        <svg className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button 
                        onClick={handleNext}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-6 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center text-blue-900 hover:bg-blue-900 hover:text-white transition-all duration-300 z-10 border border-gray-100 group"
                        aria-label="Next slide"
                    >
                        <svg className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    {/* Dots Navigation */}
                    <div className="flex justify-center gap-3 mt-10">
                        {Array.from({ length: totalOriginalGroups }).map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={`h-2.5 rounded-full transition-all duration-500 ${
                                    getDisplayIndex() === index 
                                        ? 'bg-blue-900 w-10' 
                                        : 'bg-gray-300 hover:bg-gray-400 w-2.5'
                                }`}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TestimonialSlider;