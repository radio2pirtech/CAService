import React from 'react';

const Alert = ({ type = 'success', message, onDismiss, className = '' }) => {
    const styles = {
        success: 'bg-green-100 text-green-700 border-green-200',
        error: 'bg-red-100 text-red-700 border-red-200',
    };
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';

    return (
        <div className={`p-4 rounded-lg border flex items-center justify-between gap-2 ${styles[type]} ${className}`}>
            <div className="flex items-center gap-2">
                <i className={`fas ${icon}`}></i>
                <span>{message}</span>
            </div>
            {onDismiss && (
                <button onClick={onDismiss} className="hover:opacity-80">
                    <i className="fas fa-times"></i>
                </button>
            )}
        </div>
    );
};

export default Alert;
