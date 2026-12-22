import React, { useState, useEffect } from 'react';
import { useCurrency } from '../context/CurrencyContext';

const TourDetailsPromoBanner = () => {
    const { formatPrice } = useCurrency();
    // Target date: December 25, 2026
    const targetDate = new Date('2026-12-25T23:59:59').getTime();
    const [timeLeft, setTimeLeft] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });

    useEffect(() => {
        const updateTimer = () => {
            const now = new Date().getTime();
            const difference = targetDate - now;

            if (difference <= 0) {
                setTimeLeft({ days: '00', hours: '00', minutes: '00', seconds: '00' });
                return;
            }

            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);

            setTimeLeft({
                days: days.toString().padStart(2, '0'),
                hours: hours.toString().padStart(2, '0'),
                minutes: minutes.toString().padStart(2, '0'),
                seconds: seconds.toString().padStart(2, '0')
            });
        };

        // Run initially
        updateTimer();
        const intervalId = setInterval(updateTimer, 1000); // Update every second

        return () => clearInterval(intervalId);
    }, [targetDate]);

    return (
        <div style={{
            maxWidth: '1300px',
            margin: '20px auto 25px auto',
            padding: '0 5%',
            width: '100%',
            boxSizing: 'border-box'
        }}>
            <div style={{
                background: 'linear-gradient(90deg, #24527a 0%, #3b7fba 50%, #24527a 100%)', // Brand blue gradient
                border: '1px solid rgba(186, 230, 253, 0.55)',
                borderRadius: '16px',
                padding: '10px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                color: 'white',
                boxShadow: '0 8px 32px rgba(59, 127, 186, 0.15), inset 0 0 18px rgba(224, 242, 254, 0.22)',
                flexWrap: 'wrap',
                gap: '16px',
                fontFamily: "'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                position: 'relative',
                overflow: 'hidden'
            }} className="tour-promo-banner-inner">
                {/* Left & Right Frost / Snow accents */}
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(224,242,254,0.75)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: '6px', top: '4px', pointerEvents: 'none' }}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>
                <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(224,242,254,0.55)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: '14px', bottom: '3px', pointerEvents: 'none' }}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(224,242,254,0.75)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', right: '6px', top: '4px', pointerEvents: 'none' }}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>
                <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(224,242,254,0.55)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', right: '14px', bottom: '3px', pointerEvents: 'none' }}><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>

                {/* Left Text Callout */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                            <path d="M5 17C5 11 9 5 14 4C16 3.5 18 5 19 7C17 7 15.5 8 15 10L17 17H5Z" fill="#dc2626"/>
                            <rect x="4" y="16" width="14" height="3.5" rx="1.75" fill="#ffffff"/>
                            <circle cx="19.5" cy="7.5" r="2" fill="#ffffff"/>
                        </svg>
                        <span>Merry, Save, <span style={{ color: '#8cd2ff', fontWeight: 900 }}>GO!</span></span>
                    </span>
                </div>

                {/* Central White Flash Card */}
                <div style={{
                    background: '#ffffff',
                    borderRadius: '10px',
                    padding: '6px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                    color: '#1d1d1f',
                    flexWrap: 'wrap'
                }}>
                    {/* Discount Value */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', color: '#86868b' }}>Save</span>
                        <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#1d1d1f', letterSpacing: '-1px' }}>
                            {formatPrice(150)}
                        </span>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', lineHeight: 1.1 }}>
                            Per<br/>Person
                        </span>
                    </div>

                    {/* Blue Tag Badge */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{
                            background: '#3b7fba',
                            color: 'white',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontWeight: 900,
                            fontSize: '0.82rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: '0 2px 8px rgba(59, 127, 186, 0.15)'
                        }}>
                            <i className="bi bi-tag-fill" style={{ fontSize: '0.85rem' }}></i>
                            1
                        </div>
                    </div>

                    {/* Thin Divider */}
                    <div style={{ width: '1px', height: '24px', background: '#e5e5ea' }}></div>

                    {/* Countdown Timer */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.days}</div>
                            <div style={{ fontSize: '0.55rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Days</div>
                        </div>
                        <span style={{ fontWeight: 900, color: '#3b7fba', fontSize: '1.1rem' }}>:</span>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.hours}</div>
                            <div style={{ fontSize: '0.55rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Hours</div>
                        </div>
                        <span style={{ fontWeight: 900, color: '#3b7fba', fontSize: '1.1rem' }}>:</span>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.minutes}</div>
                            <div style={{ fontSize: '0.55rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Mins</div>
                        </div>
                        <span style={{ fontWeight: 900, color: '#3b7fba', fontSize: '1.1rem' }}>:</span>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.seconds}</div>
                            <div style={{ fontSize: '0.55rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Secs</div>
                        </div>
                    </div>
                </div>

                {/* Right Terms Block */}
                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.9)', textAlign: 'right', lineHeight: 1.3 }}>
                    <div style={{ fontWeight: 800 }}>Christmas Offer Ends 25 Dec</div>
                    <div style={{ opacity: 0.8, fontSize: '0.65rem' }}>T&Cs apply.*</div>
                </div>

            </div>
        </div>
    );
};

export default TourDetailsPromoBanner;
