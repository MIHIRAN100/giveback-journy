import React, { useState, useEffect } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import './AdminDashboard.css';

const AdminLayout = () => {
    const { user, profile } = useAuth();
    const location = useLocation();
    const [unseenCount, setUnseenCount] = useState(0);

    useEffect(() => {
        let active = true;

        const fetchUnseenCount = async () => {
            try {
                const { data } = await supabase
                    .from('bookings')
                    .select('id, created_at, booking_status');
                if (!data || !active) return;

                const seenIds = JSON.parse(localStorage.getItem('admin_seen_booking_ids') || '[]');
                const unseen = data.filter(b => !seenIds.includes(b.id));
                setUnseenCount(unseen.length);
            } catch (err) {
                console.error('Error in AdminLayout count:', err);
            }
        };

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
            active = false;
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

    const isItemActive = (item) => {
        if (item.exact) {
            return location.pathname === item.path || location.pathname === `${item.path}/`;
        }
        return location.pathname.startsWith(item.path);
    };

    const currentSection = navItems.find(isItemActive)?.label || 'Dashboard';
    const displayName = profile?.full_name || user?.user_metadata?.full_name || 'Administrator';
    const initials = displayName.slice(0, 2).toUpperCase();
    const profilePhoto = profile?.profile_photo || user?.user_metadata?.avatar_url || user?.user_metadata?.picture || '';

    return (
        <div className="admin-shell admin-shell-dock">
            {/* Minimal Top Context Strip */}
            <header className="admin-topbar">
                <div className="admin-topbar-inner">
                    <div className="admin-topbar-brand">
                        <div className="admin-topbar-badge">
                            <i className="bi bi-shield-check" aria-hidden="true"></i>
                        </div>
                        <span className="admin-topbar-title">Giveback Admin</span>
                        <span className="admin-topbar-sep">/</span>
                        <span className="admin-topbar-section">{currentSection}</span>
                    </div>

                    <div className="admin-topbar-user">
                        <div className="admin-topbar-user-meta">
                            <span className="admin-topbar-user-name">{displayName}</span>
                            <span className="admin-topbar-user-role">Operations Console</span>
                        </div>
                        <Link to="/account" className="admin-topbar-avatar" title="View profile">
                            {profilePhoto ? (
                                <img src={profilePhoto} alt={displayName} />
                            ) : (
                                initials
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {/* Full-Width Main Content Area */}
            <main className="admin-main admin-main-dock">
                <div className="admin-main-inner">
                    <Outlet />
                </div>
            </main>

            {/* Floating macOS-Style Glass Bottom Dock */}
            <div className="admin-dock-wrapper">
                <nav className="admin-dock" aria-label="Admin workspace dock">
                    {navItems.map((item) => {
                        const active = isItemActive(item);
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.exact}
                                className={`admin-dock-item ${active ? 'active' : ''}`}
                                aria-label={item.label}
                            >
                                <span className="admin-dock-tooltip" role="tooltip">
                                    {item.label}
                                    {item.badge > 0 && (
                                        <span className="admin-dock-tooltip-badge">{item.badge}</span>
                                    )}
                                </span>

                                <motion.div
                                    className="admin-dock-tile"
                                    whileHover={{ y: -7, scale: 1.12 }}
                                    whileTap={{ scale: 0.94 }}
                                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                                >
                                    {active && (
                                        <motion.div
                                            layoutId="adminDockActivePill"
                                            className="admin-dock-active-bg"
                                            transition={{
                                                type: 'spring',
                                                stiffness: 420,
                                                damping: 32,
                                            }}
                                        />
                                    )}
                                    <i className={`bi ${item.icon}`} aria-hidden="true"></i>
                                    {item.badge > 0 && (
                                        <span className="admin-dock-badge">{item.badge}</span>
                                    )}
                                </motion.div>

                                <span className="admin-dock-label">{item.label}</span>
                                <span className={`admin-dock-dot ${active ? 'visible' : ''}`} aria-hidden="true" />
                            </NavLink>
                        );
                    })}

                    <div className="admin-dock-divider" aria-hidden="true" />

                    <Link
                        to="/account"
                        className="admin-dock-item admin-dock-profile"
                        aria-label="Account profile"
                    >
                        <span className="admin-dock-tooltip" role="tooltip">
                            {displayName}
                        </span>
                        <motion.div
                            className="admin-dock-tile admin-dock-avatar-tile"
                            whileHover={{ y: -7, scale: 1.12 }}
                            whileTap={{ scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                        >
                            {profilePhoto ? (
                                <img src={profilePhoto} alt={displayName} />
                            ) : (
                                <span>{initials}</span>
                            )}
                        </motion.div>
                        <span className="admin-dock-label">Profile</span>
                        <span className="admin-dock-dot" aria-hidden="true" />
                    </Link>
                </nav>
            </div>
        </div>
    );
};

export default AdminLayout;
