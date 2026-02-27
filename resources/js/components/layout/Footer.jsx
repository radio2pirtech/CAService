import React from 'react';
import { Link } from 'react-router-dom';
import { CONTACT, SITE } from '../../constants/site';

const Footer = () => (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
            <div className="bg-gradient-to-r from-blue-800 to-indigo-900 rounded-2xl p-8 mb-12">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="text-2xl font-bold mb-2">Subscribe Our Newsletter</h3>
                        <p className="text-blue-200">Stay updated with latest tax laws and financial updates.</p>
                    </div>
                    <form className="flex gap-3 w-full md:w-auto">
                        <input type="email" placeholder="Enter Your Email" className="px-4 py-3 rounded-lg text-gray-900 outline-none w-full md:w-64" />
                        <button type="submit" className="px-6 py-3 bg-amber-500 hover:bg-amber-600 rounded-lg font-bold transition-colors">SUBSCRIBE</button>
                    </form>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                <div>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                            <i className="fas fa-chart-line text-white text-xl"></i>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">{SITE.name.replace(' & ', ' ')}</h3>
                            <p className="text-xs text-amber-500">& CO. | {SITE.tagline}</p>
                        </div>
                    </div>
                    <p className="text-gray-400 mb-6 text-sm">
                        Complete Financial, Tax, Audit, And Advisory Solutions under one roof. ICAI Registered Firm since {SITE.established}.
                    </p>
                    <div className="flex gap-4">
                        <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors"><i className="fab fa-facebook"></i></a>
                        <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors"><i className="fab fa-twitter"></i></a>
                        <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors"><i className="fab fa-linkedin"></i></a>
                    </div>
                </div>
                <div>
                    <h4 className="text-lg font-bold mb-6 text-amber-500">Our Services</h4>
                    <ul className="space-y-3">
                        <li><Link to="/services" className="text-gray-400 hover:text-white transition-colors">Project Finance</Link></li>
                        <li><Link to="/services" className="text-gray-400 hover:text-white transition-colors">GST Services</Link></li>
                        <li><Link to="/services" className="text-gray-400 hover:text-white transition-colors">Income Tax</Link></li>
                        <li><Link to="/services" className="text-gray-400 hover:text-white transition-colors">Audit Services</Link></li>
                        <li><Link to="/services" className="text-gray-400 hover:text-white transition-colors">Company Law</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-lg font-bold mb-6 text-amber-500">Quick Links</h4>
                    <ul className="space-y-3">
                        <li><Link to="/" className="text-gray-400 hover:text-white transition-colors">Home</Link></li>
                        <li><Link to="/about" className="text-gray-400 hover:text-white transition-colors">About Us</Link></li>
                        <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link></li>
                        <li><Link to="/login" className="text-gray-400 hover:text-white transition-colors">Client Login</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-lg font-bold mb-6 text-amber-500">Contact Us</h4>
                    <ul className="space-y-4">
                        <li className="flex items-start gap-3">
                            <i className="fas fa-map-marker-alt text-blue-500 mt-1"></i>
                            <span className="text-gray-400 text-sm">
                                A/639, Sun WestBank<br />Nr. Shiv Cinema, Ashram Road<br />Navrangpura, Ahmedabad - 380009
                            </span>
                        </li>
                        <li className="flex items-center gap-3">
                            <i className="fas fa-phone text-blue-500"></i>
                            <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="text-gray-400 hover:text-white transition-colors">{CONTACT.phone}</a>
                        </li>
                        <li className="flex items-center gap-3">
                            <i className="fas fa-phone text-blue-500"></i>
                            <a href={`tel:${CONTACT.phoneAlt.replace(/\s/g, '')}`} className="text-gray-400 hover:text-white transition-colors">{CONTACT.phoneAlt}</a>
                        </li>
                        <li className="flex items-center gap-3">
                            <i className="fas fa-envelope text-blue-500"></i>
                            <a href={`mailto:${CONTACT.email}`} className="text-gray-400 hover:text-white transition-colors text-sm">{CONTACT.email}</a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-gray-800 pt-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-gray-400 text-sm">
                        &copy; {new Date().getFullYear()} {SITE.name}. All rights reserved. | ICAI Registered
                    </p>
                    <div className="flex gap-6 text-sm">
                        <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">Terms & Conditions</Link>
                    </div>
                </div>
            </div>
        </div>
    </footer>
);

export default Footer;
