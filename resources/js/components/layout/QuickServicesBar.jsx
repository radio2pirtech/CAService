import React from 'react';
import { Link } from 'react-router-dom';
import { QUICK_SERVICES } from '../../constants/site';

const QuickServicesBar = () => (
    <div className="bg-gray-50 border-b hidden lg:block">
        <div className="container mx-auto px-4">
            <div className="flex items-center justify-center gap-8 py-3">
                {QUICK_SERVICES.map((service, i) => (
                    <Link key={i} to="/services" className="flex items-center gap-2 text-gray-600 hover:text-blue-900 transition-colors text-sm">
                        <i className={`fas ${service.icon} text-amber-500`}></i>
                        <span>{service.name}</span>
                    </Link>
                ))}
            </div>
        </div>
    </div>
);

export default QuickServicesBar;
