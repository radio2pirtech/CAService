import React, { useState } from 'react';

const IconPicker = ({ value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    const icons = [
        { class: 'fa-briefcase', name: 'Briefcase' },
        { class: 'fa-building', name: 'Building' },
        { class: 'fa-calculator', name: 'Calculator' },
        { class: 'fa-chart-line', name: 'Chart Line' },
        { class: 'fa-chart-pie', name: 'Chart Pie' },
        { class: 'fa-clipboard-check', name: 'Clipboard Check' },
        { class: 'fa-coins', name: 'Coins' },
        { class: 'fa-file-alt', name: 'File Alt' },
        { class: 'fa-file-invoice', name: 'File Invoice' },
        { class: 'fa-file-invoice-dollar', name: 'File Invoice Dollar' },
        { class: 'fa-file-signature', name: 'File Signature' },
        { class: 'fa-folder-open', name: 'Folder Open' },
        { class: 'fa-gavel', name: 'Gavel' },
        { class: 'fa-hand-holding-usd', name: 'Hand Holding USD' },
        { class: 'fa-landmark', name: 'Landmark' },
        { class: 'fa-money-bill-wave', name: 'Money Bill Wave' },
        { class: 'fa-money-check-alt', name: 'Money Check' },
        { class: 'fa-percent', name: 'Percent' },
        { class: 'fa-piggy-bank', name: 'Piggy Bank' },
        { class: 'fa-receipt', name: 'Receipt' },
        { class: 'fa-search-dollar', name: 'Search Dollar' },
        { class: 'fa-shield-alt', name: 'Shield Alt' },
        { class: 'fa-shopping-cart', name: 'Shopping Cart' },
        { class: 'fa-signature', name: 'Signature' },
        { class: 'fa-store', name: 'Store' },
        { class: 'fa-tasks', name: 'Tasks' },
        { class: 'fa-trademark', name: 'Trademark' },
        { class: 'fa-university', name: 'University' },
        { class: 'fa-user-tie', name: 'User Tie' },
        { class: 'fa-wallet', name: 'Wallet' },
        { class: 'fa-balance-scale', name: 'Balance Scale' },
        { class: 'fa-book', name: 'Book' },
        { class: 'fa-business-time', name: 'Business Time' },
        { class: 'fa-certificate', name: 'Certificate' },
        { class: 'fa-city', name: 'City' },
        { class: 'fa-credit-card', name: 'Credit Card' },
        { class: 'fa-database', name: 'Database' },
        { class: 'fa-exchange-alt', name: 'Exchange Alt' },
        { class: 'fa-file-contract', name: 'File Contract' },
        { class: 'fa-globe', name: 'Globe' },
        { class: 'fa-industry', name: 'Industry' },
        { class: 'fa-key', name: 'Key' },
        { class: 'fa-lock', name: 'Lock' },
        { class: 'fa-paper-plane', name: 'Paper Plane' },
        { class: 'fa-stamp', name: 'Stamp' },
        { class: 'fa-user-check', name: 'User Check' },
        { class: 'fa-users', name: 'Users' },
        { class: 'fa-cog', name: 'Cog' },
        { class: 'fa-home', name: 'Home' },
    ];

    const filteredIcons = icons.filter(icon => 
        icon.name.toLowerCase().includes(search.toLowerCase()) ||
        icon.class.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="relative">
            <label className="block text-sm font-medium text-gray-600 mb-1">Icon</label>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none flex items-center gap-3 bg-white hover:bg-gray-50"
            >
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className={`fas ${value} text-blue-600`}></i>
                </div>
                <span className="flex-1 text-left">{value}</span>
                <i className={`fas fa-chevron-down transition-transform ${isOpen ? 'rotate-180' : ''}`}></i>
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-200 max-h-80 overflow-hidden">
                    <div className="p-3 border-b border-gray-100">
                        <div className="relative">
                            <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            <input
                                type="text"
                                placeholder="Search icons..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                    <div className="overflow-y-auto max-h-60 p-2">
                        <div className="grid grid-cols-6 gap-2">
                            {filteredIcons.map((icon) => (
                                <button
                                    key={icon.class}
                                    type="button"
                                    onClick={() => {
                                        onChange(icon.class);
                                        setIsOpen(false);
                                        setSearch('');
                                    }}
                                    className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all ${
                                        value === icon.class
                                            ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500'
                                            : 'hover:bg-gray-100'
                                    }`}
                                    title={icon.name}
                                >
                                    <i className={`fas ${icon.class} text-lg`}></i>
                                    <span className="text-[10px] text-center truncate w-full">{icon.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IconPicker;
