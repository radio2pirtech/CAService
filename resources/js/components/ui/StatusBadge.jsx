import React from 'react';
import { getStatusColor, getStatusIcon, getStatusLabel } from '../../utils/statusHelpers';

const StatusBadge = ({ status, showIcon = false }) => (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(status)}`}>
        {showIcon && <i className={`fas ${getStatusIcon(status)}`}></i>}
        {getStatusLabel(status)}
    </span>
);

export default StatusBadge;
