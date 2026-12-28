import React, { useRef, useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import Moment1 from '../assets/moments/traveler_moment_1_1778416676983.png';
import TravelerVideo3 from '../assets/feedback clip/WhatsApp Video 2026-05-23 at 20.09.28.mp4';
import TravelerVideo4 from '../assets/feedback clip/WhatsApp Video 2026-05-23 at 20.17.18.mp4';
import TravelerVideo5 from '../assets/feedback clip/WhatsApp Video 2026-05-30 at 11.02.50.mp4';
import TravelerVideo6 from '../assets/feedback clip/WhatsApp Video 2026-05-31 at 13.18.52.mp4';
import TravelerVideo7 from '../assets/feedback clip/WhatsApp Video 2026-05-31 at 13.37.40.mp4';
import TravelerVideoSam from '../assets/feedback clip/WhatsApp Video 2026-07-02 at 11.01.07.mp4';
import TravelerVideoAlex from '../assets/feedback clip/WhatsApp Video 2026-07-02 at 11.12.16.mp4';
import Volunteer1 from '../assets/volunteer_1.png';
import Volunteer2 from '../assets/volunteer_2.png';
import Volunteer3 from '../assets/volunteer_3.png';
import Volunteer4 from '../assets/volunteer_4.png';
import NewImg1 from '../assets/teaching volunteers/IMG-20241203-WA0041.jpg';
import NewImg2 from '../assets/volunteer-wildlife.png';
import './TravelerMoments.css';

const getYouTubeId = (url) => {
    if (!url) return null;
    const shortsMatch = url.match(/shorts\/([^?]+)/);
    if (shortsMatch) return shortsMatch[1];
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

const MomentCard = ({ moment, activeCardId, setActiveCardId }) => {
    const videoRef = useRef(null);
    const [isMuted, setIsMuted] = useState(true);
    const isPlaying = activeCardId === moment.id;

    useEffect(() => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.play().catch((err) => console.log('Autoplay blocked', err));
            } else {
                videoRef.current.pause();
            }
        }
    }, [isPlaying]);

    const togglePlay = (e) => {
        e.stopPropagation();
        if (isPlaying) {
            setActiveCardId(null);
        } else {
            setActiveCardId(moment.id);
        }
    };

    const toggleMute = (e) => {
        e.stopPropagation();
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    return (
        <div
            key={moment.id}
            className={`moment-card shorts-card ${isPlaying ? 'is-playing' : ''}`}
            onClick={togglePlay}
        >
            {/* Top Large Bold Centered Title */}
            <div className="shorts-title-overlay">
                {moment.overlayTitle || moment.title}
            </div>

            {/* Mute button overlay */}
            {moment.video && !moment.disablePlay && (
                <div className="mute-button-overlay" onClick={toggleMute}>
                    <i className={`fa-solid ${isMuted ? 'fa-volume-xmark' : 'fa-volume-high'}`}></i>
                </div>
            )}

            {/* Center Circular Play Button */}
            {!moment.disablePlay && (
                <div className="shorts-play-button" onClick={togglePlay}>
                    <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
                </div>
            )}

            {/* Video / Photo background */}
            {moment.video ? (
                getYouTubeId(moment.video) ? (
                    <iframe
                        src={`https://www.youtube.com/embed/${getYouTubeId(moment.video)}?autoplay=${isPlaying ? 1 : 0}&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${getYouTubeId(moment.video)}&modestbranding=1&rel=0`}
                        style={{ width: '100%', height: '100%', border: 'none', objectFit: 'cover' }}
                        allow="autoplay; encrypted-media"
                        title={moment.title}
                    />
                ) : (
                    <video
                        ref={videoRef}
                        src={moment.video}
                        muted={isMuted}
                        loop
                        playsInline
                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 90%' }}
                    />
                )
            ) : (
                <img src={moment.image} alt={moment.title} />
            )}
        </div>
    );
};

