import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import IconPicker from '../../components/IconPicker';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);

    const [newCategory, setNewCategory] = useState({
        name: '',
        icon: 'fa-briefcase',
        description: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const response = await axios.get('/api/admin/categories', { headers });
            setCategories(response.data?.data || []);
        } catch (error) {
            console.error('Error fetching categories', error);
            if ([401, 403].includes(error?.response?.status)) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    };

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 5000);
    };

    const getAuthHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`
    });

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('/api/admin/categories/store', newCategory, { headers: getAuthHeaders() });
            showMessage('success', response.data.message || 'Category created');
            fetchData();
            setNewCategory({ name: '', icon: 'fa-briefcase', description: '' });
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Creation failed');
        }
    };

    const handleUpdateCategory = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`/api/admin/categories/update/${editingCategory.id}`, editingCategory, { headers: getAuthHeaders() });
            showMessage('success', response.data.message || 'Category updated');
            fetchData();
            setEditingCategory(null);
        } catch (error) {
            showMessage('error', error.response?.data?.message || 'Update failed');
        }
    };

    const handleDeleteCategory = async (categoryId, servicesCount) => {
        if (servicesCount > 0) {
            showMessage('error', 'Integrity Lock: Cannot delete category with active services');
            return;
        }
        if (!confirm('Are you sure you want to permanently remove this category?')) return;

        try {
            await axios.delete(`/api/admin/categories/${categoryId}`, { headers: getAuthHeaders() });
            showMessage('success', 'Category purged');
            fetchData();
        } catch (error) {
            showMessage('error', 'Deletion failed');
        }
    };

    if (loading) return (
        <AdminLayout>
            <div className="flex items-center justify-center h-96">
                <div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
            </div>
        </AdminLayout>
    );

    return (
        <AdminLayout>
            <div className="animate-fadeIn">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Taxonomy</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">Classify and organize your service catalog for optimal navigation.</p>
                </div>

                {message && (
                    <div className={`p-4 mb-8 rounded-[1.5rem] border animate-slideUp flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-rose-50 text-rose-800 border-rose-100'
                        }`}>
                        <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                        <span className="text-sm font-bold tracking-tight">{message.text}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    {/* Form Section */}
                    <div className="xl:col-span-1">
                        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] sticky top-28">
                            <h2 className="text-xl font-black text-gray-900 tracking-tight mb-8 flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                    <i className={`fas ${editingCategory ? 'fa-pen-nib' : 'fa-folder-plus'} text-sm`}></i>
                                </div>
                                {editingCategory ? 'Edit Node' : 'Define Category'}
                            </h2>
                            <form onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory} className="space-y-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Label Name</label>
                                    <input type="text"
                                        value={editingCategory ? editingCategory.name : newCategory.name}
                                        onChange={(e) => editingCategory
                                            ? setEditingCategory({ ...editingCategory, name: e.target.value })
                                            : setNewCategory({ ...newCategory, name: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-blue-500/10 outline-none text-sm font-bold transition-all"
                                        placeholder="e.g. Corporate Law" required />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Visual Icon</label>
                                    <div className="premium-icon-picker">
                                        <IconPicker
                                            value={editingCategory ? editingCategory.icon : newCategory.icon}
                                            onChange={(icon) => editingCategory
                                                ? setEditingCategory({ ...editingCategory, icon })
                                                : setNewCategory({ ...newCategory, icon })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Brief Context</label>
                                    <textarea
                                        value={editingCategory ? editingCategory.description : newCategory.description}
                                        onChange={(e) => editingCategory
                                            ? setEditingCategory({ ...editingCategory, description: e.target.value })
                                            : setNewCategory({ ...newCategory, description: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-blue-500/10 outline-none text-sm font-bold transition-all resize-none"
                                        rows="4" placeholder="Describe the scope of this category..." />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="flex-1 bg-blue-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-lg shadow-blue-900/20 hover:bg-blue-800 transition-all active:scale-[0.98]">
                                        {editingCategory ? 'Update Node' : 'Add to Catalog'}
                                    </button>
                                    {editingCategory && (
                                        <button type="button" onClick={() => setEditingCategory(null)}
                                            className="px-6 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-gray-100 transition-all">
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Nodes Grid */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active nodes in taxonomy</p>
                            <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">{categories.length} Units</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {categories.map(category => (
                                <div key={category.id} className="bg-white p-8 rounded-[2rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] hover:shadow-[var(--admin-card-hover)] transition-all group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 bg-gray-50 rounded-full opacity-40 transition-transform group-hover:scale-125"></div>

                                    <div className="relative z-10">
                                        <div className="flex items-start justify-between mb-6">
                                            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-[1.25rem] flex items-center justify-center shadow-lg shadow-amber-900/5 group-hover:scale-110 transition-transform duration-500">
                                                <i className={`fas ${category.icon} text-xl`}></i>
                                            </div>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => setEditingCategory(category)}
                                                    className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all">
                                                    <i className="fas fa-edit text-xs"></i>
                                                </button>
                                                <button onClick={() => handleDeleteCategory(category.id, category.services_count)}
                                                    disabled={category.services_count > 0}
                                                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${category.services_count > 0
                                                            ? 'bg-gray-50 text-gray-200 cursor-not-allowed'
                                                            : 'bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white'
                                                        }`}>
                                                    <i className="fas fa-trash text-xs"></i>
                                                </button>
                                            </div>
                                        </div>

                                        <h3 className="text-lg font-black text-gray-900 tracking-tight mb-2 group-hover:text-blue-900 transition-colors uppercase">{category.name}</h3>
                                        <p className="text-xs text-gray-500 font-medium leading-relaxed mb-6 line-clamp-2">
                                            {category.description || 'No specialized description provided for this organizational unit.'}
                                        </p>

                                        <div className="flex items-center gap-2 pt-4 border-t border-gray-50">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{category.services_count} Services Integrated</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {categories.length === 0 && (
                            <div className="bg-white rounded-[2rem] border border-dashed border-gray-200 p-20 text-center">
                                <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <i className="fas fa-folder-open text-3xl text-gray-200"></i>
                                </div>
                                <h4 className="text-lg font-black text-gray-900 tracking-tight">Empty Repository</h4>
                                <p className="text-sm text-gray-400 font-medium mt-2">Initialize your taxonomy by adding a new node.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .bg-emerald-50 { background-color: #ecfdf5; }
                .text-emerald-800 { color: #065f46; }
                .border-emerald-100 { border-color: #d1fae5; }
                .bg-rose-50 { background-color: #fff1f2; }
                .text-rose-800 { color: #9f1239; }
                .border-rose-100 { border-color: #ffe4e6; }
                
                .premium-icon-picker .relative > label { display: none; }
                .premium-icon-picker .relative > button { 
                    background-color: #f9fafb;
                    border: 0;
                    border-radius: 1.25rem;
                    padding: 0.875rem 1.25rem;
                    font-size: 0.875rem;
                    font-weight: 700;
                }
                .premium-icon-picker .relative > button:focus {
                    box-shadow: 0 0 0 2px rgba(30, 58, 138, 0.1);
                }
            `}} />
        </AdminLayout>
    );
};

export default Categories;
