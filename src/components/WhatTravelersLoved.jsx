import React, { useState, useEffect, useRef } from 'react';

const AVATAR_STYLES = [
    { bg: '#ede9fe', color: '#5b21b6' },
    { bg: '#e0e7ff', color: '#3730a3' },
    { bg: '#ccfbf1', color: '#0f766e' },
    { bg: '#dbeafe', color: '#1d4ed8' },
    { bg: '#d1fae5', color: '#047857' },
    { bg: '#f3e8ff', color: '#6d28d9' },
];
const VISIBLE_COUNT = 2;

const WhatTravelersLoved = ({ reviews = [] }) => {
    const [startIndex, setStartIndex] = useState(0);
    const [showInfo, setShowInfo] = useState(false);
    const infoRef = useRef(null);

    useEffect(() => {
        if (!showInfo) return;
        const handleClickOutside = (e) => {
            if (infoRef.current && !infoRef.current.contains(e.target)) {
                setShowInfo(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showInfo]);

    const topReviews = reviews.filter((r) => (r.rating || 5) >= 4).slice(0, 10);
    if (topReviews.length === 0) return null;

    const maxStartIndex = Math.max(0, topReviews.length - VISIBLE_COUNT);
    const canScrollLeft = startIndex > 0;
    const canScrollRight = startIndex < maxStartIndex;

    const handlePrev = () => {
        setStartIndex((prev) => Math.max(0, prev - 1));
    };

    const handleNext = () => {
        setStartIndex((prev) => Math.min(maxStartIndex, prev + 1));
    };

    const visibleReviews = topReviews.slice(startIndex, startIndex + VISIBLE_COUNT);

    return (
        <div style={{ marginTop: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', position: 'relative' }} ref={infoRef}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    What travelers loved
                </h3>
                <button
                    type="button"
                    onClick={() => setShowInfo((prev) => !prev)}
                    aria-label="About these reviews"
                    aria-expanded={showInfo}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: '2px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: showInfo ? 'var(--primary-green)' : '#475569'
                    }}
                >
                    <i className="bi bi-info-circle" style={{ fontSize: '0.92rem' }}></i>
                </button>

                {showInfo && (
                    <div
                        role="dialog"
                        aria-label="Verified reviews information"
                        style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            marginTop: '8px',
                            width: '300px',
                            maxWidth: '90vw',
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            padding: '14px 16px',
                            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14)',
                            zIndex: 50,
                            boxSizing: 'border-box'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>Verified traveler reviews</strong>
                            <button
                                type="button"
                                onClick={() => setShowInfo(false)}
                                aria-label="Close"
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    cursor: 'pointer',
                                    color: '#64748b',
                                    fontSize: '0.9rem',
                                    lineHeight: 1
                                }}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.5, color: '#475569' }}>
                            These reviews are submitted by verified Giveback Journey travelers who have completed this experience. We highlight top-rated feedback (4–5 stars) to help you plan your trip.
                        </p>
                    </div>
                )}
            </div>

            <div style={{ position: 'relative', width: '100%', minWidth: 0 }}>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '12px',
                        paddingBottom: '6px',
                        width: '100%',
                        overflow: 'hidden'
                    }}
                >
                    {visibleReviews.map((review, idx) => {
                        const actualIdx = startIndex + idx;
                        const initial = (review.name || 'T').trim().charAt(0).toUpperCase();
                        const avatarStyle = AVATAR_STYLES[actualIdx % AVATAR_STYLES.length];
                        const rating = review.rating || 5;
                        const comment = review.comment || '';
                        const isLong = comment.length > 130;

                        return (
                            <div
                                key={review.id || actualIdx}
                                style={{
                                    minWidth: 0,
                                    background: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '14px',
                                    padding: '16px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                    boxSizing: 'border-box',
                                    boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                                }}
                            >
                                {/* Stars & numeric rating */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {[...Array(5)].map((_, i) => (
                                        <i
                                            key={i}
                                            className={`bi bi-star${i < rating ? '-fill' : ''}`}
                                            style={{ color: 'var(--primary-green)', fontSize: '0.82rem' }}
                                        ></i>
                                    ))}
                                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', marginLeft: '3px' }}>
                                        {rating}
                                    </span>
                                </div>

                                {/* Avatar + Author + Date */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div
                                        style={{
                                            width: '36px',
                                            height: '36px',
                                            borderRadius: '50%',
                                            background: avatarStyle.bg,
                                            color: avatarStyle.color,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 800,
                                            fontSize: '0.92rem',
                                            flexShrink: 0
                                        }}
                                    >
                                        {initial}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{
                                            fontSize: '0.84rem',
                                            fontWeight: 800,
                                            color: '#0f172a',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {review.name || 'Verified Traveler'}
                                        </div>
                                        <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '1px' }}>
                                            {review.date ? `${review.date} - Verified booking` : 'Verified booking'}
                                        </div>
                                    </div>
                                </div>

                                {/* Comment */}
                                <p style={{
                                    margin: 0,
                                    fontSize: '0.82rem',
                                    lineHeight: 1.5,
                                    color: '#334155',
                                    display: 'block'
                                }}>
                                    {isLong ? `${comment.slice(0, 128).trim()}... ` : comment}
                                    {isLong && (
                                        <a
                                            href="#reviews"
                                            style={{
                                                color: '#0f172a',
                                                fontWeight: 800,
                                                textDecoration: 'underline',
                                                textUnderlineOffset: '2px',
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            Read more
                                        </a>
                                    )}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {canScrollLeft && (
                    <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous reviews"
                        style={{
                            position: 'absolute',
                            left: '2px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: '#fff',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 2
                        }}
                    >
                        <i className="bi bi-chevron-left" style={{ color: '#111', fontWeight: 'bold', fontSize: '0.8rem' }}></i>
                    </button>
                )}

                {canScrollRight && (
                    <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next reviews"
                        style={{
                            position: 'absolute',
                            right: '2px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: '#fff',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 2
                        }}
                    >
                        <i className="bi bi-chevron-right" style={{ color: '#111', fontWeight: 'bold', fontSize: '0.8rem' }}></i>
                    </button>
                )}
            </div>
        </div>
    );
};

export default WhatTravelersLoved;
