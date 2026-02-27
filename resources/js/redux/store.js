import { configureStore } from '@reduxjs/toolkit';
import serviceReducer from './serviceSlice';
import accountantReducer from './accountantSlice';

export const store = configureStore({
    reducer: {
        services: serviceReducer,
        accountant: accountantReducer,
    },
});
