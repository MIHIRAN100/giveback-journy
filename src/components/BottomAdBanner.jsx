import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BottomAdBanner = ({ isCookieVisible }) => {
    const location = useLocation();
    const isHomePage = location.pathname === '/';
    const [isFooterVisible, setIsFooterVisible] = useState(false);

    useEffect(() => {
        if (!isHomePage) {
            setIsFooterVisible(false);
            return;
        }

        const footer = document.querySelector('footer.gb-footer') || document.querySelector('footer');
        if (!footer) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsFooterVisible(entry.isIntersecting);
            },
            { threshold: 0.05 }
        );

        observer.observe(footer);
        return () => observer.disconnect();
    }, [isHomePage]);

    if (!isHomePage) return null;

    // Calculate bottom position based on cookie bar visibility
    const bottomPos = isCookieVisible ? '160px' : '0px';

    return (
        <div
            className="bottom-ad-banner"
            style={{
                bottom: bottomPos,
                transform: isFooterVisible ? 'translateY(120%)' : 'translateY(0)',
                opacity: isFooterVisible ? 0 : 1,
                pointerEvents: isFooterVisible ? 'none' : 'auto',
                transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease, bottom 0.3s ease',
            }}
        >
            <div className="bottom-ad-inner">
                <div className="bottom-ad-content">
                    <span className="bottom-ad-tag">CHRISTMAS OFFER</span>
                    <p className="bottom-ad-text" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                            <path d="M4 16.5C5.2 9.5 10.5 5 16.5 6.2C18.8 6.7 20.5 8.5 20.5 10.8" fill="#ef4444" />
                            <path d="M4 16.5C5.2 9.5 10.5 5 16.5 6.2C18.8 6.7 20.5 8.5 20.5 10.8L17.2 12.2C16.2 10.2 14.2 9.5 12 10.5L17.5 16.5H4Z" fill="#dc2626" />
                            <rect x="3" y="15.5" width="15" height="3.2" rx="1.6" fill="#ffffff" />
                            <circle cx="20.5" cy="11.5" r="2.2" fill="#ffffff" />
                        </svg>
                        Book your festive Christmas journey now and get 15% off on all signature tours!
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BottomAdBanner;
