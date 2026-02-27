import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = '/api/accountant';

const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

// ── Thunks ────────────────────────────────────────────────────────────────────

export const fetchAssignedUsers = createAsyncThunk('accountant/fetchAssignedUsers', async (_, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${API}/users`, getAuthHeaders());
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch users');
    }
});

export const fetchServiceRequests = createAsyncThunk('accountant/fetchServiceRequests', async (params = {}, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${API}/service-requests`, { ...getAuthHeaders(), params });
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch service requests');
    }
});

export const fetchServiceRequest = createAsyncThunk('accountant/fetchServiceRequest', async (id, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${API}/service-requests/${id}`, getAuthHeaders());
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch service request');
    }
});

export const createServiceRequest = createAsyncThunk('accountant/createServiceRequest', async (payload, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${API}/service-requests`, payload, getAuthHeaders());
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.errors || err.response?.data?.message || 'Failed to create request');
    }
});

export const updateRequestStatus = createAsyncThunk('accountant/updateRequestStatus', async ({ id, status }, { rejectWithValue }) => {
    try {
        const { data } = await axios.patch(`${API}/service-requests/${id}/status`, { status }, getAuthHeaders());
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to update status');
    }
});

export const cancelRequest = createAsyncThunk('accountant/cancelRequest', async (id, { rejectWithValue }) => {
    try {
        await axios.delete(`${API}/service-requests/${id}`, getAuthHeaders());
        return id;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to cancel request');
    }
});

export const uploadDocuments = createAsyncThunk('accountant/uploadDocuments', async ({ id, formData }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${API}/service-requests/${id}/documents`, formData, {
            ...getAuthHeaders(),
            headers: { ...getAuthHeaders().headers, 'Content-Type': 'multipart/form-data' },
        });
        return { id, documents: data.data };
    } catch (err) {
        return rejectWithValue(err.response?.data?.errors || err.response?.data?.message || 'Upload failed');
    }
});

export const deleteDocument = createAsyncThunk('accountant/deleteDocument', async ({ requestId, docId }, { rejectWithValue }) => {
    try {
        await axios.delete(`${API}/documents/${docId}`, getAuthHeaders());
        return { requestId, docId };
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to delete document');
    }
});

export const submitToCa = createAsyncThunk('accountant/submitToCa', async ({ id, notes }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${API}/service-requests/${id}/submit-to-ca`, { notes }, getAuthHeaders());
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to submit to CA');
    }
});

export const handleRevision = createAsyncThunk('accountant/handleRevision', async ({ id, notes }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${API}/service-requests/${id}/handle-revision`, { notes }, getAuthHeaders());
        return data.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to handle revision');
    }
});

// ── Slice ─────────────────────────────────────────────────────────────────────

const accountantSlice = createSlice({
    name: 'accountant',
    initialState: {
        assignedUsers: [],
        serviceRequests: { data: [], meta: null },
        currentRequest: null,
        loading: false,
        actionLoading: false,
        error: null,
        actionError: null,
    },
    reducers: {
        clearError: (state) => { state.error = null; state.actionError = null; },
        clearCurrentRequest: (state) => { state.currentRequest = null; },
    },
    extraReducers: (builder) => {
        const pending = (state) => { state.loading = true; state.error = null; };
        const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

        builder
            // Assigned users
            .addCase(fetchAssignedUsers.pending, pending)
            .addCase(fetchAssignedUsers.rejected, rejected)
            .addCase(fetchAssignedUsers.fulfilled, (state, { payload }) => {
                state.loading = false;
                state.assignedUsers = payload;
            })
            // Service requests list
            .addCase(fetchServiceRequests.pending, pending)
            .addCase(fetchServiceRequests.rejected, rejected)
            .addCase(fetchServiceRequests.fulfilled, (state, { payload }) => {
                state.loading = false;
                state.serviceRequests = payload;
            })
            // Single request
            .addCase(fetchServiceRequest.pending, pending)
            .addCase(fetchServiceRequest.rejected, rejected)
            .addCase(fetchServiceRequest.fulfilled, (state, { payload }) => {
                state.loading = false;
                state.currentRequest = payload;
            })
            // Create
            .addCase(createServiceRequest.pending, (state) => { state.actionLoading = true; state.actionError = null; })
            .addCase(createServiceRequest.rejected, (state, { payload }) => { state.actionLoading = false; state.actionError = payload; })
            .addCase(createServiceRequest.fulfilled, (state, { payload }) => {
                state.actionLoading = false;
                state.serviceRequests.data = [payload, ...(state.serviceRequests.data || [])];
            })
            // Update status / cancel / submitToCa / handleRevision — all update currentRequest
            .addCase(updateRequestStatus.fulfilled, (state, { payload }) => { state.currentRequest = payload; })
            .addCase(cancelRequest.fulfilled, (state, { payload: id }) => {
                state.serviceRequests.data = state.serviceRequests.data.filter(r => r.id !== id);
                if (state.currentRequest?.id === id) state.currentRequest.status = 'cancelled';
            })
            .addCase(submitToCa.fulfilled, (state, { payload }) => { state.currentRequest = payload; })
            .addCase(handleRevision.fulfilled, (state, { payload }) => { state.currentRequest = payload; })
            // Upload docs
            .addCase(uploadDocuments.fulfilled, (state, { payload }) => {
                if (state.currentRequest?.id === payload.id) {
                    state.currentRequest.documents = [...(state.currentRequest.documents || []), ...payload.documents];
                }
            })
            // Delete doc
            .addCase(deleteDocument.fulfilled, (state, { payload: { docId } }) => {
                if (state.currentRequest) {
                    state.currentRequest.documents = state.currentRequest.documents?.filter(d => d.id !== docId);
                }
            });
    },
});

export const { clearError, clearCurrentRequest } = accountantSlice.actions;
export default accountantSlice.reducer;
