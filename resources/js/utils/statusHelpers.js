const STATUS_CONFIG = {
    pending: {
        color: 'bg-amber-100 text-amber-700 border border-amber-200',
        colorShort: 'bg-amber-100 text-amber-700',
        icon: 'fa-hourglass-half',
        label: 'Pending',
        progress: 10,
    },
    document_collection: {
        color: 'bg-blue-100 text-blue-700 border border-blue-200',
        colorShort: 'bg-blue-100 text-blue-700',
        icon: 'fa-folder-open',
        label: 'Document Collection',
        progress: 30,
    },
    submitted_to_ca: {
        color: 'bg-indigo-100 text-indigo-700 border border-indigo-200',
        colorShort: 'bg-indigo-100 text-indigo-700',
        icon: 'fa-paper-plane',
        label: 'Submitted To CA',
        progress: 50,
    },
    under_review: {
        color: 'bg-cyan-100 text-cyan-700 border border-cyan-200',
        colorShort: 'bg-cyan-100 text-cyan-700',
        icon: 'fa-magnifying-glass',
        label: 'Under Review',
        progress: 70,
    },
    revision_requested: {
        color: 'bg-rose-100 text-rose-700 border border-rose-200',
        colorShort: 'bg-rose-100 text-rose-700',
        icon: 'fa-rotate-left',
        label: 'Revision Requested',
        progress: 45,
    },
    applied: {
        color: 'bg-blue-100 text-blue-700 border border-blue-200',
        colorShort: 'bg-blue-100 text-blue-700',
        icon: 'fa-paper-plane',
        label: 'Applied',
        progress: 25,
    },
    in_progress: {
        color: 'bg-amber-100 text-amber-700 border border-amber-200',
        colorShort: 'bg-amber-100 text-amber-700',
        icon: 'fa-spinner',
        label: 'In Progress',
        progress: 60,
    },
    completed: {
        color: 'bg-green-100 text-green-700 border border-green-200',
        colorShort: 'bg-green-100 text-green-700',
        icon: 'fa-check-circle',
        label: 'Completed',
        progress: 100,
    },
    cancelled: {
        color: 'bg-red-100 text-red-700 border border-red-200',
        colorShort: 'bg-red-100 text-red-700',
        icon: 'fa-times-circle',
        label: 'Cancelled',
        progress: 0,
    },
};

const DEFAULT = {
    color: 'bg-gray-100 text-gray-700 border border-gray-200',
    colorShort: 'bg-gray-100 text-gray-700',
    icon: 'fa-circle',
    label: null,
    progress: 0,
};

const getConfig = (status) => STATUS_CONFIG[status] || { ...DEFAULT, label: status };

export const getStatusColor = (status) => getConfig(status).color;
export const getStatusColorShort = (status) => getConfig(status).colorShort;
export const getStatusIcon = (status) => getConfig(status).icon;
export const getStatusLabel = (status) => getConfig(status).label || status;
export const getProgressPercentage = (status) => getConfig(status).progress;
