import React, { useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const AdminLayout = () => {
    const { profile } = useAuth();
    const [unseenCount, setUnseenCount] = useState(0);

    const fetchUnseenCount = async () => {
        try {
            const { data } = await supabase
                .from('bookings')
                .select('id, created_at, booking_status');
            if (!data) return;

            const seenIds = JSON.parse(localStorage.getItem('admin_seen_booking_ids') || '[]');
            const unseen = data.filter(b => !seenIds.includes(b.id));
            setUnseenCount(unseen.length);
        } catch (err) {
            console.error('Error in AdminLayout count:', err);
        }
    };

    useEffect(() => {
        fetchUnseenCount();

        const channel = supabase
            .channel('admin-layout-bookings-sync')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
                fetchUnseenCount();
            })
            .subscribe();

        const handleSeenEvent = () => fetchUnseenCount();
        window.addEventListener('admin_bookings_seen', handleSeenEvent);

        return () => {
            supabase.removeChannel(channel);
            window.removeEventListener('admin_bookings_seen', handleSeenEvent);
        };
    }, []);

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: 'bi-grid-1x2', exact: true },
        { path: '/admin/bookings', label: 'Bookings', icon: 'bi-box-seam', badge: unseenCount },
        { path: '/admin/tours', label: 'Products', icon: 'bi-tag' },
        { path: '/admin/customers', label: 'Customers', icon: 'bi-people' },
        { path: '/admin/payments', label: 'Finances', icon: 'bi-cash-coin' },
        { path: '/admin/arrivals', label: 'Arrivals', icon: 'bi-airplane-engines' },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', paddingTop: '90px', background: '#f4f7fb', fontFamily: '"Inter", system-ui, sans-serif' }}>
            {/* Light Sidebar */}
            <div style={{ width: '260px', background: '#ffffff', padding: '30px 20px', display: 'flex', flexDirection: 'column', borderRight: '1px solid #eaeaea', position: 'sticky', top: '90px', height: 'calc(100vh - 90px)', zIndex: 100 }}>
                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {navItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.exact}
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '12px 16px',
                                borderRadius: '12px',
                                textDecoration: 'none',
                                color: isActive ? '#2563eb' : '#64748b',
                                background: isActive ? '#eff6ff' : 'transparent',
                                fontWeight: isActive ? '700' : '600',
                                fontSize: '0.9rem',
                                transition: 'all 0.2s ease',
                                position: 'relative'
                            })}
                        >
                            {({ isActive }) => (
                                <>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        {isActive && <div style={{ position: 'absolute', left: 0, top: '20%', bottom: '20%', width: '4px', background: '#2563eb', borderRadius: '0 4px 4px 0' }}></div>}
                                        <i className={`bi ${item.icon}`} style={{ fontSize: '1.2rem' }}></i>
                                        {item.label}
                                    </div>
                                    {item.badge > 0 && (
                                        <span style={{
                                            background: '#10b981',
                                            color: '#ffffff',
                                            fontSize: '0.7rem',
                                            fontWeight: '800',
                                            padding: '2px 8px',
                                            borderRadius: '20px',
                                            boxShadow: '0 2px 6px rgba(16, 185, 129, 0.35)'
                                        }}>
                                            {item.badge}
                                        </span>
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                    
                    </nav>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, padding: '40px', minWidth: 0 }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;

