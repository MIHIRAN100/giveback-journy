import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileLoader from './ProfileLoader';

const AdminRoute = ({ children }) => {
    const { user, isAdmin, loading } = useAuth();

    if (loading) {
        return <ProfileLoader fullScreen showBrand isLoaded={false} label="Verifying admin access" />;
    }

    if (!user || !isAdmin) {
        // Redirect to home if not an admin
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
