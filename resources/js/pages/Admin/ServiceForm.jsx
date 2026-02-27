import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import ReactQuill from 'react-quill-new';
import AdminLayout from '../../components/AdminLayout';
import 'react-quill-new/dist/quill.snow.css';

const initialState = {
    service_category_id: '',
    name: '',
    short_description: '',
    long_description: '',
    link: '',
    faqs: [{ question: '', answer: '' }],
    pricing_plans: [{ name: 'Basic', price: '', features: [''] }],
    required_documents_list: [{ name: '', description: '', is_required: true }],
    extra_documents: [{ name: '', description: '' }],
    price: '',
    admin_notes: ''
};

const SectionCard = ({ title, subtitle, children }) => (
    <section className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)]">
        <div className="px-8 py-6 border-b border-gray-100/70">
            <h2 className="text-lg font-black text-gray-900 tracking-tight">{title}</h2>
            {subtitle && <p className="text-xs text-gray-500 font-medium mt-1">{subtitle}</p>}
        </div>
        <div className="p-8">{children}</div>
    </section>
);

const labelClass = 'block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1';
const inputClass = 'w-full px-5 py-3.5 bg-gray-50/50 border-0 rounded-2xl focus:ring-4 focus:ring-blue-500/5 outline-none text-sm font-bold text-gray-800 transition-all';

