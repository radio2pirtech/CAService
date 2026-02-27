import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyServices } from '../../redux/serviceSlice';
import UserDashboardLayout from '../../components/UserDashboardLayout';

const DashboardDocuments = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { myServices, loading } = useSelector((state) => state.services);

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
        const currentToken = localStorage.getItem('token');

        if (!currentUser || !currentToken) {
            navigate('/login');
            return;
        }
        dispatch(fetchMyServices());
    }, [dispatch, navigate]);

    const servicesWithDocs = (myServices || []).filter((service) =>
        (service.request_documents || []).some((doc) => doc.status === 'approved')
    );

    return (
        <UserDashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">My Documents</h1>
                        <p className="text-xs text-gray-500">Only Superadmin-approved documents are shown as verified.</p>
                    </div>
                </div>

                <div className="grid gap-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <div className="w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Loading documents...</p>
                        </div>
                    ) : servicesWithDocs.length === 0 ? (
                        <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
                            <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <i className="fas fa-folder-open text-3xl text-gray-200"></i>
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 mb-2">No Verified Documents</h2>
                            <p className="text-sm text-gray-400 mb-8 max-w-sm mx-auto">Documents will appear here after Superadmin approval.</p>
                            <Link to="/services" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-xl text-sm font-bold hover:bg-blue-800 transition-all shadow-md">
                                <i className="fas fa-plus"></i> Start New Service
                            </Link>
                        </div>
                    ) : (
                        servicesWithDocs.map((service) => (
                            <div key={service.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="bg-gray-50/50 px-8 py-4 border-b border-gray-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                                            <i className="fas fa-file-contract text-sm"></i>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Service Item</p>
                                            <h3 className="text-sm font-bold text-gray-800">{service.service?.name}</h3>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest font-mono">ID: #{service.id}</p>
                                    </div>
                                </div>
                                <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {(service.request_documents || []).filter((doc) => doc.status === 'approved').map((doc) => (
                                        <a
                                            key={doc.id}
                                            href={doc.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center gap-4 p-4 rounded-xl bg-white border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all"
                                        >
                                            <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-blue-900 group-hover:text-white transition-all">
                                                <i className="fas fa-file-pdf text-rose-500 group-hover:text-white text-lg"></i>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-gray-800 group-hover:text-blue-900 truncate">
                                                    {doc.file_name || doc.document_type}
                                                </p>
                                                <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-tighter">
                                                    Verified | v{doc.version}
                                                </p>
                                            </div>
                                            <div className="text-gray-300 group-hover:text-blue-900">
                                                <i className="fas fa-chevron-right text-[10px]"></i>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </UserDashboardLayout>
    );
};

export default DashboardDocuments;
