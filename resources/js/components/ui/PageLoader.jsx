import React from 'react';

const PageLoader = ({ message = 'Loading...' }) => (
    <div className="min-h-[300px] flex items-center justify-center">
        <div className="text-center">
            <div className="flex gap-2 items-end justify-center mb-4">
                {[0, 1, 2, 3, 4].map((i) => (
                    <span
                        key={i}
                        className="w-2 h-8 bg-blue-900 rounded-sm animate-loading-bar"
                        style={{ animationDelay: `${i * 100}ms` }}
                    />
                ))}
            </div>
            <p className="text-gray-600 font-medium animate-pulse">{message}</p>
        </div>
    </div>
);

export default PageLoader;
