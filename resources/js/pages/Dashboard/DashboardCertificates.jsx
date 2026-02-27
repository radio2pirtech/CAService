import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyServices } from '../../redux/serviceSlice';
import UserDashboardLayout from '../../components/UserDashboardLayout';

const DashboardCertificates = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { myServices } = useSelector((state) => state.services);
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!user || !token) { navigate('/login'); return; }
        dispatch(fetchMyServices());
    }, [dispatch, navigate, user, token]);

    const completedServices = (myServices || []).filter(s => s.status === 'completed');

    return (
        <UserDashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-800">My Certificates</h1>
                    <p className="text-xs text-gray-500">View and download your official certificates and registrations.</p>
                </div>

                {completedServices.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
                        <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <i className="fas fa-award text-3xl text-gray-200"></i>
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">No Certificates Yet</h2>
                        <p className="text-sm text-gray-400 mb-8 max-w-sm mx-auto">Once your services are completed, you can access and download your official certificates here.</p>
                        <Link to="/dashboard/applications" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-xl text-sm font-bold hover:bg-blue-800 transition-all shadow-md">
                            <i className="fas fa-tasks"></i> View Applications
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {completedServices.map((s) => (
                            <div key={s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all group">
                                <div className="aspect-[16/9] bg-blue-900 relative flex items-center justify-center p-6">
                                    <div className="absolute inset-0 bg-blue-950/20"></div>
                                    <div className="relative text-center">
                                        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center mx-auto mb-4 border border-white/20 shadow-xl">
                                            <i className="fas fa-award text-3xl text-white"></i>
                                        </div>
                                        <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1">{s.service?.category?.name || 'CERTIFICATE'}</p>
                                        <h4 className="text-sm font-bold text-white leading-tight">{s.service?.name}</h4>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-center mb-6">
                                        <div>
                                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Issued Date</p>
                                            <p className="text-xs font-bold text-gray-800">{new Date(s.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                                            <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-tight">Verified</span>
                                        </div>
                                    </div>
                                    <button className="w-full py-3 bg-blue-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-800 transition-all flex items-center justify-center gap-2 shadow-md">
                                        <i className="fas fa-download"></i> Download Certificate
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </UserDashboardLayout>
    );
};

export default DashboardCertificates;