const ServiceForm = () => {
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialState);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    const getAuthHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`
    });

    useEffect(() => {
        const fetchInitial = async () => {
            try {
                const headers = getAuthHeaders();
                const catsRes = await axios.get('/api/admin/categories', { headers });
                setCategories(catsRes.data?.data || []);

                if (isEditMode) {
                    const svcRes = await axios.get(`/api/admin/services/${id}`, { headers });
                    const svc = svcRes.data?.data || svcRes.data;
                    setForm({
                        ...initialState,
                        ...svc,
                        faqs: svc.faqs?.length ? svc.faqs : [{ question: '', answer: '' }],
                        pricing_plans: svc.pricing_plans?.length ? svc.pricing_plans : [{ name: 'Basic', price: '', features: [''] }],
                        required_documents_list: svc.required_documents_list?.length ? svc.required_documents_list : [{ name: '', description: '', is_required: true }],
                        extra_documents: svc.extra_documents?.length ? svc.extra_documents : [{ name: '', description: '' }]
                    });
                }
            } catch (err) {
                if ([401, 403].includes(err?.response?.status)) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }
            } finally {
                setLoading(false);
            }
        };

        fetchInitial();
    }, [id, isEditMode]);

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 4500);
    };

    const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

    const updateRepeater = (field, index, subField, value, subIndex = null) => {
        setForm((prev) => {
            const nextArray = [...prev[field]];
            if (subIndex !== null) {
                const nested = [...nextArray[index][subField]];
                nested[subIndex] = value;
                nextArray[index] = { ...nextArray[index], [subField]: nested };
            } else {
                nextArray[index] = { ...nextArray[index], [subField]: value };
            }
            return { ...prev, [field]: nextArray };
        });
    };

    const addItem = (field, defaultVal) => {
        setForm((prev) => ({ ...prev, [field]: [...prev[field], defaultVal] }));
    };

    const removeItem = (field, index) => {
        setForm((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
    };

    const addSubItem = (field, index, subField, defaultVal) => {
        setForm((prev) => {
            const nextArray = [...prev[field]];
            nextArray[index] = {
                ...nextArray[index],
                [subField]: [...nextArray[index][subField], defaultVal]
            };
            return { ...prev, [field]: nextArray };
        });
    };

    const removeSubItem = (field, index, subField, subIndex) => {
        setForm((prev) => {
            const nextArray = [...prev[field]];
            nextArray[index] = {
                ...nextArray[index],
                [subField]: nextArray[index][subField].filter((_, i) => i !== subIndex)
            };
            return { ...prev, [field]: nextArray };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const endpoint = isEditMode ? `/api/admin/services/update/${id}` : '/api/admin/services/store';
            const response = await axios.post(endpoint, form, { headers: getAuthHeaders() });
            showMessage('success', response.data?.message || 'Saved successfully.');

            if (!isEditMode) {
                setTimeout(() => navigate('/admin/services'), 1200);
            }
        } catch (err) {
            showMessage('error', err.response?.data?.message || 'Unable to save service.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="w-10 h-10 border-4 border-blue-700 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="max-w-[1400px] mx-auto pb-16 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <Link to="/admin/services" className="h-12 w-12 rounded-2xl border border-gray-100 bg-white text-gray-500 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center shadow-sm transition-all">
                            <i className="fas fa-arrow-left text-sm"></i>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">{isEditMode ? 'Modify Service Node' : 'Initialize Service'}</h1>
                            <p className="text-sm text-gray-500 font-medium mt-1">{isEditMode ? 'Update service intelligence and operational configuration.' : 'Add a new node to the service taxonomy with pricing and logic.'}</p>
                        </div>
                    </div>
                </div>

                {message && (
                    <div className={`px-6 py-5 rounded-[2.5rem] border animate-slideUp flex items-center gap-4 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-rose-50 text-rose-800 border-rose-100'}`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${message.type === 'success' ? 'bg-emerald-100/50' : 'bg-rose-100/50'}`}>
                            <i className={`fas ${message.type === 'success' ? 'fa-check-double' : 'fa-exclamation-triangle'}`}></i>
                        </div>
                        <span className="text-sm font-black tracking-tight">{message.text}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    <div className="xl:col-span-2 space-y-8">
                        <SectionCard title="Basic Details" subtitle="Core metadata used in listings and detail pages.">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Category *</label>
                                    <select
                                        value={form.service_category_id}
                                        onChange={(e) => updateField('service_category_id', e.target.value)}
                                        className={inputClass}
                                        required
                                    >
                                        <option value="">Select category</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Service Name *</label>
                                    <input value={form.name} onChange={(e) => updateField('name', e.target.value)} className={inputClass} placeholder="Example: GST Registration" required />
                                </div>
                                <div>
                                    <label className={labelClass}>Main Price (INR) *</label>
                                    <input type="number" step="0.01" value={form.price || ''} onChange={(e) => updateField('price', e.target.value)} className={inputClass} placeholder="499.00" required />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Short Description</label>
                                    <input value={form.short_description || ''} onChange={(e) => updateField('short_description', e.target.value)} className={inputClass} placeholder="Concise summary for cards and list view" />
                                </div>
                            </div>
                        </SectionCard>

                        <SectionCard title="Detailed Context" subtitle="Granular service documentation rendered via interactive rich-text.">
                            <div className="rounded-3xl border border-gray-100/80 overflow-hidden bg-gray-50/20">
                                <ReactQuill
                                    theme="snow"
                                    value={form.long_description || ''}
                                    onChange={(value) => updateField('long_description', value)}
                                    className="h-80 mb-12"
                                    placeholder="Interrogate process, scope, and technical inclusions..."
                                />
                            </div>
                        </SectionCard>

                        <SectionCard title="Pricing Plans" subtitle="Configure optional plan cards and feature lists.">
                            <div className="space-y-4">
                                {form.pricing_plans.map((plan, pIdx) => (
                                    <div key={pIdx} className="rounded-[2rem] border border-gray-100/80 bg-gray-50/20 p-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-black text-gray-900 tracking-tight">Plan #{pIdx + 1}</h3>
                                            {form.pricing_plans.length > 1 && (
                                                <button type="button" onClick={() => removeItem('pricing_plans', pIdx)} className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                                                    <i className="fas fa-times text-xs"></i>
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                            <input value={plan.name} onChange={(e) => updateRepeater('pricing_plans', pIdx, 'name', e.target.value)} className={inputClass} placeholder="Plan name" />
                                            <input value={plan.price} onChange={(e) => updateRepeater('pricing_plans', pIdx, 'price', e.target.value)} className={inputClass} placeholder="Price text (Example: 999 + taxes)" />
                                        </div>
                                        <div className="space-y-2">
                                            {plan.features.map((feature, fIdx) => (
                                                <div key={fIdx} className="flex gap-2">
                                                    <input value={feature} onChange={(e) => updateRepeater('pricing_plans', pIdx, 'features', e.target.value, fIdx)} className={inputClass} placeholder="Feature item" />
                                                    {plan.features.length > 1 && (
                                                        <button type="button" onClick={() => removeSubItem('pricing_plans', pIdx, 'features', fIdx)} className="px-3 rounded-xl border-0 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                                                            <i className="fas fa-times"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            <button type="button" onClick={() => addSubItem('pricing_plans', pIdx, 'features', '')} className="text-[10px] font-black text-blue-700 uppercase tracking-widest hover:text-blue-800">
                                                + Add feature
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addItem('pricing_plans', { name: '', price: '', features: [''] })} className="text-[11px] font-black text-blue-700 uppercase tracking-widest hover:text-blue-800">
                                    + Add pricing plan
                                </button>
                            </div>
                        </SectionCard>

                        <SectionCard title="FAQs" subtitle="Frequently asked questions for the service detail page.">
                            <div className="space-y-4">
                                {form.faqs.map((faq, idx) => (
                                    <div key={idx} className="rounded-[2rem] border border-gray-100/80 bg-gray-50/20 p-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-black text-gray-900 tracking-tight">FAQ #{idx + 1}</h3>
                                            {form.faqs.length > 1 && (
                                                <button type="button" onClick={() => removeItem('faqs', idx)} className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                                                    <i className="fas fa-times text-xs"></i>
                                                </button>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <input value={faq.question} onChange={(e) => updateRepeater('faqs', idx, 'question', e.target.value)} className={inputClass} placeholder="Question" />
                                            <textarea value={faq.answer} onChange={(e) => updateRepeater('faqs', idx, 'answer', e.target.value)} className={`${inputClass} min-h-[90px] resize-y`} placeholder="Answer" />
                                        </div>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addItem('faqs', { question: '', answer: '' })} className="text-[11px] font-black text-blue-700 uppercase tracking-widest hover:text-blue-800">
                                    + Add FAQ
                                </button>
                            </div>
                        </SectionCard>
                    </div>

                    <div className="space-y-8">
                        <SectionCard title="Required Documents" subtitle="Documents users must provide for this service.">
                            <div className="space-y-3">
                                {form.required_documents_list.map((doc, idx) => (
                                    <div key={idx} className="rounded-[2rem] border border-gray-100/80 bg-gray-50/20 p-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-black text-gray-900 tracking-tight">Required #{idx + 1}</h3>
                                            {form.required_documents_list.length > 1 && (
                                                <button type="button" onClick={() => removeItem('required_documents_list', idx)} className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                                                    <i className="fas fa-times text-xs"></i>
                                                </button>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <input value={doc.name} onChange={(e) => updateRepeater('required_documents_list', idx, 'name', e.target.value)} className={inputClass} placeholder="Document name" />
                                            <input value={doc.description || ''} onChange={(e) => updateRepeater('required_documents_list', idx, 'description', e.target.value)} className={inputClass} placeholder="Description / guidance" />
                                            <label className="inline-flex items-center gap-2 text-[10px] font-black text-gray-600 uppercase tracking-widest">
                                                <input type="checkbox" checked={!!doc.is_required} onChange={(e) => updateRepeater('required_documents_list', idx, 'is_required', e.target.checked)} />
                                                Mark as mandatory
                                            </label>
                                        </div>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addItem('required_documents_list', { name: '', description: '', is_required: true })} className="text-[11px] font-black text-blue-700 uppercase tracking-widest hover:text-blue-800">
                                    + Add required document
                                </button>
                            </div>
                        </SectionCard>

                        <SectionCard title="Extra Documents" subtitle="Optional documents that can also be requested.">
                            <div className="space-y-3">
                                {form.extra_documents.map((doc, idx) => (
                                    <div key={idx} className="rounded-[2rem] border border-gray-100/80 bg-gray-50/20 p-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="text-sm font-black text-gray-900 tracking-tight">Optional #{idx + 1}</h3>
                                            {form.extra_documents.length > 1 && (
                                                <button type="button" onClick={() => removeItem('extra_documents', idx)} className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                                                    <i className="fas fa-times text-xs"></i>
                                                </button>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <input value={doc.name} onChange={(e) => updateRepeater('extra_documents', idx, 'name', e.target.value)} className={inputClass} placeholder="Document name" />
                                            <input value={doc.description || ''} onChange={(e) => updateRepeater('extra_documents', idx, 'description', e.target.value)} className={inputClass} placeholder="Description / usage" />
                                        </div>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addItem('extra_documents', { name: '', description: '' })} className="text-[11px] font-black text-blue-700 uppercase tracking-widest hover:text-blue-800">
                                    + Add extra document
                                </button>
                            </div>
                        </SectionCard>

                        <SectionCard title="Internal Settings" subtitle="Admin-only notes and optional external link.">
                            <div className="space-y-4">
                                <div>
                                    <label className={labelClass}>Admin Notes</label>
                                    <textarea value={form.admin_notes || ''} onChange={(e) => updateField('admin_notes', e.target.value)} className={`${inputClass} min-h-[110px] resize-y`} placeholder="Internal comments for operations and support." />
                                </div>
                                <div>
                                    <label className={labelClass}>Redirect URL</label>
                                    <input value={form.link || ''} onChange={(e) => updateField('link', e.target.value)} className={inputClass} placeholder="https://example.com/resource" />
                                </div>
                            </div>
                        </SectionCard>

                        <div className="sticky bottom-8 bg-white/70 backdrop-blur-2xl rounded-[2.5rem] border border-white shadow-[0_20px_50px_rgba(30,58,138,0.15)] p-6 space-y-4 transition-all hover:bg-white/90">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full bg-blue-900 text-white py-4.5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed shadow-xl shadow-blue-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                            >
                                <i className={`fas ${saving ? 'fa-spinner animate-spin' : isEditMode ? 'fa-save' : 'fa-plus-circle'}`}></i>
                                {saving ? 'Persisting...' : isEditMode ? 'Update Service Node' : 'Initialize Service'}
                            </button>
                            <Link to="/admin/services" className="block w-full text-center py-3.5 rounded-2xl bg-gray-50/50 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all">
                                Abort Operation
                            </Link>
                        </div>
                    </div>
                </form>
            </div>

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                        .ql-container.ql-snow { border: 0 !important; font-size: 14px; }
                        .ql-toolbar.ql-snow { border: 0 !important; border-bottom: 1px solid #e5e7eb !important; background: #f9fafb !important; }
                        .ql-editor { min-height: 220px; }
                    `
                }}
            />
        </AdminLayout>
    );
};

export default ServiceForm;
