import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { tourPackages } from '../data/tours';
import img1 from '../assets/kevin-olson-ScBHbYokiQE-unsplash.jpg';
import img2 from '../assets/praveen-maleesha-gCjCxFUugoQ-unsplash.jpg';
import img3 from '../assets/matt-dany-FOYmbDX-sTs-unsplash.jpg';

import heroLogo from '../assets/WhatsApp_Image_2026-07-27_at_11.04.19-removebg-preview.png';
import heroVideo1 from '../assets/hero/IMG_8432.MOV';
import heroVideo2 from '../assets/hero/IMG_8436.MOV';
import heroVideo3 from '../assets/hero/IMG_8433.MOV';
import heroVideo4 from '../assets/hero/IMG_8437.MOV';
import heroVideo5 from '../assets/construction volunteer/IMG_6077.MOV';
import heroVideo6 from '../assets/IMG_5769.MOV';
import heroVideo7 from '../assets/14932551-hd_1920_1080_60fps.mp4';
import heroVideo8 from '../assets/dji_mimo_20261211_111200_20261211111200_1798164568074_video.mp4';

const heroVideos = [heroVideo1, heroVideo2, heroVideo3, heroVideo4, heroVideo5, heroVideo6, heroVideo7, heroVideo8];

const mobileImages = tourPackages.map(pkg => ({
    image: pkg.image,
    title: pkg.name,
    snippet: pkg.description.split('\n')[0]
}));


const supportTexts = [
    { icon: "bi-chat-square-text-fill", bold: "24/7 customer support", text: "to help with bookings and on-tour support" },
    { icon: "bi-shield-check", bold: "Guaranteed departures", text: "with 100% transparent pricing and zero hidden fees" },
    { icon: "bi-star-fill", bold: "4.9/5 rated journeys", text: "curated for solo travelers, couples & small groups" },
    { icon: "bi-heart-fill", bold: "Travel with Purpose", text: "incorporating authentic local community & wildlife programs" }
];

