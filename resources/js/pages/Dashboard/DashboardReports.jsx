import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyServices } from '../../redux/serviceSlice';
import UserDashboardLayout from '../../components/UserDashboardLayout';

const DashboardReports = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { myServices } = useSelector((state) => state.services);
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!user || !token) { navigate('/login'); return; }
        dispatch(fetchMyServices());
    }, [dispatch, navigate, user, token]);

    // For now, filtering completed services or services that might have reports
    const servicesWithReports = (myServices || []).filter(s => s.status === 'completed');

    return (
        <UserDashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-800">My Reports</h1>
                    <p className="text-xs text-gray-500">View and download your service reports and audit documents.</p>
                </div>

                {servicesWithReports.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
                        <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <i className="fas fa-file-alt text-3xl text-gray-200"></i>
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">No Reports Yet</h2>
                        <p className="text-sm text-gray-400 mb-8 max-w-sm mx-auto">Once your applications are processed, your reports and documents will appear here.</p>
                        <Link to="/dashboard/applications" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-xl text-sm font-bold hover:bg-blue-800 transition-all shadow-md">
                            <i className="fas fa-tasks"></i> Check Application Status
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {servicesWithReports.map((s) => (
                            <div key={s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all group p-6">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                                        <i className="fas fa-file-invoice text-lg"></i>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Report ID: #{s.id}</p>
                                        <h3 className="text-sm font-bold text-gray-800 truncate">{s.service?.name}</h3>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Date</span>
                                        <span className="text-xs font-bold text-gray-700">{new Date(s.updated_at).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Status</span>
                                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-bold uppercase tracking-widest border border-emerald-100">Ready</span>
                                    </div>
                                </div>

                                <button className="w-full py-3 bg-blue-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-800 transition-all flex items-center justify-center gap-2 shadow-md">
                                    <i className="fas fa-download"></i> Download Report
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </UserDashboardLayout>
    );
};

export default DashboardReports;
