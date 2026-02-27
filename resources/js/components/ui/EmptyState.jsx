import React from 'react';
import { Link } from 'react-router-dom';

const EmptyState = ({ icon = 'fa-inbox', title, message, actionLabel, actionTo }) => (
    <div className="p-12 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className={`fas ${icon} text-4xl text-gray-400`}></i>
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">{title}</h2>
        <p className="text-gray-500 mb-6">{message}</p>
        {actionLabel && actionTo && (
            <Link
                to={actionTo}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-lg font-medium hover:bg-blue-800"
            >
                <i className="fas fa-plus"></i>
                {actionLabel}
            </Link>
        )}
    </div>
);

export default EmptyState;
