import React from 'react';
import RoleDashboardLayout from './RoleDashboardLayout';

const navItems = [
    { path: '/accountant/dashboard', label: 'Dashboard', icon: 'fa-th-large' },
    { path: '/accountant/all-accounts', label: 'Accounts List', icon: 'fa-address-book' },
    { path: '/accountant/users', label: 'Clients', icon: 'fa-users' },
    { path: '/accountant/service-requests', label: 'Services', icon: 'fa-clipboard-list' },
    { path: '/accountant/create-request', label: 'Create Request', icon: 'fa-plus-circle' },
];

const AccountantLayout = ({ children }) => {
    return (
        <RoleDashboardLayout
            navItems={navItems}
            dashboardPath="/accountant/dashboard"
            portalTitle="Accountant Dashboard"
            roleTag="Accountant"
            sectionLabel="Navigation"
            statusTitle="Accountant Status"
            statusText="Online"
            theme="blue"
        >
            {children}
        </RoleDashboardLayout>
    );
};

export default AccountantLayout;
