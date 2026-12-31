import React, { useState, useEffect } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import BannerSnowfall from './BannerSnowfall';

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
        const intervalId = setInterval(updateTimer, 1000);

        return () => clearInterval(intervalId);
    }, [targetDate]);

    return (
        <div
            className="merry-save-go-strip"
            style={{
                width: '100%',
                margin: 0,
                background: 'linear-gradient(90deg, #24527a 0%, #3b7fba 50%, #24527a 100%)',
                borderTop: '1px solid rgba(186, 230, 253, 0.35)',
                borderBottom: '1px solid rgba(186, 230, 253, 0.45)',
                color: 'white',
                boxShadow: '0 6px 24px rgba(36, 82, 122, 0.16), inset 0 0 18px rgba(224, 242, 254, 0.18)',
                fontFamily: "'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                position: 'relative',
                overflow: 'hidden',
                boxSizing: 'border-box'
            }}
        >
            {/* Falling snow animation */}
            <BannerSnowfall />

            <div
                className="tour-promo-banner-inner"
                style={{
                    maxWidth: '1440px',
                    margin: '0 auto',
                    padding: '10px 5%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '14px',
                    position: 'relative',
                    zIndex: 1,
                    boxSizing: 'border-box'
                }}
            >
                {/* Left Text Callout */}
                <div className="msg-left" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="msg-title" style={{ fontSize: '1.22rem', fontWeight: 900, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                            <path d="M5 17C5 11 9 5 14 4C16 3.5 18 5 19 7C17 7 15.5 8 15 10L17 17H5Z" fill="#dc2626" />
                            <rect x="4" y="16" width="14" height="3.5" rx="1.75" fill="#ffffff" />
                            <circle cx="19.5" cy="7.5" r="2" fill="#ffffff" />
                        </svg>
                        <span>Merry, Save, <span style={{ color: '#8cd2ff', fontWeight: 900 }}>GO!</span></span>
                    </span>
                </div>

                {/* Central White Flash Card */}
                <div
                    className="msg-center-pill"
                    style={{
                        background: '#ffffff',
                        borderRadius: '100px',
                        padding: '6px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '18px',
                        boxShadow: '0 4px 18px rgba(0, 0, 0, 0.08)',
                        color: '#1d1d1f',
                        flexWrap: 'wrap'
                    }}
                >
                    {/* Discount Value */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#86868b' }}>Save</span>
                            <span className="msg-price" style={{ fontSize: '1.32rem', fontWeight: 900, color: '#1d1d1f', letterSpacing: '-0.8px' }}>
                                {formatPrice(150)}
                            </span>
                            <span style={{ fontSize: '0.58rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', lineHeight: 1.1 }}>
                                Per<br />Person
                            </span>
                        </div>

                        {/* Blue Tag Badge */}
                        <div style={{
                            background: '#3b7fba',
                            color: 'white',
                            padding: '4px 9px',
                            borderRadius: '6px',
                            fontWeight: 900,
                            fontSize: '0.78rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: '0 2px 8px rgba(59, 127, 186, 0.15)'
                        }}>
                            <i className="bi bi-tag-fill" style={{ fontSize: '0.8rem' }}></i>
                            1
                        </div>
                    </div>

                    {/* Thin Divider */}
                    <div className="msg-divider" style={{ width: '1px', height: '24px', background: '#e5e5ea' }}></div>

                    {/* Countdown Timer */}
                    <div className="msg-timer" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div className="msg-timer-num" style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.days}</div>
                            <div style={{ fontSize: '0.52rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Days</div>
                        </div>
                        <span style={{ fontWeight: 900, color: '#3b7fba', fontSize: '1.05rem' }}>:</span>
                        <div style={{ textAlign: 'center' }}>
                            <div className="msg-timer-num" style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.hours}</div>
                            <div style={{ fontSize: '0.52rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Hours</div>
                        </div>
                        <span style={{ fontWeight: 900, color: '#3b7fba', fontSize: '1.05rem' }}>:</span>
                        <div style={{ textAlign: 'center' }}>
                            <div className="msg-timer-num" style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.minutes}</div>
                            <div style={{ fontSize: '0.52rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Mins</div>
                        </div>
                        <span style={{ fontWeight: 900, color: '#3b7fba', fontSize: '1.05rem' }}>:</span>
                        <div style={{ textAlign: 'center' }}>
                            <div className="msg-timer-num" style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1d1d1f', lineHeight: 1 }}>{timeLeft.seconds}</div>
                            <div style={{ fontSize: '0.52rem', fontWeight: 800, color: '#86868b', textTransform: 'uppercase', marginTop: '2px' }}>Secs</div>
                        </div>
                    </div>
                </div>

                {/* Right Terms Block */}
                <div className="msg-right" style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.92)', textAlign: 'right', lineHeight: 1.3 }}>
                    <div style={{ fontWeight: 800 }}>Christmas Offer Ends 25 Dec</div>
                    <div style={{ opacity: 0.8, fontSize: '0.64rem' }}>T&amp;Cs apply.*</div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @media (max-width: 960px) {
                    .merry-save-go-strip .tour-promo-banner-inner {
                        justify-content: center !important;
                        text-align: center !important;
                        padding: 10px 16px !important;
                        gap: 8px !important;
                    }
                    .merry-save-go-strip .msg-right {
                        text-align: center !important;
                        display: flex;
                        align-items: baseline;
                        gap: 8px;
                    }
                }
                @media (max-width: 600px) {
                    .merry-save-go-strip .tour-promo-banner-inner {
                        padding: 9px 12px !important;
                        gap: 6px !important;
                    }
                    .merry-save-go-strip .msg-title {
                        font-size: 1rem !important;
                    }
                    .merry-save-go-strip .msg-center-pill {
                        width: 100%;
                        border-radius: 12px !important;
                        padding: 6px 12px !important;
                        gap: 10px !important;
                        box-sizing: border-box;
                    }
                    .merry-save-go-strip .msg-price {
                        font-size: 1.05rem !important;
                    }
                    .merry-save-go-strip .msg-timer {
                        gap: 6px !important;
                    }
                    .merry-save-go-strip .msg-timer-num {
                        font-size: 0.92rem !important;
                    }
                }
            `}} />
        </div>
    );
};

export default TourDetailsPromoBanner;
