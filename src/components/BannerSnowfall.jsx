import React from 'react';

const SNOWFLAKES = [
    { left: '3%', size: 12, duration: '6.5s', delay: '-1.2s', opacity: 0.7, star: true },
    { left: '9%', size: 5, duration: '5.2s', delay: '-3.1s', opacity: 0.55 },
    { left: '16%', size: 4, duration: '7.4s', delay: '-0.8s', opacity: 0.65 },
    { left: '22%', size: 10, duration: '6.8s', delay: '-4.2s', opacity: 0.55, star: true },
    { left: '28%', size: 3, duration: '5.6s', delay: '-2.0s', opacity: 0.5 },
    { left: '34%', size: 5, duration: '6.2s', delay: '-5.0s', opacity: 0.6 },
    { left: '41%', size: 4, duration: '7.0s', delay: '-1.5s', opacity: 0.45 },
    { left: '48%', size: 9, duration: '6.4s', delay: '-3.6s', opacity: 0.45, star: true },
    { left: '55%', size: 4, duration: '5.8s', delay: '-0.4s', opacity: 0.5 },
    { left: '62%', size: 5, duration: '7.2s', delay: '-2.7s', opacity: 0.55 },
    { left: '69%', size: 11, duration: '6.6s', delay: '-4.8s', opacity: 0.6, star: true },
    { left: '75%', size: 4, duration: '5.4s', delay: '-1.9s', opacity: 0.65 },
    { left: '81%', size: 5, duration: '7.6s', delay: '-3.9s', opacity: 0.55 },
    { left: '86%', size: 3, duration: '5.9s', delay: '-0.9s', opacity: 0.6 },
    { left: '91%', size: 13, duration: '6.9s', delay: '-2.4s', opacity: 0.72, star: true },
    { left: '96%', size: 5, duration: '5.5s', delay: '-4.0s', opacity: 0.6 }
];

const BannerSnowfall = () => (
    <>
        <div className="banner-snowfall" aria-hidden="true">
            {SNOWFLAKES.map((flake, idx) => (
                <span
                    key={idx}
                    className="banner-snowflake"
                    style={{
                        left: flake.left,
                        width: `${flake.size}px`,
                        height: `${flake.size}px`,
                        opacity: flake.opacity,
                        animationDuration: flake.duration,
                        animationDelay: flake.delay,
                        background: flake.star ? 'transparent' : 'rgba(224, 242, 254, 0.95)',
                        borderRadius: flake.star ? 0 : '50%',
                        boxShadow: flake.star ? 'none' : '0 0 4px rgba(255, 255, 255, 0.6)'
                    }}
                >
                    {flake.star && (
                        <svg width={flake.size} height={flake.size} viewBox="0 0 24 24" fill="none" stroke="rgba(224,242,254,0.9)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="2" x2="12" y2="22" />
                            <line x1="2" y1="12" x2="22" y2="12" />
                            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                            <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
                        </svg>
                    )}
                </span>
            ))}
        </div>
        <style>{`
            .banner-snowfall {
                position: absolute;
                inset: 0;
                pointer-events: none;
                overflow: hidden;
                z-index: 0;
            }
            .banner-snowflake {
                position: absolute;
                top: -18px;
                display: flex;
                align-items: center;
                justify-content: center;
                animation-name: bannerSnowFall;
                animation-timing-function: linear;
                animation-iteration-count: infinite;
                will-change: transform;
            }
            @keyframes bannerSnowFall {
                0% {
                    transform: translate3d(0, 0, 0) rotate(0deg);
                }
                50% {
                    transform: translate3d(8px, 60px, 0) rotate(120deg);
                }
                100% {
                    transform: translate3d(-4px, 125px, 0) rotate(240deg);
                }
            }
            @media (prefers-reduced-motion: reduce) {
                .banner-snowflake {
                    animation: none;
                    top: 25%;
                }
            }
            @media (max-width: 992px) {
                @keyframes bannerSnowFall {
                    0% {
                        transform: translate3d(0, 0, 0) rotate(0deg);
                    }
                    50% {
                        transform: translate3d(10px, 110px, 0) rotate(120deg);
                    }
                    100% {
                        transform: translate3d(-6px, 230px, 0) rotate(240deg);
                    }
                }
            }
        `}</style>
    </>
);

export default BannerSnowfall;
