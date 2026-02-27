import React from 'react';
import { CONTACT } from '../../constants/site';

const WhatsAppButton = () => (
    <a
        href={`https://wa.me/${CONTACT.whatsapp}`}
        className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all z-50"
        title="Chat on WhatsApp"
    >
        <i className="fab fa-whatsapp text-2xl"></i>
    </a>
);

export default WhatsAppButton;