const Hero = ({ onSearch }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isMuted, setIsMuted] = useState(true);
    const [currentSupportIndex, setCurrentSupportIndex] = useState(0);
    const [tickerStatus, setTickerStatus] = useState('idle');
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const videoRefs = React.useRef([]);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setTickerStatus('exiting');
            setTimeout(() => {
                setCurrentSupportIndex((prev) => (prev + 1) % supportTexts.length);
                setTickerStatus('entering');
                setTimeout(() => {
                    setTickerStatus('idle');
                }, 40);
            }, 350);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    // Handle seamless video playlist playback
    React.useEffect(() => {
        videoRefs.current.forEach((videoEl, index) => {
            if (!videoEl) return;
            videoEl.muted = isMuted;
            if (index === currentVideoIndex) {
                videoEl.currentTime = 0;
                const playPromise = videoEl.play();
                if (playPromise !== undefined) {
                    playPromise.catch(() => {});
                }
            } else {
                setTimeout(() => {
                    if (videoEl && index !== currentVideoIndex) {
                        videoEl.pause();
                    }
                }, 800);
            }
        });
    }, [currentVideoIndex]);

    // Keep mute status synchronized across all videos
    React.useEffect(() => {
        videoRefs.current.forEach((videoEl) => {
            if (videoEl) videoEl.muted = isMuted;
        });
    }, [isMuted]);

    const toggleMute = () => {
        setIsMuted((prev) => !prev);
    };

    const navigate = useNavigate();
    const location = useLocation();



    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        
        if (val.length > 1) {
            const matches = tourPackages.filter(p => {
                const searchLower = val.toLowerCase();
                const inName = p.name.toLowerCase().includes(searchLower);
                const inDesc = p.description.toLowerCase().includes(searchLower);
                const inItinerary = p.itinerary && p.itinerary.some(step => 
                    step.title.toLowerCase().includes(searchLower) || 
                    (step.activities && step.activities.some(act => act.toLowerCase().includes(searchLower)))
                );
                return inName || inDesc || inItinerary;
            }).slice(0, 5);
            setSuggestions(matches);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
        
        if (onSearch) onSearch(val);
    };

    const executeSearch = (term) => {
        if (location.pathname !== '/packages') {
            navigate(`/packages?search=${encodeURIComponent(term)}`);
        } else {
            if (onSearch) onSearch(term);
            const toursSection = document.getElementById('tours');
            if (toursSection) {
                toursSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const handleSuggestionClick = (name) => {
        setSearchTerm(name);
        setShowSuggestions(false);
        executeSearch(name);
    };

    const searchRef = React.useRef(null);

    // Close suggestions on click outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Mobile slideshow logic
    React.useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % mobileImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const handleSearchSubmit = () => {
        executeSearch(searchTerm);
        setShowSuggestions(false);
    };



    return (
        <div className="hero-container-outer">
            <section className="hero">
                <div className="hero-video-container">
                    {heroVideos.map((videoSrc, index) => {
                        const isActive = index === currentVideoIndex;
                        return (
                            <video 
                                key={index}
                                ref={(el) => (videoRefs.current[index] = el)}
                                className={`hero-video ${isActive ? 'active' : 'inactive'}`}
                                autoPlay={index === 0}
                                muted={isMuted}
                                playsInline
                                preload="auto"
                                onEnded={() => {
                                    setCurrentVideoIndex((prev) => (prev + 1) % heroVideos.length);
                                }}
                            >
                                <source src={videoSrc} type="video/quicktime" />
                                <source src={videoSrc} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        );
                    })}
                    <button 
                        className="video-mute-toggle" 
                        onClick={toggleMute}
                        title={isMuted ? "Unmute" : "Mute"}
                    >
                        <i className={isMuted ? "bi bi-volume-mute" : "bi bi-volume-up"}></i>
                    </button>
                </div>

            {/* Bring a Friend Promo Banner Overlaying Video */}
            

            <div className="mobile-hero-slideshow">
                {mobileImages.map((slide, index) => {
                    const isPrev = index === (currentSlide - 1 + mobileImages.length) % mobileImages.length;
                    return (
                        <div 
                            key={index}
                            className={`hero-slide ${index === currentSlide ? 'active' : ''} ${isPrev ? 'prev' : ''}`}
                            style={{ backgroundImage: `url(${slide.image})` }}
                        >
                        <div style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            width: '100%',
                            height: '55%',
                            background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 50%, transparent 100%)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-end',
                            padding: '20px 20px 45px',
                            color: 'white',
                            textAlign: 'left'
                        }}>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.9)', lineHeight: 1.3, textShadow: '0 1px 3px rgba(0,0,0,0.9)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{slide.snippet}</p>
                        </div>
                    </div>
                    );
                })}
            </div>
            
            <div className="hero-overlay"></div>

            <div className="hero-content">
                <div className="reveal active">
                    <h1>Journey Through the <br/> Soul of the Island</h1>
                    <p>From misty emerald tea plantations to pristine azure shores, we curate authentic experiences that reveal the hidden magic of Sri Lanka.</p>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '-15px', marginBottom: '25px' }} className="hero-travelers-stats">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <img src="https://i.pravatar.cc/150?img=47" alt="Traveler" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid white', objectFit: 'cover', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }} />
                            <img src="https://i.pravatar.cc/150?img=11" alt="Traveler" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid white', objectFit: 'cover', marginLeft: '-9px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }} />
                            <img src="https://i.pravatar.cc/150?img=32" alt="Traveler" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid white', objectFit: 'cover', marginLeft: '-9px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }} />
                        </div>
                        <span 
                            onClick={() => document.getElementById('feedback-shorts')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                            style={{ fontSize: '0.8rem', fontWeight: '400', color: 'rgba(255,255,255,0.95)', textShadow: '0 2px 4px rgba(0,0,0,0.6)', textDecoration: 'underline', textUnderlineOffset: '3px', cursor: 'pointer', transition: 'color 0.2s ease' }}
                            onMouseOver={(e) => e.target.style.color = '#fff'}
                            onMouseOut={(e) => e.target.style.color = 'rgba(255,255,255,0.95)'}
                        >
                            100+ confirmed travelers around the world! &gt;
                        </span>
                    </div>
                    
                    <div className="hero-search-container" ref={searchRef}>
                        <div className="hero-search-bar">
                            <i className="bi bi-search"></i>
                            <input 
                                type="text" 
                                placeholder={typeof window !== 'undefined' && window.innerWidth <= 640 ? "Search tours, places..." : "Search for 'Sigiriya', '7 Days', 'Coastal Soul'..."} 
                                value={searchTerm}
                                onChange={handleSearchChange}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                            />
                            <button className="hero-search-btn" onClick={(e) => {
                                // Ripple effect
                                const btn = e.currentTarget;
                                const ripple = document.createElement('span');
                                ripple.className = 'btn-ripple';
                                const rect = btn.getBoundingClientRect();
                                ripple.style.left = (e.clientX - rect.left) + 'px';
                                ripple.style.top = (e.clientY - rect.top) + 'px';
                                btn.appendChild(ripple);
                                setTimeout(() => ripple.remove(), 600);
                                handleSearchSubmit();
                            }}>
                                <span className="btn-shimmer"></span>
                                <span className="btn-text">Find Journey</span>
                                <i className="bi bi-arrow-right btn-arrow"></i>
                            </button>
                        </div>

                        {showSuggestions && suggestions.length > 0 && (
                            <div className="search-suggestions">
                                <div className="suggestions-header">
                                    <span className="suggestions-header-label"><i className="bi bi-compass"></i> Tours</span>
                                    <span className="suggestions-header-count">{suggestions.length} {suggestions.length === 1 ? 'result' : 'results'}</span>
                                </div>
                                {suggestions.map((pkg) => (
                                    <div 
                                        key={pkg.id} 
                                        className="suggestion-item"
                                        onClick={() => handleSuggestionClick(pkg.name)}
                                    >
                                        <div className="suggestion-icon-circle">
                                            <i className="bi bi-geo-alt-fill"></i>
                                        </div>
                                        <div className="suggestion-info">
                                            <span className="suggestion-title">{pkg.name}</span>
                                            <span className="suggestion-meta">{pkg.days} • {pkg.price}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="hero-support-ticker">
                        <div className={`support-ticker-item ${tickerStatus}`}>
                            <i className={`bi ${supportTexts[currentSupportIndex].icon}`}></i>
                            <span>
                                <strong>{supportTexts[currentSupportIndex].bold}</strong> {supportTexts[currentSupportIndex].text}
                            </span>
                        </div>
                    </div>

                    <div className="hero-mobile-actions">
                        <Link to="/packages" className="btn-modern btn-solid-green">View Our Packages</Link>
                    </div>

                    <div className="mobile-slideshow-dots" style={{
                        display: 'none',
                        justifyContent: 'center',
                        gap: '8px',
                        marginTop: '25px',
                        zIndex: 100,
                        position: 'relative'
                    }}>
                        {mobileImages.map((_, idx) => (
                            <div 
                                key={idx} 
                                onClick={() => setCurrentSlide(idx)}
                                style={{
                                    width: idx === currentSlide ? '24px' : '8px',
                                    height: '8px',
                                    borderRadius: '4px',
                                    background: idx === currentSlide ? 'var(--primary-green)' : 'rgba(255,255,255,0.4)',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer'
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="hero-bottom-icons">
                <div className="hero-icon-circle" title="Volunteer Experiences">
                    <i className="fa-solid fa-hand-holding-heart"></i>
                </div>
                <div className="hero-icon-circle" title="Local Experiences">
                    <i className="fa-solid fa-compass"></i>
                </div>
                <div className="hero-icon-circle" title="Pristine Beaches">
                    <i className="fa-solid fa-umbrella-beach"></i>
                </div>
                <div className="hero-icon-circle" title="Memorable Captures">
                    <i className="fa-solid fa-camera"></i>
                </div>
            </div>
        </section>
    </div>
    );
};

export default Hero;
