import './bootstrap';
import '../css/app.css';

import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { store } from './redux/store';

const Main = lazy(() => import('./Main'));
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const AdminUsers = lazy(() => import('./pages/Admin/Users'));
const AdminRegionalManagers = lazy(() => import('./pages/Admin/RegionalManagers'));
const AdminCategories = lazy(() => import('./pages/Admin/Categories'));
const AdminServicesList = lazy(() => import('./pages/Admin/ServicesList'));
const AdminServiceForm = lazy(() => import('./pages/Admin/ServiceForm'));
const AdminEnquiries = lazy(() => import('./pages/Admin/Enquiries'));
const AdminServiceApplications = lazy(() => import('./pages/Admin/ServiceApplications'));
const AdminAccountants = lazy(() => import('./pages/Admin/Accountants'));
const AccountantDashboard = lazy(() => import('./pages/Accountant/Dashboard'));
const AccountantAssignedUsers = lazy(() => import('./pages/Accountant/AssignedUsers'));
const AccountantServiceRequests = lazy(() => import('./pages/Accountant/ServiceRequests'));
const AccountantCreateRequest = lazy(() => import('./pages/Accountant/CreateRequest'));
const AccountantRequestDetail = lazy(() => import('./pages/Accountant/RequestDetail'));
const AccountantAllAccounts = lazy(() => import('./pages/Accountant/AllAccounts'));

const routeFallback = <div className="min-h-screen p-6 text-sm text-gray-500">Loading...</div>;

// App component to handle routing logic
const App = () => {
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith('/admin');
    let user = null;
    try {
        const storedUser = localStorage.getItem('user');
        user = storedUser && storedUser !== 'undefined' ? JSON.parse(storedUser) : null;
    } catch (e) {
        localStorage.removeItem('user');
    }
    const token = localStorage.getItem('token');
    const isSuperAdmin = !!token && user?.role === 'super_admin';
    const isAccountant = !!token && user?.role === 'accountant';
    const isAccountantRoute = location.pathname.startsWith('/accountant');

    // If it's an admin route, render only admin pages without website layout
    if (isAdminRoute) {
        if (!isSuperAdmin) {
            return <Navigate to="/login" replace />;
        }

        return (
            <Suspense fallback={routeFallback}>
                <Routes>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<AdminUsers />} />
                    <Route path="/admin/regional-managers" element={<AdminRegionalManagers />} />
                    <Route path="/admin/accountants" element={<AdminAccountants />} />
                    <Route path="/admin/categories" element={<AdminCategories />} />
                    <Route path="/admin/services" element={<AdminServicesList />} />
                    <Route path="/admin/services/create" element={<AdminServiceForm />} />
                    <Route path="/admin/services/edit/:id" element={<AdminServiceForm />} />
                    <Route path="/admin/enquiries" element={<AdminEnquiries />} />
                    <Route path="/admin/service-applications" element={<AdminServiceApplications />} />
                    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
            </Suspense>
        );
    }

    // If it's an accountant route, render accountant pages
    if (isAccountantRoute) {
        if (!isAccountant) {
            return <Navigate to="/login" replace />;
        }

        return (
            <Suspense fallback={routeFallback}>
                <Routes>
                    <Route path="/accountant/dashboard" element={<AccountantDashboard />} />
                    <Route path="/accountant/all-accounts" element={<AccountantAllAccounts />} />
                    <Route path="/accountant/users" element={<AccountantAssignedUsers />} />
                    <Route path="/accountant/service-requests" element={<AccountantServiceRequests />} />
                    <Route path="/accountant/service-requests/:id" element={<AccountantRequestDetail />} />
                    <Route path="/accountant/create-request" element={<AccountantCreateRequest />} />
                    <Route path="*" element={<Navigate to="/accountant/dashboard" replace />} />
                </Routes>
            </Suspense>
        );
    }

    // Otherwise, render the main website with its header/footer
    return (
        <Suspense fallback={routeFallback}>
            <Main />
        </Suspense>
    );
};

const container = document.getElementById('app');
if (container) {
    const root = createRoot(container);
    root.render(
        <Provider store={store}>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </Provider>
    );
}
