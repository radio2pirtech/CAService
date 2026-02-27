import React from 'react';
import { CONTACT, SITE } from '../../constants/site';

const TopBar = () => (
    <div className="bg-blue-900 text-white py-2 hidden md:block">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
            <div className="flex items-center gap-6">
                <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-amber-400 transition-colors">
                    <i className="fas fa-phone"></i>
                    <span>{CONTACT.phone}</span>
                </a>
                <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-amber-400 transition-colors">
                    <i className="fas fa-envelope"></i>
                    <span>{CONTACT.email}</span>
                </a>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-blue-200">ICAI Registered | Since {SITE.established}</span>
                <div className="flex gap-3">
                    <a href="#" className="hover:text-amber-400 transition-colors"><i className="fab fa-facebook"></i></a>
                    <a href="#" className="hover:text-amber-400 transition-colors"><i className="fab fa-twitter"></i></a>
                    <a href="#" className="hover:text-amber-400 transition-colors"><i className="fab fa-linkedin"></i></a>
                </div>
            </div>
        </div>
    </div>
);

export default TopBar;
