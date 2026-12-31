import React, { useState, useEffect } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import BannerSnowfall from './BannerSnowfall';

const ReadySaveGoBanner = () => {
    const { formatPrice } = useCurrency();
    const [timeLeft, setTimeLeft] = useState({
        days: 137,
        hours: 9,
        mins: 39,
        secs: 33
    });

    useEffect(() => {
        // Target date: December 25, 2026
        const targetDate = new Date('2026-12-25T23:59:59');

        const updateTimer = () => {
            const now = new Date().getTime();
            const difference = targetDate.getTime() - now;

            if (difference > 0) {
                const days = Math.floor(difference / (1000 * 60 * 60 * 24));
                const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const mins = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const secs = Math.floor((difference % (1000 * 60)) / 1000);

                setTimeLeft({ days, hours, mins, secs });
            } else {
                setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
            }
        };

        updateTimer();
        const timer = setInterval(updateTimer, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <div className="ready-save-go-wrapper" style={{ width: '100%', margin: 0, padding: 0 }}>
            <div style={{
                background: 'linear-gradient(90deg, #24527a 0%, #3b7fba 50%, #24527a 100%)',
                borderTop: '1px solid rgba(186, 230, 253, 0.35)',
                borderBottom: '1px solid rgba(186, 230, 253, 0.45)',
                borderRadius: 0,
                padding: '10px 5%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '14px',
                color: '#ffffff',
                boxShadow: '0 6px 24px rgba(59, 127, 186, 0.18), inset 0 0 18px rgba(224, 242, 254, 0.18)',
                position: 'relative',
                overflow: 'hidden',
                width: '100%',
                boxSizing: 'border-box'
            }}>
                {/* Falling snow animation */}
                <BannerSnowfall />

                {/* Left Title */}
                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: '8px', position: 'relative', zIndex: 1 }}>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                        <path d="M5 17C5 11 9 5 14 4C16 3.5 18 5 19 7C17 7 15.5 8 15 10L17 17H5Z" fill="#dc2626"/>
                        <rect x="4" y="16" width="14" height="3.5" rx="1.75" fill="#ffffff"/>
                        <circle cx="19.5" cy="7.5" r="2" fill="#ffffff"/>
                    </svg>
                    <span>Merry, Save, <span style={{ color: '#93c5fd' }}>GO!</span></span>
                </div>

                {/* Center White Floating Pill Container */}
                <div style={{
                    background: '#ffffff',
                    borderRadius: '100px',
                    padding: '5px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    color: '#0f172a',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    position: 'relative',
                    zIndex: 1
                }}>
                    {/* Discount Part */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div>
                            <div style={{ fontSize: '0.52rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', lineHeight: 1 }}>SAVE</div>
                            <div style={{ fontSize: '1rem', fontWeight: 900, color: '#0f172a', lineHeight: 1.1 }}>{formatPrice(150)}</div>
                            <div style={{ fontSize: '0.48rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>PER PERSON</div>
                        </div>
                        <div style={{
                            background: '#3b7fba',
                            color: '#ffffff',
                            padding: '4px 7px',
                            borderRadius: '6px',
                            fontSize: '0.62rem',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px'
                        }}>
                            <i className="fa-solid fa-tag"></i> 1
                        </div>
                    </div>

                    {/* Vertical Line */}
                    <div style={{ height: '28px', width: '1px', background: '#e2e8f0' }}></div>

                    {/* Timer Part */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {/* Days */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>{timeLeft.days}</div>
                            <div style={{ fontSize: '0.48rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '1px' }}>DAYS</div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 900, color: '#3b7fba', marginTop: '-8px' }}>:</span>

                        {/* Hours */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>{timeLeft.hours}</div>
                            <div style={{ fontSize: '0.48rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '1px' }}>HOURS</div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 900, color: '#3b7fba', marginTop: '-8px' }}>:</span>

                        {/* Mins */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>{timeLeft.mins}</div>
                            <div style={{ fontSize: '0.48rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '1px' }}>MINS</div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 900, color: '#3b7fba', marginTop: '-8px' }}>:</span>

                        {/* Secs */}
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>{timeLeft.secs}</div>
                            <div style={{ fontSize: '0.48rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginTop: '1px' }}>SECS</div>
                        </div>
                    </div>
                </div>

                {/* Right Text */}
                <div style={{ textAlign: 'right', position: 'relative', zIndex: 1 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#ffffff' }}>Christmas Offer Ends 25 Dec</div>
                    <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600, marginTop: '1px' }}>T&Cs apply.*</div>
                </div>
            </div>
        </div>
    );
};

export default ReadySaveGoBanner;
