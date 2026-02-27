import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
    fetchServiceRequest,
    uploadDocuments,
    deleteDocument,
    submitToCa,
    handleRevision,
    cancelRequest,
} from '../../redux/accountantSlice';
import AccountantLayout from '../../components/AccountantLayout';

const STATUS_LABELS = {
    pending: 'Awaiting Auth',
    document_collection: 'Intel Gathering',
    submitted_to_ca: 'Uplink Pending',
    under_review: 'Core Analysis',
    revision_requested: 'Parity Breach',
    completed: 'Finalized',
    cancelled: 'Terminated',
};

const STATUS_COLORS = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    document_collection: 'bg-blue-50 text-blue-600 border-blue-100',
    submitted_to_ca: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    under_review: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    revision_requested: 'bg-rose-50 text-rose-600 border-rose-100',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
};

// Status steps for the progress bar
const STEPS = ['pending', 'document_collection', 'submitted_to_ca', 'under_review', 'completed'];

const RequestDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const fileRef = useRef();

    const { currentRequest: req, loading } = useSelector((s) => s.accountant);

    const [uploadFiles, setUploadFiles] = useState([{ type: '', file: null, notes: '' }]);
    const [uploading, setUploading] = useState(false);
    const [uploadErr, setUploadErr] = useState(null);

    const [submitNotes, setSubmitNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitErr, setSubmitErr] = useState(null);

    const [revisionNotes, setRevisionNotes] = useState('');
    const [revising, setRevising] = useState(false);
    const [revisionErr, setRevisionErr] = useState(null);

    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        dispatch(fetchServiceRequest(id));
    }, [dispatch, id]);

    const stepIndex = STEPS.indexOf(req?.status);

    // ── Upload Docs ───────────────────────────────────────────────────────────
    const addFileRow = () => setUploadFiles((f) => [...f, { type: '', file: null, notes: '' }]);
    const removeFileRow = (i) => setUploadFiles((f) => f.filter((_, idx) => idx !== i));
    const updateRow = (i, key, val) => setUploadFiles((f) => f.map((r, idx) => idx === i ? { ...r, [key]: val } : r));

    const handleUpload = async (e) => {
        e.preventDefault();
        setUploadErr(null);
        setUploading(true);

        const formData = new FormData();
        uploadFiles.forEach((row, i) => {
            if (row.file) formData.append(`documents[${i}][file]`, row.file);
            formData.append(`documents[${i}][type]`, row.type);
            formData.append(`documents[${i}][notes]`, row.notes);
        });

        const result = await dispatch(uploadDocuments({ id: parseInt(id), formData }));
        if (!result.error) {
            setUploadFiles([{ type: '', file: null, notes: '' }]);
            dispatch(fetchServiceRequest(id));
        } else {
            setUploadErr(result.payload || 'Uplink failed: Protocol error');
        }
        setUploading(false);
    };

    // ── Submit to CA ──────────────────────────────────────────────────────────
    const handleSubmitToCa = async () => {
        setSubmitErr(null);
        setSubmitting(true);
        const result = await dispatch(submitToCa({ id: parseInt(id), notes: submitNotes }));
        if (result.error) setSubmitErr(result.payload);
        setSubmitting(false);
    };

    // ── Handle Revision ───────────────────────────────────────────────────────
    const handleRevisionSubmit = async () => {
        setRevisionErr(null);
        setRevising(true);
        const result = await dispatch(handleRevision({ id: parseInt(id), notes: revisionNotes }));
        if (result.error) setRevisionErr(result.payload);
        setRevising(false);
    };

    // ── Cancel ────────────────────────────────────────────────────────────────
    const handleCancel = async () => {
        if (!window.confirm('Authorize permanent termination of this pipeline?')) return;
        setCancelling(true);
        await dispatch(cancelRequest(parseInt(id)));
        navigate('/accountant/service-requests');
    };

    if (loading || !req) {
        return (
            <AccountantLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="w-10 h-10 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </AccountantLayout>
        );
    }

    const canUpload = ['pending', 'document_collection', 'revision_requested'].includes(req.status);
    const canSubmit = req.status === 'document_collection' && (req.document_count ?? 0) > 0;
    const canRevise = req.status === 'revision_requested';
    const canCancel = ['pending', 'document_collection'].includes(req.status);

    return (
        <AccountantLayout>
            <div className="max-w-5xl mx-auto space-y-10 animate-fadeIn">

                {/* Status Snapshot Card */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] p-10">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                        <div className="flex items-center gap-8">
                            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center shrink-0 shadow-sm">
                                <i className="fas fa-layer-group text-3xl"></i>
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none mb-2">{req.service?.name}</h1>
                                <p className="text-[11px] text-emerald-600 font-bold uppercase tracking-widest">{req.service?.category?.name || 'Undefined Sector'}</p>

                                <div className="mt-6 flex items-center gap-4 group">
                                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-emerald-900 group-hover:text-white transition-all shadow-sm">
                                        <i className="fas fa-user-circle"></i>
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-gray-900 tracking-tight">{req.user?.name}</p>
                                        <p className="text-[10px] text-gray-400 font-bold lowercase tracking-tight">{req.user?.email}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col xl:items-end gap-3 shrink-0">
                            <span className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border ${STATUS_COLORS[req.status] || 'bg-gray-100 text-gray-500'}`}>
                                {STATUS_LABELS[req.status] || req.status}
                            </span>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Initialization Epoch</p>
                                <p className="text-xs font-bold text-gray-700 mt-1">{new Date(req.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                            </div>
                        </div>
                    </div>

                    {/* Matrix Pipeline Progress */}
                    {!['cancelled'].includes(req.status) && (
                        <div className="mt-12 bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100/50">
                            <div className="flex items-center justify-between relative">
                                {/* Connector Line */}
                                <div className="absolute top-5 left-10 right-10 h-[2px] bg-gray-200 -z-10 overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-600 transition-all duration-1000 ease-in-out"
                                        style={{ width: `${(stepIndex / (STEPS.length - 1)) * 100}%` }}
                                    ></div>
                                </div>

                                {STEPS.map((step, i) => (
                                    <div key={step} className="flex flex-col items-center gap-4 relative">
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black transition-all duration-500 border-2 ${i <= stepIndex
                                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20 scale-110'
                                                : 'bg-white border-gray-200 text-gray-300'
                                            }`}>
                                            {i < stepIndex ? <i className="fas fa-check"></i> : (i + 1).toString().padStart(2, '0')}
                                        </div>
                                        <div className="text-center">
                                            <p className={`text-[9px] font-black uppercase tracking-widest leading-none ${i <= stepIndex ? 'text-emerald-900' : 'text-gray-400'}`}>
                                                {STATUS_LABELS[step]}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    {/* Primary Operations (Docs & Input) */}
                    <div className="xl:col-span-2 space-y-10">

                        {/* Parity Breach / Revision Interface */}
                        {canRevise && (
                            <div className="bg-rose-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-rose-900/20 animate-pulse">
                                <div className="absolute top-0 right-0 w-40 h-40 -mr-20 -mt-20 bg-white/5 rounded-full blur-3xl"></div>
                                <div className="relative z-10">
                                    <div className="flex items-start gap-6">
                                        <div className="w-16 h-16 bg-white/10 rounded-[1.5rem] flex items-center justify-center shrink-0">
                                            <i className="fas fa-exclamation-triangle text-rose-300 text-2xl"></i>
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-black tracking-tight mb-2">Protocol Revision Triggered</h3>
                                            <p className="text-sm text-rose-200 font-medium opacity-80 mb-8 leading-relaxed">
                                                Interrogative Feed: <span className="text-white italic">"{req.revision_notes}"</span>
                                            </p>

                                            <div className="bg-black/20 rounded-2xl p-6 border border-white/5">
                                                <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest mb-4">Response Payload</p>
                                                <textarea
                                                    rows={3}
                                                    maxLength={2000}
                                                    value={revisionNotes}
                                                    onChange={(e) => setRevisionNotes(e.target.value)}
                                                    placeholder="Input resolution delta or status update..."
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-4 focus:ring-white/10 resize-none text-white placeholder-white/30"
                                                />
                                                {revisionErr && <p className="text-rose-300 text-[10px] font-bold mt-3 uppercase tracking-tighter">⚠ System Error: {revisionErr}</p>}
                                                <button
                                                    onClick={handleRevisionSubmit}
                                                    disabled={revising || !revisionNotes.trim()}
                                                    className="mt-6 w-full py-4 bg-white text-rose-900 rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                                                >
                                                    {revising ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sync-alt"></i>}
                                                    Re-Synchronize Pipeline
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Document Intelligence Repository */}
                        <div className="bg-white rounded-[2.5rem] border border-gray-100/50 shadow-[var(--admin-card-shadow)] overflow-hidden">
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/10">
                                <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                                        <i className="fas fa-fingerprint text-sm"></i>
                                    </div>
                                    Intel Repository ({req.document_count ?? 0})
                                </h3>
                            </div>

                            <div className="divide-y divide-gray-50">
                                {(req.documents || []).length > 0 ? (
                                    (req.documents || []).map((doc) => (
                                        <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center justify-between px-8 py-6 hover:bg-gray-50/80 transition-all group gap-4">
                                            <div className="flex items-center gap-6">
                                                <div className="w-14 h-14 bg-white border border-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors shadow-sm">
                                                    <i className="fas fa-file-contract text-gray-300 text-lg group-hover:text-indigo-500 transition-colors"></i>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-gray-900 tracking-tight mb-0.5">{doc.file_name}</p>
                                                    <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                        <span>{doc.document_type}</span>
                                                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                                        <span>v{doc.version}</span>
                                                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                                        <span>{(doc.file_size / 1024).toFixed(1)} KB</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <a href={doc.file_url} target="_blank" rel="noreferrer"
                                                    className="flex items-center justify-center w-10 h-10 bg-white border border-gray-100 text-emerald-600 rounded-xl hover:bg-emerald-900 hover:text-white transition-all shadow-sm">
                                                    <i className="fas fa-eye text-[10px]"></i>
                                                </a>
                                                {canUpload && (
                                                    <button onClick={() => dispatch(deleteDocument({ requestId: id, docId: doc.id }))}
                                                        className="flex items-center justify-center w-10 h-10 bg-white border border-gray-100 text-rose-400 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm">
                                                        <i className="fas fa-trash-alt text-[10px]"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-20 text-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-200">
                                            <i className="fas fa-folder-open text-2xl"></i>
                                        </div>
                                        <p className="text-sm text-gray-400 font-black italic uppercase tracking-widest">Repository contains zero intelligence artifacts.</p>
                                    </div>
                                )}
                            </div>

                            {/* Uplink/Upload Form */}
                            {canUpload && (
                                <div className="p-8 bg-gray-50/50 border-t border-gray-100">
                                    <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <i className="fas fa-cloud-upload-alt text-emerald-600"></i> Initialize Asset Uplink
                                    </h4>
                                    <form onSubmit={handleUpload} className="space-y-4">
                                        {uploadFiles.map((row, i) => (
                                            <div key={i} className="flex flex-col xl:flex-row items-center gap-4 p-5 bg-white rounded-[1.5rem] border border-gray-100 shadow-sm transition-all hover:border-emerald-200">
                                                <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    <input
                                                        type="text"
                                                        placeholder="Asset Identity (e.g. Identity Matrix)"
                                                        value={row.type}
                                                        required
                                                        onChange={(e) => updateRow(i, 'type', e.target.value)}
                                                        className="px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 outline-none text-[11px] font-black uppercase tracking-widest"
                                                    />
                                                    <div className="relative group">
                                                        <input
                                                            type="file"
                                                            required
                                                            accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx,.csv"
                                                            onChange={(e) => updateRow(i, 'file', e.target.files[0])}
                                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                        />
                                                        <div className="flex items-center gap-3 px-5 py-3.5 bg-gray-50 border border-dashed border-gray-200 rounded-2xl group-hover:border-emerald-500 transition-colors">
                                                            <i className="fas fa-file-upload text-gray-400 text-xs"></i>
                                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-tight truncate max-w-[120px]">
                                                                {row.file ? row.file.name : 'Select Payload'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <input
                                                        type="text"
                                                        placeholder="Operational Notes..."
                                                        value={row.notes}
                                                        onChange={(e) => updateRow(i, 'notes', e.target.value)}
                                                        className="px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 outline-none text-[11px] font-black uppercase tracking-widest"
                                                    />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {uploadFiles.length > 1 && (
                                                        <button type="button" onClick={() => removeFileRow(i)} className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-sm">
                                                            <i className="fas fa-times text-xs"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        {uploadErr && <p className="text-rose-600 text-[10px] font-black uppercase tracking-tight px-4 animate-bounce">⚠ Protocol Warning: {typeof uploadErr === 'string' ? uploadErr : JSON.stringify(uploadErr)}</p>}

                                        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6">
                                            <button type="button" onClick={addFileRow}
                                                className="text-emerald-700 text-[10px] font-black uppercase tracking-widest hover:text-emerald-900 transition-colors flex items-center gap-2 group">
                                                <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center group-hover:bg-emerald-100">
                                                    <i className="fas fa-plus-circle text-xs"></i>
                                                </div>
                                                Register Additional Node
                                            </button>
                                            <button type="submit" disabled={uploading}
                                                className="w-full sm:w-auto px-10 py-5 bg-emerald-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-[11px] shadow-lg shadow-emerald-900/10 hover:bg-emerald-800 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                                                {uploading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-satellite-dish"></i>}
                                                Initiate Uplink
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Secondary Intelligence / Command Panel */}
                    <div className="xl:col-span-1 space-y-10">

                        {/* Final Uplink to Core (CA) */}
                        {canSubmit && (
                            <div className="bg-emerald-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-emerald-900/20">
                                <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-white/10 rounded-full blur-2xl"></div>
                                <h3 className="text-xl font-black tracking-tight mb-8">Execute Core Uplink</h3>
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[10px] font-black text-emerald-400 uppercase tracking-widest ml-1 mb-2 block">Protocol Remarks</label>
                                        <textarea
                                            rows={3}
                                            value={submitNotes}
                                            onChange={(e) => setSubmitNotes(e.target.value)}
                                            placeholder="Input final intelligence summary for analysis..."
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-4 focus:ring-white/10 resize-none text-white placeholder-white/20"
                                        />
                                    </div>
                                    {submitErr && <p className="text-rose-300 text-[10px] font-bold uppercase tracking-tight">⚠ Verification Error: {submitErr}</p>}
                                    <button
                                        onClick={handleSubmitToCa}
                                        disabled={submitting}
                                        className="w-full py-5 bg-white text-emerald-900 rounded-[1.5rem] font-black uppercase tracking-widest text-[11px] shadow-xl hover:bg-emerald-50 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                                    >
                                        {submitting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-rocket"></i>}
                                        Transmit to Core
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Informational Intelligence Nodes */}
                        <div className="space-y-6">
                            {req.notes && (
                                <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-[var(--admin-card-shadow)] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-20 h-20 -mr-10 -mt-10 bg-gray-50 rounded-full transition-transform group-hover:scale-150 duration-700"></div>
                                    <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <i className="fas fa-sticky-note text-emerald-600"></i> Registry Notes
                                    </h4>
                                    <p className="text-sm font-medium text-gray-700 leading-relaxed italic border-l-4 border-emerald-900/10 pl-4">{req.notes}</p>
                                </div>
                            )}

                            {/* Termination Command */}
                            {canCancel && (
                                <div className="p-8 bg-rose-50/30 rounded-[2.5rem] border border-rose-50 border-dashed">
                                    <h4 className="text-[11px] font-black text-rose-400 uppercase tracking-widest mb-6 block text-center">Danger Sector</h4>
                                    <button
                                        onClick={handleCancel}
                                        disabled={cancelling}
                                        className="w-full px-6 py-4 bg-white border border-rose-100 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all flex items-center justify-center gap-3 active:scale-95 group"
                                    >
                                        {cancelling ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-trash-alt group-hover:animate-shake"></i>}
                                        Terminate Pipeline
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes shake {
                    0%, 100% { transform: rotate(0deg); }
                    25% { transform: rotate(5deg); }
                    75% { transform: rotate(-5deg); }
                }
                .group:hover .group-hover\\:animate-shake { animation: shake 0.3s ease-in-out infinite; }
            `}} />
        </AccountantLayout>
    );
};

export default RequestDetail;
