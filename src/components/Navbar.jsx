import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/brand_logo.png';
import gbRoundLogo from '../assets/gb_round_logo.png';
import AdBanner from './AdBanner';

const Navbar = () => {
    const { user, isAdmin, logOut, setAuthModalOpen, setAuthModalView } = useAuth();
    const { compareList } = useCompare();
    const { currency, setCurrency, currencies } = useCurrency();
    const location = useLocation();
    const navigate = useNavigate();
    const isHomePage = location.pathname === '/';
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const profileMenuRef = useRef(null);
    const headerRef = useRef(null);
    const [activeMegaMenu, setActiveMegaMenu] = useState(null);
    const [unseenBookingsCount, setUnseenBookingsCount] = useState(0);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!e.target.closest?.('.profile-menu-root')) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const headerEl = headerRef.current;
        if (!headerEl) return;

        const updateHeaderHeight = () => {
            const height = headerEl.getBoundingClientRect().height;
            document.documentElement.style.setProperty('--navbar-height', `${Math.round(height)}px`);
        };

        updateHeaderHeight();

        let observer;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(updateHeaderHeight);
            observer.observe(headerEl);
        }

        window.addEventListener('resize', updateHeaderHeight);
        return () => {
            if (observer) observer.disconnect();
            window.removeEventListener('resize', updateHeaderHeight);
        };
    }, []);

    const handleLogout = async () => {
        setIsProfileOpen(false);
        try {
            await logOut();
            navigate('/');
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    const fetchUnseenBookings = async () => {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .select('id, created_at, booking_status')
                .order('created_at', { ascending: false });

            if (error || !data) return;

            const seenIds = JSON.parse(localStorage.getItem('admin_seen_booking_ids') || '[]');
            const unseen = data.filter(b => !seenIds.includes(b.id));
            setUnseenBookingsCount(unseen.length);
        } catch (err) {
            console.error('Error fetching unseen bookings count:', err);
        }
    };

    useEffect(() => {
        if (!isAdmin) return;

        fetchUnseenBookings();

        // Listen for realtime booking inserts/updates
        const channel = supabase
            .channel('navbar-bookings-live-count')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
                fetchUnseenBookings();
            })
            .subscribe();

        const handleSeenEvent = () => {
            fetchUnseenBookings();
        };

        window.addEventListener('admin_bookings_seen', handleSeenEvent);

        return () => {
            supabase.removeChannel(channel);
            window.removeEventListener('admin_bookings_seen', handleSeenEvent);
        };
    }, [isAdmin]);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        const handleClickOutside = () => {
            setIsCurrencyOpen(false);
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('click', handleClickOutside);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('click', handleClickOutside);
        };
    }, []);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    const navItems = [
        { 
            name: 'Tours', 
            path: '/packages',
            columns: [
                {
                    title: 'Signature Journeys',
                    items: [
                        { name: '7-Day Essential Sri Lanka', path: '/package/1' },
                        { name: 'Southern Sun & Beach Escape', path: '/package/2' },
                        { name: 'Highlands & Southern Coast', path: '/package/3' },
                        { name: '5-Day Mist & Mountains', path: '/package/4' },
                        { name: '3-Day Galle Fort Escape', path: '/package/6' }
                    ]
                },
                {
                    title: 'Day Trips & Adventures',
                    items: [
                        { name: 'Sigiriya & Dambulla Heritage Adventure', path: '/package/12' },
                        { name: 'Sigiriya Nature & Culture Escape', path: '/package/13' },
                        { name: 'Kandy & Pinnawala Day Trip', path: '/package/8' },
                        { name: 'Kandy Highlights', path: '/package/9' },
                        { name: "Adam's Peak Sunrise Quest", path: '/package/10' },
                        { name: 'Kitulgala White Water Rafting', path: '/package/11' }
                    ]
                },
                {
                    title: 'Quick Links',
                    items: [
                        { name: 'All Packages', path: '/packages' },
                        { name: 'Compare Tours', path: '/compare' },
                        { name: 'Breathe Sri Lanka Journey', path: '/volunteer-program/real-sri-lanka-experience' },
                        { name: 'Request Custom Plan', path: '/contact' }
                    ]
                }
            ]
        },
        { 
            name: 'Giveback Volunteer', 
            path: '/volunteer',
            columns: [
                {
                    title: 'Current Projects',
                    items: [
                        { name: 'Teaching Volunteer', path: '/volunteer-program/sri-lanka-childcare' },
                        { name: 'Special Needs Support', path: '/volunteer-program/special-needs-support' },
                        { name: 'Women Empowerment', path: '/volunteer-program/womens-skills-program' },
                        { name: 'Construction & Renovation', path: '/volunteer-program/village-school-renovation' },
                        { name: 'Medical Volunteer', path: '/volunteer-program/medical-volunteer' }
                    ]
                },
                {
                    title: 'Get Involved',
                    items: [
                        { name: 'How it Works', path: '/volunteer' },
                        { name: 'Volunteer Stories', path: '/volunteer' },
                        { name: 'Impact Reports', path: '/volunteer' },
                        { name: 'Pricing', path: '/volunteer#pricing' },
                        { name: 'Apply Now', path: '/volunteer' }
                    ]
                }
            ]
        },
        { name: 'Price', path: '/volunteer#pricing' },
        { name: 'About Us', path: '/exclusive-journeys' },
        { name: 'Contact Us', path: '/contact' }
    ];

    return (
        <>
            {/* Global Overlay when Mega Menu is open */}
            <div 
                className={`mega-menu-overlay ${activeMegaMenu ? 'active' : ''}`}
                onMouseEnter={() => setActiveMegaMenu(null)}
            ></div>

            <header ref={headerRef} className={`brand-header ${(activeMegaMenu || !isHomePage || isScrolled) ? 'header-scrolled' : ''}`}>
                <AdBanner isScrolled={isScrolled} />
                <nav className={`navbar-container ${isScrolled ? 'scrolled' : ''}`}>
                    <Link to="/" className="logo-area" title="Giveback Journey Logo" onMouseEnter={() => setActiveMegaMenu(null)}>
                        <div className="logo-image-container" style={{ width: '38px', height: '38px' }}>
                            <img src={gbRoundLogo} alt="Give Back Journey Logo" title="Giveback Journey Logo" className="logo-image" style={{ borderRadius: '50%' }} />
                        </div>
                        <span className="logo-text">Giveback Journey<span className="logo-dot">.</span></span>
                    </Link>

                    <div className="nav-center-wrapper">
                        <ul className="nav-menu">
                            <li className="nav-item-wrapper"><Link to="/" className="nav-item" onMouseEnter={() => setActiveMegaMenu(null)}>Home</Link></li>
                            {navItems.map((item, idx) => (
                                <li 
                                    key={idx} 
                                    className="nav-item-wrapper"
                                    onMouseEnter={() => item.columns ? setActiveMegaMenu(item.name) : setActiveMegaMenu(null)}
                                >
                                    <Link to={item.path} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <span>{item.name}</span>
                                        {item.name === 'Giveback Volunteer' && <span className="nav-badge-new">New</span>}
                                        {item.columns && (
                                            <i className="bi bi-chevron-down" style={{ 
                                                fontSize: '0.65rem', 
                                                transition: 'transform 0.3s ease',
                                                transform: activeMegaMenu === item.name ? 'rotate(180deg)' : 'rotate(0)' 
                                            }}></i>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="nav-actions" onMouseEnter={() => { setActiveMegaMenu(null); setIsCurrencyOpen(false); }}>
                        <div className="nav-currency-selector" style={{ position: 'relative', marginRight: '15px' }}>
                            <div 
                                onClick={(e) => { e.stopPropagation(); setIsCurrencyOpen(!isCurrencyOpen); }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 12px',
                                    background: 'rgba(0,0,0,0.03)',
                                    borderRadius: '50px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    border: '1px solid rgba(0,0,0,0.05)',
                                    color: 'var(--pitch-black)',
                                    fontSize: '0.8rem',
                                    fontWeight: 700
                                }}
                            >
                                <span>{currencies[currency].icon}</span>
                                <span>{currency}</span>
                                <i className={`bi bi-chevron-down`} style={{ fontSize: '0.6rem', transition: 'transform 0.3s ease', transform: isCurrencyOpen ? 'rotate(180deg)' : 'rotate(0)' }}></i>
                            </div>

                            <AnimatePresence>
                                {isCurrencyOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2, ease: "easeOut" }}
                                        style={{
                                            position: 'absolute',
                                            top: '120%',
                                            right: 0,
                                            background: 'rgba(255, 255, 255, 0.9)',
                                            backdropFilter: 'blur(10px)',
                                            borderRadius: '16px',
                                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                            padding: '8px',
                                            minWidth: '150px',
                                            zIndex: 1000,
                                            border: '1px solid rgba(0,0,0,0.05)'
                                        }}
                                    >
                                        {Object.values(currencies).map(c => (
                                            <div 
                                                key={c.label}
                                                onClick={() => { setCurrency(c.label); setIsCurrencyOpen(false); }}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    padding: '10px 15px',
                                                    borderRadius: '10px',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    background: currency === c.label ? 'rgba(27, 163, 82, 0.1)' : 'transparent',
                                                    color: currency === c.label ? 'var(--primary-green)' : '#333',
                                                    fontSize: '0.85rem',
                                                    fontWeight: currency === c.label ? 800 : 600
                                                }}
                                                className="currency-option"
                                            >
                                                <span style={{ fontSize: '1.1rem' }}>{c.icon}</span>
                                                <span>{c.label} ({c.symbol})</span>
                                            </div>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <Link to="/compare" className="nav-icon-link" style={{ position: 'relative', marginRight: '15px', color: 'var(--pitch-black)', fontSize: '1.2rem' }}>
                            <i className="bi bi-shuffle"></i>
                            {compareList.length > 0 && <span className="compare-badge">{compareList.length}</span>}
                        </Link>
                        
                        {isAdmin && (
                            <Link to="/admin" className="nav-icon-link" style={{ position: 'relative', marginRight: '15px', color: 'var(--pitch-black)', fontSize: '1.25rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} title="Admin Dashboard">
                                <i className="bi bi-shield-lock"></i>
                                {unseenBookingsCount > 0 && (
                                    <span 
                                        style={{
                                            position: 'absolute',
                                            top: '-7px',
                                            right: '-8px',
                                            backgroundColor: '#10b981',
                                            color: '#ffffff',
                                            fontSize: '0.65rem',
                                            fontWeight: '800',
                                            minWidth: '18px',
                                            height: '18px',
                                            borderRadius: '999px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            border: 'none',
                                            padding: '0 4px',
                                            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.45)',
                                            lineHeight: 1,
                                            zIndex: 10
                                        }}
                                    >
                                        {unseenBookingsCount > 99 ? '99+' : unseenBookingsCount}
                                    </span>
                                )}
                            </Link>
                        )}
                        
                        {user ? (
                            <div ref={profileMenuRef} className="profile-menu-root" style={{ position: 'relative' }}>
                                <button
                                    type="button"
                                    onClick={() => setIsProfileOpen((prev) => !prev)}
                                    title="Account"
                                    aria-label="Account menu"
                                    aria-expanded={isProfileOpen}
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        backgroundColor: '#2F3F4C',
                                        border: isProfileOpen ? '2px solid #1ba352' : '2px solid #cbd5e1',
                                        boxShadow: isProfileOpen
                                            ? '0 0 0 4px rgba(27, 163, 82, 0.18), 0 4px 12px rgba(47, 63, 76, 0.25)'
                                            : '0 2px 8px rgba(47, 63, 76, 0.2)',
                                        color: '#ffffff',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        padding: 0,
                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                    }}
                                >
                                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                </button>

                                <AnimatePresence>
                                    {isProfileOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            style={{
                                                position: 'absolute',
                                                top: 'calc(100% + 12px)',
                                                right: 0,
                                                width: '248px',
                                                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                                                backdropFilter: 'blur(16px)',
                                                WebkitBackdropFilter: 'blur(16px)',
                                                borderRadius: '16px',
                                                border: '1px solid rgba(15, 23, 42, 0.08)',
                                                boxShadow: '0 20px 44px -10px rgba(15, 23, 42, 0.22), 0 4px 12px rgba(15, 23, 42, 0.06)',
                                                padding: '8px',
                                                zIndex: 2000,
                                                transformOrigin: 'top right'
                                            }}
                                        >
                                            {/* User Identity Header */}
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '11px',
                                                    padding: '10px 10px 12px',
                                                    marginBottom: '6px',
                                                    borderBottom: '1px solid #f1f5f9'
                                                }}
                                            >
                                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                                    <div
                                                        style={{
                                                            width: '38px',
                                                            height: '38px',
                                                            borderRadius: '12px',
                                                            background: 'linear-gradient(135deg, #2F3F4C 0%, #1c2833 100%)',
                                                            color: '#ffffff',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontSize: '0.88rem',
                                                            fontWeight: 700,
                                                            letterSpacing: '0.02em'
                                                        }}
                                                    >
                                                        {(user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || 'U')
                                                            .slice(0, 2)
                                                            .toUpperCase()}
                                                    </div>
                                                    <span
                                                        style={{
                                                            position: 'absolute',
                                                            bottom: '-2px',
                                                            right: '-2px',
                                                            width: '10px',
                                                            height: '10px',
                                                            borderRadius: '50%',
                                                            backgroundColor: '#1ba352',
                                                            border: '2px solid #ffffff'
                                                        }}
                                                    />
                                                </div>
                                                <div style={{ minWidth: 0, flex: 1 }}>
                                                    <div
                                                        style={{
                                                            fontSize: '0.88rem',
                                                            fontWeight: 700,
                                                            color: '#0f172a',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            lineHeight: 1.25
                                                        }}
                                                    >
                                                        {user?.user_metadata?.full_name || user?.user_metadata?.name || 'Giveback Member'}
                                                    </div>
                                                    <div
                                                        style={{
                                                            fontSize: '0.75rem',
                                                            color: '#64748b',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            marginTop: '2px'
                                                        }}
                                                    >
                                                        {user?.email || 'Signed in'}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                <Link
                                                    to="/account"
                                                    onClick={() => setIsProfileOpen(false)}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '8px 10px',
                                                        borderRadius: '11px',
                                                        color: '#0f172a',
                                                        textDecoration: 'none',
                                                        fontSize: '0.87rem',
                                                        fontWeight: 600,
                                                        transition: 'background 0.15s ease'
                                                    }}
                                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                >
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <span
                                                            style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                borderRadius: '9px',
                                                                backgroundColor: '#f1f5f9',
                                                                color: '#2F3F4C',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '0.95rem'
                                                            }}
                                                        >
                                                            <i className="bi bi-person" aria-hidden="true"></i>
                                                        </span>
                                                        <span>View Profile</span>
                                                    </span>
                                                    <i className="bi bi-chevron-right" style={{ fontSize: '0.75rem', color: '#94a3b8' }} aria-hidden="true"></i>
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    style={{
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '8px 10px',
                                                        borderRadius: '11px',
                                                        border: 'none',
                                                        backgroundColor: 'transparent',
                                                        color: '#dc2626',
                                                        fontSize: '0.87rem',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                        textAlign: 'left',
                                                        transition: 'background 0.15s ease'
                                                    }}
                                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
                                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                >
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <span
                                                            style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                borderRadius: '9px',
                                                                backgroundColor: '#fef2f2',
                                                                color: '#dc2626',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '0.95rem'
                                                            }}
                                                        >
                                                            <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                                                        </span>
                                                        <span>Log Out</span>
                                                    </span>
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <button className="btn-modern btn-black" onClick={() => { setAuthModalView('login'); setAuthModalOpen(true); }} style={{ border: 'none', cursor: 'pointer' }}>Log In</button>
                        )}
                    </div>

                    <div className="mobile-right-actions">
                        <Link to="/compare" className="mobile-compare-btn">
                            <i className={compareList.length > 0 ? "bi bi-heart-fill" : "bi bi-heart"}></i>
                            {compareList.length > 0 && <span className="compare-badge">{compareList.length}</span>}
                        </Link>

                        {/* Mobile Log In / Profile Dropdown Button */}
                        {user ? (
                            <div className="profile-menu-root" style={{ position: 'relative' }}>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setIsProfileOpen((prev) => !prev);
                                    }}
                                    title="Account"
                                    aria-label="Account menu"
                                    aria-expanded={isProfileOpen}
                                    style={{
                                        position: 'relative',
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        backgroundColor: '#2F3F4C',
                                        border: isProfileOpen ? '2px solid #3b7fba' : '1.5px solid #cbd5e1',
                                        boxShadow: isProfileOpen
                                            ? '0 0 0 3px rgba(59, 127, 186, 0.2), 0 4px 12px rgba(47, 63, 76, 0.25)'
                                            : '0 2px 8px rgba(47, 63, 76, 0.2)',
                                        color: '#ffffff',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        padding: 0,
                                        flexShrink: 0,
                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                    }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                    {isAdmin && unseenBookingsCount > 0 && (
                                        <span
                                            aria-hidden="true"
                                            style={{
                                                position: 'absolute',
                                                top: '-2px',
                                                right: '-2px',
                                                width: '10px',
                                                height: '10px',
                                                borderRadius: '50%',
                                                backgroundColor: '#3b7fba',
                                                border: '1.5px solid #ffffff',
                                                boxShadow: '0 0 0 2px rgba(59, 127, 186, 0.28)'
                                            }}
                                        />
                                    )}
                                </button>

                                <AnimatePresence>
                                    {isProfileOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                            style={{
                                                position: 'absolute',
                                                top: 'calc(100% + 10px)',
                                                right: '-38px',
                                                width: '240px',
                                                maxWidth: 'calc(100vw - 24px)',
                                                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                                                backdropFilter: 'blur(16px)',
                                                WebkitBackdropFilter: 'blur(16px)',
                                                borderRadius: '16px',
                                                border: '1px solid rgba(15, 23, 42, 0.08)',
                                                boxShadow: '0 20px 44px -10px rgba(15, 23, 42, 0.24), 0 4px 12px rgba(15, 23, 42, 0.06)',
                                                padding: '8px',
                                                zIndex: 2500,
                                                transformOrigin: 'top right'
                                            }}
                                        >
                                            {/* User Identity Header */}
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    padding: '8px 10px 10px',
                                                    marginBottom: '6px',
                                                    borderBottom: '1px solid #f1f5f9'
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: '34px',
                                                        height: '34px',
                                                        borderRadius: '50%',
                                                        backgroundColor: '#2F3F4C',
                                                        color: '#ffffff',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontWeight: 700,
                                                        fontSize: '0.82rem',
                                                        flexShrink: 0
                                                    }}
                                                >
                                                    {(user?.user_metadata?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                                                </div>
                                                <div style={{ minWidth: 0, flex: 1 }}>
                                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {user?.user_metadata?.full_name || 'Traveler'}
                                                    </div>
                                                    <div style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {user?.email || 'Signed in'}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                {isAdmin && (
                                                    <Link
                                                        to="/admin"
                                                        onClick={() => setIsProfileOpen(false)}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                            padding: '8px 10px',
                                                            borderRadius: '11px',
                                                            backgroundColor: 'rgba(59, 127, 186, 0.08)',
                                                            color: '#1e4b75',
                                                            textDecoration: 'none',
                                                            fontSize: '0.86rem',
                                                            fontWeight: 700
                                                        }}
                                                    >
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                            <span
                                                                style={{
                                                                    width: '30px',
                                                                    height: '30px',
                                                                    borderRadius: '9px',
                                                                    backgroundColor: '#3b7fba',
                                                                    color: '#ffffff',
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '0.88rem'
                                                                }}
                                                            >
                                                                <i className="bi bi-grid-1x2-fill" aria-hidden="true"></i>
                                                            </span>
                                                            <span>Dashboard</span>
                                                        </span>
                                                        {unseenBookingsCount > 0 ? (
                                                            <span
                                                                style={{
                                                                    backgroundColor: '#3b7fba',
                                                                    color: '#ffffff',
                                                                    fontSize: '0.68rem',
                                                                    fontWeight: 800,
                                                                    minWidth: '20px',
                                                                    height: '20px',
                                                                    borderRadius: '999px',
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    padding: '0 6px'
                                                                }}
                                                            >
                                                                {unseenBookingsCount > 99 ? '99+' : unseenBookingsCount}
                                                            </span>
                                                        ) : (
                                                            <i className="bi bi-chevron-right" style={{ fontSize: '0.72rem', color: '#3b7fba' }} aria-hidden="true"></i>
                                                        )}
                                                    </Link>
                                                )}

                                                <Link
                                                    to="/account"
                                                    onClick={() => setIsProfileOpen(false)}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '8px 10px',
                                                        borderRadius: '11px',
                                                        color: '#0f172a',
                                                        textDecoration: 'none',
                                                        fontSize: '0.86rem',
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <span
                                                            style={{
                                                                width: '30px',
                                                                height: '30px',
                                                                borderRadius: '9px',
                                                                backgroundColor: '#f1f5f9',
                                                                color: '#2F3F4C',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '0.92rem'
                                                            }}
                                                        >
                                                            <i className="bi bi-person" aria-hidden="true"></i>
                                                        </span>
                                                        <span>View Profile</span>
                                                    </span>
                                                    <i className="bi bi-chevron-right" style={{ fontSize: '0.72rem', color: '#94a3b8' }} aria-hidden="true"></i>
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    style={{
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '8px 10px',
                                                        borderRadius: '11px',
                                                        border: 'none',
                                                        backgroundColor: 'transparent',
                                                        color: '#dc2626',
                                                        fontSize: '0.86rem',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                        textAlign: 'left'
                                                    }}
                                                >
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <span
                                                            style={{
                                                                width: '30px',
                                                                height: '30px',
                                                                borderRadius: '9px',
                                                                backgroundColor: '#fef2f2',
                                                                color: '#dc2626',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '0.92rem'
                                                            }}
                                                        >
                                                            <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                                                        </span>
                                                        <span>Log Out</span>
                                                    </span>
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => { setAuthModalView('login'); setAuthModalOpen(true); }}
                                style={{
                                    padding: '7px 14px',
                                    borderRadius: '999px',
                                    backgroundColor: '#121212',
                                    color: '#ffffff',
                                    border: 'none',
                                    fontSize: '0.76rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.14)'
                                }}
                            >
                                Log In
                            </button>
                        )}

                        <div className="mobile-menu-btn" onClick={toggleMenu} style={{ position: 'relative' }}>
                            <i className={isMenuOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"}></i>
                        </div>
                    </div>
                </nav>

                {/* Apple-Style Mega Menu Content */}
                <div 
                    className={`mega-menu-container ${activeMegaMenu ? 'active' : ''}`}
                    onMouseLeave={() => setActiveMegaMenu(null)}
                >
                    <div className="mega-menu-inner">
                        {navItems.map((nav, nIdx) => (
                            activeMegaMenu === nav.name && nav.columns && (
                                <div key={nIdx} className="mega-menu-grid">
                                    {nav.columns.map((col, cIdx) => (
                                        <div key={cIdx} className="mega-menu-column">
                                            <h4 className="mega-column-title">{col.title}</h4>
                                            <ul className="mega-column-list">
                                                {col.items.map((it, iIdx) => (
                                                    <li key={iIdx}>
                                                        <Link to={it.path} className="mega-link" onClick={() => setActiveMegaMenu(null)}>
                                                            {it.name}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            )
                        ))}
                    </div>
                </div>
            </header>

            <div className={`mobile-overlay ${isMenuOpen ? 'active' : ''}`} onClick={toggleMenu}></div>
            <div className={`mobile-drawer ${isMenuOpen ? 'open' : ''}`}>
                <div className="drawer-close" onClick={toggleMenu}>
                    <i className="fa-solid fa-xmark"></i>
                </div>
                {navItems.map((item, idx) => (
                    <div key={idx} className="mobile-nav-group">
                        <Link to={item.path} className="nav-item mobile" onClick={toggleMenu} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span>{item.name}</span>
                            {item.name === 'Giveback Volunteer' && <span className="nav-badge-new">New</span>}
                        </Link>
                        {item.columns && (
                            <div className="mobile-dropdown-items">
                                {item.columns.map(col => col.items.map((sub, sIdx) => (
                                    <Link key={sIdx} to={sub.path} className="mobile-sub-item" onClick={toggleMenu}>{sub.name}</Link>
                                )))}
                            </div>
                        )}
                    </div>
                ))}
                
                {isAdmin && (
                    <div className="mobile-nav-group">
                        <Link
                            to="/admin"
                            className="nav-item mobile"
                            onClick={toggleMenu}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                padding: '12px 14px',
                                borderRadius: '14px',
                                backgroundColor: 'rgba(59, 127, 186, 0.1)',
                                border: '1px solid rgba(59, 127, 186, 0.22)',
                                color: '#245a8d'
                            }}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <i className="bi bi-grid-1x2-fill" style={{ color: '#3b7fba', fontSize: '1.1rem' }}></i>
                                <span style={{ fontWeight: 700 }}>Admin Dashboard</span>
                            </span>
                            {unseenBookingsCount > 0 && (
                                <span
                                    style={{
                                        backgroundColor: '#3b7fba',
                                        color: '#ffffff',
                                        fontSize: '0.72rem',
                                        fontWeight: 800,
                                        minWidth: '22px',
                                        height: '22px',
                                        borderRadius: '999px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '0 6px'
                                    }}
                                >
                                    {unseenBookingsCount > 99 ? '99+' : unseenBookingsCount}
                                </span>
                            )}
                        </Link>
                    </div>
                )}

                <div className="mobile-nav-group">
                    {user ? (
                        <Link to="/account" className="nav-item mobile" onClick={toggleMenu} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="bi bi-person-circle"></i>
                            <span>My Account</span>
                        </Link>
                    ) : (
                        <Link to="/login" className="nav-item mobile" onClick={toggleMenu} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="bi bi-box-arrow-in-right"></i>
                            <span>Log In</span>
                        </Link>
                    )}
                </div>

                <div className="mobile-nav-group" style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#999', letterSpacing: '1px' }}>Preferred Currency</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                            {Object.values(currencies).map(c => (
                                <div 
                                    key={c.label}
                                    onClick={() => {
                                        setCurrency(c.label);
                                        toggleMenu();
                                    }}
                                    style={{
                                        padding: '15px',
                                        borderRadius: '16px',
                                        border: `2px solid ${currency === c.label ? 'var(--primary-green)' : '#eee'}`,
                                        background: currency === c.label ? 'rgba(27, 163, 82, 0.05)' : 'white',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '8px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem' }}>{c.icon}</span>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: currency === c.label ? 'var(--primary-green)' : '#333' }}>{c.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;