const TravelerMoments = () => {
    const scrollRef = useRef(null);
    const [activeCardId, setActiveCardId] = useState(null);
    const [activeFilter, setActiveFilter] = useState(null);

    const moments = [
        {
            id: 1,
            user: 'Natasha',
            handle: '@NELLYAROUNDTHEWORLD',
            avatar: 'fa-solid fa-hands-holding-child',
            image: Moment1,
            video: TravelerVideo3,
            title: 'Volunteer Experience in Kandy',
            overlayTitle: 'GIVING BACK TO GAIN SO MUCH MORE',
            description: 'Giving back to gain so much more. The local children and warm community in Kandy captured my heart completely.',
            rating: '5.0',
        },
        {
            id: 2,
            user: 'Piper',
            handle: '@JIMMY__OUTDOORS',
            avatar: 'fa-solid fa-hand-holding-heart',
            image: Volunteer1,
            video: TravelerVideo4,
            title: 'Elderly Care Volunteer',
            overlayTitle: 'CARING FOR OUR ELDERS WITH LOVE',
            description: 'Every child deserves a chance. Working at the special needs center was the most fulfilling month of my life.',
            rating: '5.0',
        },
        {
            id: 3,
            user: 'Nick',
            handle: '@ARIELBREE_UNDERTHESEA',
            avatar: 'fa-solid fa-chalkboard-user',
            image: Volunteer2,
            video: TravelerVideo5,
            title: 'Teaching in Kandy',
            overlayTitle: 'TEACHING ENGLISH TO KIDS',
            description: 'Teaching with heart! Sharing English and learning so much from these inspiring, bright Sri Lankan students.',
            rating: '4.9',
        },
        {
            id: 4,
            user: 'Lara',
            handle: '@ALEXANDRA.LAFOREST',
            avatar: 'fa-solid fa-hands-praying',
            image: Volunteer3,
            video: TravelerVideo6,
            title: 'Culture Immersion in Hikkaduwa',
            overlayTitle: 'TRAVELING WITH PURPOSE',
            description: 'Experiencing true Sri Lankan culture. From peaceful temple morning rituals to cooking traditional meals with local families.',
            rating: '5.0',
        },
        {
            id: 5,
            user: 'Mia',
            handle: '@MIA_AROUNDTHEWORLD',
            avatar: 'fa-solid fa-house-chimney',
            image: Volunteer4,
            video: TravelerVideo7,
            disablePlay: true,
            title: 'Village Life Experience',
            overlayTitle: 'EMBRACING AUTHENTIC VILLAGE LIFE',
            description: 'Embracing authentic village life. Waking up to mountain views and genuine, heartfelt local hospitality every single day.',
            rating: '5.0',
        },
        {
            id: 6,
            user: 'Emma & Annie',
            handle: '@EMMA_AND_ANNIE',
            avatar: 'fa-solid fa-users',
            image: NewImg1,
            video: TravelerVideoSam,
            title: 'Special Needs Care',
            overlayTitle: 'SPECIAL NEEDS CARE SUPPORT',
            description: 'Special needs support brought us so close to the community. An unforgettable bond with the children and local staff!',
            rating: '5.0',
        },
        {
            id: 7,
            user: 'Alex',
            handle: '@ALEX_TEACHES',
            avatar: 'fa-solid fa-chalkboard-user',
            image: NewImg2,
            video: TravelerVideoAlex,
            title: 'Teaching Volunteers',
            overlayTitle: 'TEACHING WITH HEART',
            description: 'Teaching volunteers making a real impact. An incredible experience that changed my perspective on life forever.',
            rating: '4.9',
        },
    ];

    const uniqueProjects = Array.from(new Set(moments.map((m) => m.title)));
    const filteredMoments = activeFilter ? moments.filter((m) => m.title === activeFilter) : moments;

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = 350;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const handleFilterSelect = (project) => {
        setActiveFilter(project);
        setActiveCardId(null);
        if (scrollRef.current) {
            scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        }
    };

    return (
        <section id="feedback-shorts" className="vf-shorts-section">
            <div className="vf-shorts-container">
                {/* Centered Editorial Header */}
                <div className="vf-shorts-header">
                    <div className="vf-shorts-header-center">
                        <div className="vf-shorts-eyebrow">
                            <span className="vf-shorts-eyebrow-dot" aria-hidden="true" />
                            Volunteer Stories
                        </div>
                        <h2 className="vf-shorts-title">Volunteer Feedback Shorts</h2>
                        <p className="vf-shorts-subtitle">
                            Watch <strong>real moments</strong> captured by our travelers. Discover authentic stories and unforgettable community impact across Sri Lanka.
                        </p>
                    </div>
                </div>

                {/* Animated Filter Pill Strip & Carousel Controls */}
                <div className="vf-toolbar">
                    <div className="vf-filter-bar" role="tablist" aria-label="Filter volunteer stories by project">
                        {[null, ...uniqueProjects].map((project) => {
                            const isActive = activeFilter === project;
                            const label = project ?? 'All Stories';
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    className={`vf-filter-pill ${isActive ? 'active' : ''}`}
                                    onClick={() => handleFilterSelect(project)}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="shortsFilterActivePill"
                                            className="vf-filter-pill-bg"
                                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        />
                                    )}
                                    <span className="vf-filter-pill-text">{label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="vf-shorts-controls">
                        <span className="vf-shorts-count">
                            {filteredMoments.length} {filteredMoments.length === 1 ? 'Story' : 'Stories'}
                        </span>
                        <button
                            type="button"
                            className="vf-nav-btn"
                            onClick={() => scroll('left')}
                            aria-label="Scroll stories left"
                        >
                            <i className="fa-solid fa-chevron-left"></i>
                        </button>
                        <button
                            type="button"
                            className="vf-nav-btn"
                            onClick={() => scroll('right')}
                            aria-label="Scroll stories right"
                        >
                            <i className="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </div>

                {/* Original Shorts Cards Row */}
                <div
                    className={`who-moments-grid scroll-row vf-original-row ${activeCardId !== null ? 'has-active-video' : ''}`}
                    ref={scrollRef}
                    style={filteredMoments.length === 1 ? { justifyContent: 'center' } : undefined}
                >
                    {filteredMoments.map((moment) => (
                        <MomentCard
                            key={moment.id}
                            moment={moment}
                            activeCardId={activeCardId}
                            setActiveCardId={setActiveCardId}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TravelerMoments;
