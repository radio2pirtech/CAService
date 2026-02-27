import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunk to fetch services from the API
export const fetchServices = createAsyncThunk(
    'services/fetchServices',
    async () => {
        const response = await axios.get('/api/services');
        return response.data.data;
    }
);

// Async thunk to fetch service details with documents
export const fetchServiceDetails = createAsyncThunk(
    'services/fetchServiceDetails',
    async (slug, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/api/service/${slug}`);
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) {
                return rejectWithValue('Service not found. The requested service does not exist.');
            }
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch service details');
        }
    }
);

// Async thunk to add service to cart
export const addToCart = createAsyncThunk(
    'services/addToCart',
    async (serviceId, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('/api/service/cart/add', 
                { service_id: serviceId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            if (error.response?.status === 422 && error.response?.data?.message === 'Service already in cart') {
                return { success: true, message: 'Service already in cart', data: null };
            }
            return rejectWithValue(error.response?.data?.message || 'Failed to add to cart');
        }
    }
);

// Async thunk to fetch cart items
export const fetchCart = createAsyncThunk(
    'services/fetchCart',
    async (_, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/service/cart', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch cart');
        }
    }
);

// Async thunk to remove from cart
export const removeFromCart = createAsyncThunk(
    'services/removeFromCart',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/service/cart/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to remove from cart');
        }
    }
);

// Async thunk to apply for service
export const applyForService = createAsyncThunk(
    'services/applyForService',
    async (formData, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                return rejectWithValue('Session expired. Please login again.');
            }
            const response = await axios.post('/api/service/apply', formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            if (error.response?.status === 401) {
                return rejectWithValue('Unauthorized. Please login again.');
            }
            return rejectWithValue(error.response?.data?.message || 'Failed to submit application');
        }
    }
);

export const createRazorpayOrder = createAsyncThunk(
    'services/createRazorpayOrder',
    async (cartItemIds, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('/api/payments/razorpay/order',
                { cart_item_ids: cartItemIds },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create Razorpay order');
        }
    }
);

export const verifyRazorpayPayment = createAsyncThunk(
    'services/verifyRazorpayPayment',
    async (payload, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('/api/payments/razorpay/verify',
                payload,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to verify Razorpay payment');
        }
    }
);

export const createRazorpaySingleOrder = createAsyncThunk(
    'services/createRazorpaySingleOrder',
    async (userServiceId, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('/api/payments/razorpay/order-single',
                { user_service_id: userServiceId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create Razorpay order');
        }
    }
);

export const fetchMyOrders = createAsyncThunk(
    'services/fetchMyOrders',
    async (_, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/payments/my-orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data?.data ?? response.data ?? [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
        }
    }
);

// Async thunk to fetch my services
export const fetchMyServices = createAsyncThunk(
    'services/fetchMyServices',
    async (_, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/service/my-services', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data?.data ?? response.data ?? [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch my services');
        }
    }
);

// Async thunk to add service to my services immediately
export const addToMyServices = createAsyncThunk(
    'services/addToMyServices',
    async (serviceId, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('/api/service/my-services/add', 
                { service_id: serviceId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to add service');
        }
    }
);

// Async thunk to delete service from my services
export const deleteMyService = createAsyncThunk(
    'services/deleteMyService',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/service/my-services/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete service');
        }
    }
);

const serviceSlice = createSlice({
    name: 'services',
    initialState: {
        data: [],
        serviceDetails: null,
        cart: [],
        myServices: [],
        myOrders: [],
        loading: false,
        ordersLoading: false,
        cartLoading: false,
        applyLoading: false,
        error: null,
        ordersError: null,
        cartError: null,
        applyError: null,
        applySuccess: false,
        paymentLoading: false,
        paymentError: null,
        paymentSuccess: false,
    },
    reducers: {
        clearServiceDetails: (state) => {
            state.serviceDetails = null;
        },
        clearApplyStatus: (state) => {
            state.applySuccess = false;
            state.applyError = null;
        },
        clearPaymentStatus: (state) => {
            state.paymentSuccess = false;
            state.paymentError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Services
            .addCase(fetchServices.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchServices.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchServices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            // Fetch Service Details
            .addCase(fetchServiceDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchServiceDetails.fulfilled, (state, action) => {
                state.loading = false;
                const payload = action.payload;
                state.serviceDetails = payload?.data ?? payload;
            })
            .addCase(fetchServiceDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            // Add to Cart
            .addCase(addToCart.pending, (state) => {
                state.cartLoading = true;
                state.cartError = null;
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                state.cartLoading = false;
                if (action.payload?.cart_item) {
                    state.cart.push(action.payload.cart_item);
                }
            })
            .addCase(addToCart.rejected, (state, action) => {
                state.cartLoading = false;
                state.cartError = action.payload;
            })
            // Fetch Cart
            .addCase(fetchCart.pending, (state) => {
                state.cartLoading = true;
                state.cartError = null;
            })
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.cartLoading = false;
                state.cart = action.payload;
            })
            .addCase(fetchCart.rejected, (state, action) => {
                state.cartLoading = false;
                state.cartError = action.payload;
            })
            // Remove from Cart
            .addCase(removeFromCart.pending, (state) => {
                state.cartLoading = true;
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                state.cartLoading = false;
                state.cart = state.cart.filter(item => item.id !== action.payload);
            })
            .addCase(removeFromCart.rejected, (state, action) => {
                state.cartLoading = false;
                state.cartError = action.payload;
            })
            // Apply for Service
            .addCase(applyForService.pending, (state) => {
                state.applyLoading = true;
                state.applyError = null;
                state.applySuccess = false;
            })
            .addCase(applyForService.fulfilled, (state) => {
                state.applyLoading = false;
                state.applySuccess = true;
            })
            .addCase(applyForService.rejected, (state, action) => {
                state.applyLoading = false;
                state.applyError = action.payload;
                state.applySuccess = false;
            })
            // Fetch My Services
            .addCase(fetchMyServices.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMyServices.fulfilled, (state, action) => {
                state.loading = false;
                const payload = action.payload;
                state.myServices = Array.isArray(payload) ? payload : (payload?.data ?? []);
            })
            .addCase(fetchMyServices.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch My Orders
            .addCase(fetchMyOrders.pending, (state) => {
                state.ordersLoading = true;
                state.ordersError = null;
            })
            .addCase(fetchMyOrders.fulfilled, (state, action) => {
                state.ordersLoading = false;
                const payload = action.payload;
                state.myOrders = Array.isArray(payload) ? payload : (payload?.data ?? []);
            })
            .addCase(fetchMyOrders.rejected, (state, action) => {
                state.ordersLoading = false;
                state.ordersError = action.payload;
            })
            // Add to My Services
            .addCase(addToMyServices.pending, (state) => {
                state.applyLoading = true;
                state.applyError = null;
            })
            .addCase(addToMyServices.fulfilled, (state, action) => {
                state.applyLoading = false;
                const newService = action.payload?.data?.service ?? action.payload?.service ?? action.payload;
                if (newService) state.myServices.unshift(newService);
            })
            .addCase(addToMyServices.rejected, (state, action) => {
                state.applyLoading = false;
                state.applyError = action.payload;
            })
            // Delete My Service
            .addCase(deleteMyService.pending, (state) => {
                state.applyLoading = true;
                state.applyError = null;
            })
            .addCase(deleteMyService.fulfilled, (state, action) => {
                state.applyLoading = false;
                state.myServices = state.myServices.filter(service => service.id !== action.payload);
            })
            .addCase(deleteMyService.rejected, (state, action) => {
                state.applyLoading = false;
                state.applyError = action.payload;
            })
            // Create Razorpay Order
            .addCase(createRazorpayOrder.pending, (state) => {
                state.paymentLoading = true;
                state.paymentError = null;
            })
            .addCase(createRazorpayOrder.fulfilled, (state) => {
                state.paymentLoading = false;
            })
            .addCase(createRazorpayOrder.rejected, (state, action) => {
                state.paymentLoading = false;
                state.paymentError = action.payload;
            })
            // Verify Razorpay Payment
            .addCase(verifyRazorpayPayment.pending, (state) => {
                state.paymentLoading = true;
                state.paymentError = null;
                state.paymentSuccess = false;
            })
            .addCase(verifyRazorpayPayment.fulfilled, (state) => {
                state.paymentLoading = false;
                state.paymentSuccess = true;
            })
            .addCase(verifyRazorpayPayment.rejected, (state, action) => {
                state.paymentLoading = false;
                state.paymentError = action.payload;
                state.paymentSuccess = false;
            })
            // Create Razorpay Single Order
            .addCase(createRazorpaySingleOrder.pending, (state) => {
                state.paymentLoading = true;
                state.paymentError = null;
            })
            .addCase(createRazorpaySingleOrder.fulfilled, (state) => {
                state.paymentLoading = false;
            })
            .addCase(createRazorpaySingleOrder.rejected, (state, action) => {
                state.paymentLoading = false;
                state.paymentError = action.payload;
            });
    },
});

export const { clearServiceDetails, clearApplyStatus, clearPaymentStatus } = serviceSlice.actions;
export default serviceSlice.reducer;
