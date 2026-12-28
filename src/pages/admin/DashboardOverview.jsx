import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import ProfileLoader from '../../components/ProfileLoader';

const StatCard = ({ title, value, icon, accent, bg, sublabel, badgeText, badgePositive = true }) => (
    <div className="dash-kpi-card">
        <div className="dash-kpi-top">
            <span className="dash-kpi-label">{title}</span>
            <div className="dash-kpi-icon" style={{ background: bg, color: accent }}>
                <i className={`bi ${icon}`} aria-hidden="true"></i>
            </div>
        </div>
        <div className="dash-kpi-value-row">
            <div className="dash-kpi-value">{value}</div>
            {badgeText && (
                <span
                    className="dash-kpi-pill"
                    style={{
                        background: badgePositive ? 'rgba(27, 163, 82, 0.12)' : 'rgba(225, 29, 72, 0.12)',
                        color: badgePositive ? '#15803d' : '#be123c',
                    }}
                >
                    <i className={`bi ${badgePositive ? 'bi-arrow-up-right' : 'bi-arrow-down-right'}`}></i>
                    {badgeText}
                </span>
            )}
        </div>
        <div className="dash-kpi-foot">{sublabel}</div>
    </div>
);

const DashboardOverview = () => {
    const { user, profile } = useAuth();
    const { formatPrice } = useCurrency();
    const [statusFilter, setStatusFilter] = useState('all');
    const [stats, setStats] = useState({
        totalRevenue: 0,
        activeBookings: 0,
        totalCustomers: 0,
        totalBookingsCount: 0,
        recentBookings: [],
        allBookings: [],
        pendingBookings: 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
        topTours: [],
        todaysArrivals: 0,
        totalVolunteers: 0,
        totalDiscounts: 0,
    });
    const [loading, setLoading] = useState(true);
    const [showLoader, setShowLoader] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const { data: bookingsData } = await supabase
                    .from('bookings')
                    .select('id, amount_due, discount_given, created_at, booking_date, customer_name, customer_email, payment_status, booking_status, legacy_product_name, legacy_product_type, products(name, product_type)')
                    .order('created_at', { ascending: false });

                let revenue = 0;
                let active = 0;
                let pending = 0;
                let confirmed = 0;
                let cancelled = 0;
                const uniqueCustomers = new Set();
                const tourCounts = {};
                let arrivalsToday = 0;
                let volCount = 0;
                let totalDiscounts = 0;
                const todayStr = new Date().toISOString().split('T')[0];

                if (bookingsData) {
                    bookingsData.forEach((b) => {
                        const isCancelled = b.booking_status === 'cancelled' || b.booking_status === 'canceled';
                        if (!isCancelled) {
                            revenue += Number(b.amount_due) || 0;
                        }
                        totalDiscounts += Number(b.discount_given) || 0;
                        if (b.booking_status === 'confirmed') {
                            active++;
                            confirmed++;
                        }
                        if (b.booking_status === 'pending') pending++;
                        if (isCancelled) cancelled++;
                        if (b.customer_email) uniqueCustomers.add(b.customer_email);
                        if (b.booking_date && b.booking_date.startsWith(todayStr)) {
                            arrivalsToday++;
                        }
                        if (b.legacy_product_type === 'volunteer' || b.products?.product_type === 'volunteer') {
                            volCount++;
                        }

                        const tourName = b.products?.name || b.legacy_product_name || 'Custom Booking';
                        tourCounts[tourName] = (tourCounts[tourName] || 0) + 1;
                    });
                }

                const sortedTours = Object.keys(tourCounts)
                    .map((name) => ({ name, count: tourCounts[name] }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5);

                setStats({
                    totalRevenue: revenue,
                    activeBookings: active,
                    totalCustomers: uniqueCustomers.size,
                    totalBookingsCount: bookingsData ? bookingsData.length : 0,
                    recentBookings: bookingsData ? bookingsData.slice(0, 25) : [],
                    allBookings: bookingsData || [],
                    pendingBookings: pending,
                    confirmedBookings: confirmed,
                    cancelledBookings: cancelled,
                    topTours: sortedTours,
                    todaysArrivals: arrivalsToday,
                    totalVolunteers: volCount,
                    totalDiscounts,
                });
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();

        const channel = supabase
            .channel('dashboard-bookings-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
                fetchDashboardData();
            })
            .subscribe();

        const interval = setInterval(() => {
            fetchDashboardData();
        }, 30000);

        return () => {
            supabase.removeChannel(channel);
            clearInterval(interval);
        };
    }, []);

    // Build monthly revenue chart data from real bookings
    const revenueSeries = useMemo(() => {
        const buckets = new Map();
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleDateString('en-US', { month: 'short' });
            buckets.set(key, { month: label, revenue: 0, bookings: 0 });
        }

        stats.allBookings.forEach((b) => {
            if (!b.created_at) return;
            const d = new Date(b.created_at);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!buckets.has(key)) return;
            const entry = buckets.get(key);
            entry.bookings += 1;
            if (b.booking_status !== 'cancelled' && b.booking_status !== 'canceled') {
                entry.revenue += Number(b.amount_due) || 0;
            }
        });

        return Array.from(buckets.values());
    }, [stats.allBookings]);

    const filteredRecentBookings = useMemo(() => {
        if (statusFilter === 'all') return stats.recentBookings;
        return stats.recentBookings.filter((b) => {
            const s = (b.booking_status || '').toLowerCase();
            if (statusFilter === 'cancelled') return s === 'cancelled' || s === 'canceled';
            return s === statusFilter;
        });
    }, [stats.recentBookings, statusFilter]);

    const handleExportCSV = () => {
        const rows = [
            ['Date', 'Customer', 'Email', 'Tour / Program', 'Amount', 'Payment Status', 'Booking Status'],
            ...stats.allBookings.map((b) => [
                b.created_at ? new Date(b.created_at).toLocaleDateString() : '',
                b.customer_name || 'Guest',
                b.customer_email || '',
                b.products?.name || b.legacy_product_name || 'Custom Booking',
                Number(b.amount_due) || 0,
                b.payment_status || '',
                b.booking_status || '',
            ]),
        ];
        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `giveback-bookings-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const totalForShare = Math.max(stats.confirmedBookings + stats.pendingBookings + stats.cancelledBookings, 1);
    const maxTourCount = stats.topTours[0]?.count || 1;
    const firstName = (profile?.full_name || user?.user_metadata?.full_name || 'Admin').split(' ')[0];

    const getPaymentBadgeStyle = (status) => {
        const s = (status || '').toLowerCase();
        if (s === 'paid') return { bg: 'rgba(27, 163, 82, 0.12)', color: '#15803d', dot: '#1ba352' };
        if (s === 'refunded' || s === 'failed') return { bg: 'rgba(225, 29, 72, 0.12)', color: '#be123c', dot: '#e11d48' };
        return { bg: 'rgba(245, 158, 11, 0.14)', color: '#b45309', dot: '#f59e0b' };
    };

    return (
        <div>
            {/* Header */}
            <div className="dash-header">
                <div>
                    <div className="dash-kicker" role="status" aria-live="polite">
                        <span className="dash-live-signal" aria-hidden="true">
                            <span className="dash-live-ping" />
                            <span className="dash-live-dot" />
                        </span>
                        <span className="dash-kicker-text">Realtime Sync</span>
                        <span className="dash-kicker-divider" aria-hidden="true" />
                        <span className="dash-kicker-tag">LIVE</span>
                    </div>
                    <h1 className="dash-title">Welcome back, {firstName}</h1>
                    <p className="dash-subtitle">
                        Here&apos;s an overview of Giveback Journey bookings, revenue, and traveler arrivals.
                    </p>
                </div>

                <div className="dash-header-actions">
                    <Link to="/admin/bookings" className="dash-btn dash-btn-secondary">
                        <i className="bi bi-calendar2-week"></i>
                        Manage Bookings
                    </Link>
                    <button type="button" onClick={handleExportCSV} className="dash-btn dash-btn-primary">
                        <i className="bi bi-download"></i>
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Dashboard Cards & Analytics */}
            <AnimatePresence mode="wait">
                {showLoader ? (
                    <motion.div
                        key="dashboard-cards-loader"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.25 }}
                        style={{
                            background: '#ffffff',
                            borderRadius: '20px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                        }}
                    >
                        <ProfileLoader
                            isLoaded={!loading}
                            minHeight="380px"
                            label="Loading dashboard cards"
                            completeLabel="Dashboard ready"
                            spinDuration={0.62}
                            morphDuration={0.52}
                            crossbarDuration={0.28}
                            holdDuration={320}
                            onComplete={() => setShowLoader(false)}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="dashboard-cards-content"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
            {/* KPI Grid */}
            <div className="dash-kpi-grid">
                <StatCard
                    title="Total Revenue"
                    value={formatPrice(stats.totalRevenue)}
                    icon="bi-cash-stack"
                    accent="#1ba352"
                    bg="rgba(27, 163, 82, 0.12)"
                    sublabel="Excludes cancelled bookings"
                    badgeText="Live"
                    badgePositive={true}
                />
                <StatCard
                    title="Active Bookings"
                    value={stats.activeBookings}
                    icon="bi-calendar-check"
                    accent="#0284c7"
                    bg="rgba(2, 132, 199, 0.12)"
                    sublabel={`${stats.pendingBookings} awaiting confirmation`}
                />
                <StatCard
                    title="Total Customers"
                    value={stats.totalCustomers}
                    icon="bi-people"
                    accent="#2F3F4C"
                    bg="rgba(47, 63, 76, 0.1)"
                    sublabel="Unique traveler profiles"
                />
                <StatCard
                    title="Total Bookings"
                    value={stats.totalBookingsCount}
                    icon="bi-box-seam"
                    accent="#7c3aed"
                    bg="rgba(124, 58, 237, 0.11)"
                    sublabel="All-time reservations"
                />
                <StatCard
                    title="Today's Arrivals"
                    value={stats.todaysArrivals}
                    icon="bi-airplane-engines"
                    accent="#0ea5e9"
                    bg="rgba(14, 165, 233, 0.12)"
                    sublabel="Scheduled for today"
                />
                <StatCard
                    title="Total Volunteers"
                    value={stats.totalVolunteers}
                    icon="bi-heart-fill"
                    accent="#db2777"
                    bg="rgba(219, 39, 119, 0.11)"
                    sublabel="Volunteer program bookings"
                />
                <StatCard
                    title="Cancellations"
                    value={stats.cancelledBookings}
                    icon="bi-x-circle"
                    accent="#e11d48"
                    bg="rgba(225, 29, 72, 0.11)"
                    sublabel={`${Math.round((stats.cancelledBookings / totalForShare) * 100)}% cancellation rate`}
                />
                <StatCard
                    title="Discounts Given"
                    value={formatPrice(stats.totalDiscounts)}
                    icon="bi-tag-fill"
                    accent="#d97706"
                    bg="rgba(217, 119, 6, 0.12)"
                    sublabel="Total promotional savings"
                />
            </div>

            {/* Middle Analytics Row: Revenue Chart + Status Breakdown */}
            <div className="dash-analytics-grid">
                <div className="dash-card">
                    <div className="dash-card-header">
                        <div>
                            <h2 className="dash-card-title">Revenue Trend</h2>
                            <p className="dash-card-sub">Monthly booking revenue over the last 6 months</p>
                        </div>
                        <span
                            style={{
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                color: '#2F3F4C',
                                background: '#f1f5f9',
                                padding: '5px 11px',
                                borderRadius: '999px',
                            }}
                        >
                            Last 6 Months
                        </span>
                    </div>

                    <div style={{ width: '100%', height: '250px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="gbRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#1ba352" stopOpacity={0.28} />
                                        <stop offset="95%" stopColor="#1ba352" stopOpacity={0.01} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={56} />
                                <Tooltip
                                    formatter={(val) => [formatPrice(val), 'Revenue']}
                                    contentStyle={{
                                        background: '#2F3F4C',
                                        border: 'none',
                                        borderRadius: '12px',
                                        color: '#ffffff',
                                        fontSize: '0.82rem',
                                        boxShadow: '0 10px 24px rgba(15,23,42,0.2)',
                                    }}
                                    itemStyle={{ color: '#4ade80', fontWeight: 700 }}
                                    labelStyle={{ color: '#cbd5e1', marginBottom: '4px' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#1ba352"
                                    strokeWidth={2.5}
                                    fillOpacity={1}
                                    fill="url(#gbRevenueGrad)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Booking Status Breakdown */}
                <div className="dash-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div className="dash-card-header">
                        <div>
                            <h2 className="dash-card-title">Booking Status</h2>
                            <p className="dash-card-sub">Distribution across all reservations</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', flex: 1, justifyContent: 'center' }}>
                        {[
                            {
                                label: 'Confirmed',
                                hint: 'Ready for travel',
                                count: stats.confirmedBookings,
                                color: '#1ba352',
                                bg: 'rgba(27, 163, 82, 0.12)',
                                icon: 'bi-check-circle-fill',
                            },
                            {
                                label: 'Pending',
                                hint: 'Awaiting review',
                                count: stats.pendingBookings,
                                color: '#d97706',
                                bg: 'rgba(217, 119, 6, 0.12)',
                                icon: 'bi-clock-fill',
                            },
                            {
                                label: 'Cancelled',
                                hint: 'Closed bookings',
                                count: stats.cancelledBookings,
                                color: '#e11d48',
                                bg: 'rgba(225, 29, 72, 0.12)',
                                icon: 'bi-x-circle-fill',
                            },
                        ].map((row) => {
                            const pct = Math.round((row.count / totalForShare) * 100);
                            return (
                                <div key={row.label}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div
                                            style={{
                                                width: '36px',
                                                height: '36px',
                                                borderRadius: '10px',
                                                background: row.bg,
                                                color: row.color,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '1rem',
                                                flexShrink: 0,
                                            }}
                                        >
                                            <i className={`bi ${row.icon}`}></i>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{row.label}</div>
                                            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{row.hint}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>{row.count}</div>
                                            <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{pct}%</div>
                                        </div>
                                    </div>
                                    <div className="dash-progress-track">
                                        <div
                                            className="dash-progress-fill"
                                            style={{ width: `${pct}%`, background: row.color }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Bottom Content Grid: Recent Bookings + Top Tours */}
            <div className="dash-bottom-grid">
                {/* Recent Bookings Table */}
                <div className="dash-card">
                    <div className="dash-card-header">
                        <div>
                            <h2 className="dash-card-title">Recent Bookings</h2>
                            <p className="dash-card-sub">Latest customer reservations and payment states</p>
                        </div>

                        <div className="dash-filter-pills" role="tablist" aria-label="Filter bookings by status">
                            {[
                                { id: 'all', label: 'All' },
                                { id: 'confirmed', label: 'Confirmed' },
                                { id: 'pending', label: 'Pending' },
                                { id: 'cancelled', label: 'Cancelled' },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    className={`dash-filter-pill ${statusFilter === tab.id ? 'active' : ''}`}
                                    onClick={() => setStatusFilter(tab.id)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="dash-table-wrap">
                        <table className="dash-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Tour / Program</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRecentBookings.map((b, i) => {
                                    const badge = getPaymentBadgeStyle(b.payment_status);
                                    const initial = b.customer_name ? b.customer_name.charAt(0).toUpperCase() : 'G';
                                    return (
                                        <tr key={b.id || i}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div
                                                        style={{
                                                            width: '36px',
                                                            height: '36px',
                                                            borderRadius: '10px',
                                                            background: 'rgba(47, 63, 76, 0.1)',
                                                            color: '#2F3F4C',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontWeight: 800,
                                                            fontSize: '0.85rem',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        {initial}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{b.customer_name || 'Guest'}</div>
                                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                                            {b.created_at ? new Date(b.created_at).toLocaleDateString() : '—'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ color: '#334155', fontWeight: 500 }}>
                                                {b.products?.name || b.legacy_product_name || 'Custom Booking'}
                                            </td>
                                            <td style={{ color: '#0f172a', fontWeight: 800 }}>
                                                {formatPrice(b.amount_due)}
                                            </td>
                                            <td>
                                                <span
                                                    className="dash-status-badge"
                                                    style={{ background: badge.bg, color: badge.color }}
                                                >
                                                    <span className="dash-status-dot" style={{ background: badge.dot }} />
                                                    {(b.payment_status || 'pending').replace('_', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredRecentBookings.length === 0 && (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8' }}>
                                            No bookings match this filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Selling Tours */}
                <div className="dash-card">
                    <div className="dash-card-header">
                        <div>
                            <h2 className="dash-card-title">Top Selling Tours</h2>
                            <p className="dash-card-sub">Most booked tours &amp; volunteer programs</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {stats.topTours.map((tour, idx) => {
                            const widthPct = Math.round((tour.count / maxTourCount) * 100);
                            return (
                                <div key={tour.name}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div
                                            style={{
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '8px',
                                                background: idx === 0 ? '#2F3F4C' : '#f1f5f9',
                                                color: idx === 0 ? '#ffffff' : '#475569',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.78rem',
                                                fontWeight: 800,
                                                flexShrink: 0,
                                            }}
                                        >
                                            {idx + 1}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div
                                                style={{
                                                    fontWeight: 700,
                                                    color: '#0f172a',
                                                    fontSize: '0.85rem',
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {tour.name}
                                            </div>
                                        </div>
                                        <span
                                            style={{
                                                fontWeight: 700,
                                                fontSize: '0.76rem',
                                                color: '#15803d',
                                                background: 'rgba(27, 163, 82, 0.12)',
                                                padding: '3px 9px',
                                                borderRadius: '999px',
                                                flexShrink: 0,
                                            }}
                                        >
                                            {tour.count} booked
                                        </span>
                                    </div>
                                    <div className="dash-progress-track">
                                        <div
                                            className="dash-progress-fill"
                                            style={{
                                                width: `${widthPct}%`,
                                                background: idx === 0 ? '#1ba352' : '#2F3F4C',
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        {stats.topTours.length === 0 && (
                            <div style={{ fontSize: '0.85rem', color: '#94a3b8', padding: '20px 0', textAlign: 'center' }}>
                                No tour bookings recorded yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DashboardOverview;
