import React, { useRef } from 'react';

const FeedbackSection = () => {
    const scrollRef = useRef(null);
    
    const testimonials = [
        {
            name: "Charlotte Saunders",
            profile: "British, 19",
            trip: "7-Day Essential Sri Lanka",
            text: "At first I thought this website is a scam because of their cheap prices, but they are more than the best compared to the other companies!",
            rating: 5,
            color: "#e8f5e9" 
        },
        {
            name: "Forrest Dores",
            profile: "German, 22",
            trip: "Southern Sun & Beach Escape",
            text: "The opportunity to explore Sri Lanka is something I have wanted to experience for years now. Thanks to this amazing experience I now have more self confidence and necessary skills.",
            rating: 5,
            color: "#e3f2fd" 
        },
        {
            name: "Emma Robertson",
            profile: "Australian, 20",
            trip: "Sigiriya Nature & Culture Escape",
            text: "Managing a budget while wanting a premium experience was tough until I found this team. They handled every detail perfectly and the heritage sites were so welcoming!",
            rating: 5,
            color: "#fff3e0" 
        },
        {
            name: "Michael Ross",
            profile: "Canadian, 25",
            trip: "Highlands & Southern Coast",
            text: "The safari in Yala was perfectly timed. We avoided the crowds and saw three leopards in one afternoon. Truly a magical experience for any nature lover.",
            rating: 5,
            color: "#f3e5f5" 
        },
        {
            name: "Sofia Martinez",
            profile: "Spanish, 21",
            trip: "7-Day Essential Sri Lanka",
            text: "The heritage tour was so insightful. Learning about the ancient kingdoms made the history come alive. Climbing Sigiriya at sunrise was the highlight of my trip.",
            rating: 5,
            color: "#e0f2f1" 
        },
        {
            name: "Lucas Berger",
            profile: "German, 24",
            trip: "5-Day Mist & Mountains",
            text: "Fast Wi-Fi in the most beautiful places. I worked from Ella for a week and it was the most scenic office I've ever had. Truly productive and peaceful.",
            rating: 5,
            color: "#fbe9e7" 
        },
        {
            name: "Amara & Liam Patel",
            profile: "American, 28 & 30",
            trip: "Breathe Sri Lanka Journey",
            text: "Combining volunteering in local schools with traveling around the coast was the ultimate honeymoon experience. The local team welcomed us like family from day one.",
            rating: 5,
            color: "#fef3c7"
        },
        {
            name: "Henrik Lindqvist",
            profile: "Swedish, 34",
            trip: "3-Day Galle Fort Escape",
            text: "As a solo traveler, safety and seamless transportation were my top concerns. The private driver was punctual, knowledgeable, and gave the best authentic food recommendations!",
            rating: 5,
            color: "#ede9fe"
        },
        {
            name: "Aisha & Fatima Al-Mansoori",
            profile: "Emirati, 26 & 29",
            trip: "Sigiriya & Dambulla Heritage Adventure",
            text: "The cultural depth of the ancient ruins paired with luxury eco-lodges exceeded all expectations. Exceptional hospitality and attention to dietary preferences throughout!",
            rating: 5,
            color: "#ecfdf5"
        },
        {
            name: "Mateo Silva",
            profile: "Brazilian, 27",
            trip: "Kitulgala White Water Rafting",
            text: "Adrenaline overload! The rafting and waterfall rappelling guides were top-notch professionals. If you love adventure and untouched nature, this trip is an absolute must.",
            rating: 5,
            color: "#fff7ed"
        },
        {
            name: "Chloe Dubois",
            profile: "French, 23",
            trip: "Teaching Volunteer Program",
            text: "Teaching English in Kandy was life-changing. The warmth of the children and local villagers filled my heart. I left a piece of my soul in Sri Lanka and will definitely be back!",
            rating: 5,
            color: "#fce7f3"
        }
    ];

    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = scrollRef.current.offsetWidth;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="feedback-section" style={{ background: '#fcfcfc', padding: '100px 5%' }}>
            <div className="feedback-container" style={{ maxWidth: '1400px', margin: '0 auto' }}>
                
                <div className="feedback-header" style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <span className="about-tag">Traveler Experiences</span>
                    <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, marginBottom: '20px', color: '#111' }}>What Our Travelers Say.</h2>
                    <p style={{ maxWidth: '700px', margin: '0 auto', fontSize: '1.1rem', color: '#666' }}>
                        Authentic reviews from our global community of adventurers who explored our tour plans.
                    </p>
                </div>
                
                <div className="feedback-carousel-wrap" style={{ position: 'relative', padding: '0 40px' }}>
                    {/* Navigation Buttons */}
                    <button 
                        className="feedback-nav-btn feedback-nav-left"
                        onClick={() => scroll('left')}
                        aria-label="Previous testimonials"
                        style={{ 
                            position: 'absolute', left: '-10px', top: '50%', transform: 'translateY(-50%)', zIndex: 10,
                            width: '45px', height: '45px', borderRadius: '50%', border: 'none', background: 'white', 
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 25px rgba(0,0,0,0.1)', transition: 'all 0.3s ease'
                        }}
                    >
                        <i className="fa-solid fa-chevron-left"></i>
                    </button>
                    
                    <button 
                        className="feedback-nav-btn feedback-nav-right"
                        onClick={() => scroll('right')}
                        aria-label="Next testimonials"
                        style={{ 
                            position: 'absolute', right: '-10px', top: '50%', transform: 'translateY(-50%)', zIndex: 10,
                            width: '45px', height: '45px', borderRadius: '50%', border: 'none', background: 'white', 
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 25px rgba(0,0,0,0.1)', transition: 'all 0.3s ease'
                        }}
                    >
                        <i className="fa-solid fa-chevron-right"></i>
                    </button>

                        <div 
                            ref={scrollRef}
                            style={{ 
                                display: 'flex', 
                                flexWrap: 'nowrap',
                                gap: '20px', 
                                overflowX: 'auto', 
                                padding: '10px 0 40px 0',
                                msOverflowStyle: 'none',
                                scrollbarWidth: 'none',
                                scrollSnapType: 'x mandatory',
                                width: '100%'
                            }}
                            className="feedback-scroll-row"
                        >
                            {testimonials.map((item, index) => (
                                <div key={index} className="feedback-card">
                                    <div>
                                    {/* Header with Initials Badge */}
                                    <div className="feedback-card-header" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                                        <div className="feedback-avatar" style={{ 
                                            width: '50px', height: '50px', background: item.color, 
                                            color: '#333', borderRadius: '50%', display: 'flex', 
                                            alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                            fontSize: '1.1rem', fontWeight: 800, border: '1px solid rgba(0,0,0,0.05)'
                                        }}>
                                            {getInitials(item.name)}
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <h4 className="feedback-author-name" style={{ margin: '0 0 3px 0', fontSize: '0.95rem', fontWeight: 800, color: '#111' }}>{item.name}</h4>
                                            <div style={{ display: 'flex', gap: '2px', color: 'var(--primary-green)' }}>
                                                {[...Array(item.rating)].map((_, i) => (
                                                    <i key={i} className="fa-solid fa-star feedback-star-icon" style={{ fontSize: '0.7rem' }}></i>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Testimonial Text */}
                                    <p className="feedback-quote" style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#555', margin: '0 0 20px 0' }}>
                                        "{item.text}"
                                    </p>
                                </div>
                                
                                {/* Footer Details */}
                                <div className="feedback-card-footer" style={{ borderTop: '1px solid #f5f5f5', paddingTop: '15px' }}>
                                    <div className="feedback-meta-row" style={{ fontSize: '0.75rem', color: '#888', marginBottom: '4px' }}>
                                        <strong>Profile:</strong> {item.profile}
                                    </div>
                                    <div className="feedback-meta-row" style={{ fontSize: '0.75rem', color: '#888' }}>
                                        <strong>Tour Plan:</strong> <span style={{ color: 'var(--primary-green)', fontWeight: 600 }}>{item.trip}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
            </div>
        </div>
            <style dangerouslySetInnerHTML={{ __html: `
                .feedback-card {
                    flex: 0 0 calc(33.333% - 14px);
                    scroll-snap-align: start;
                    background: white;
                    padding: 30px;
                    border-radius: 28px;
                    border: 1px solid #f1f5f9;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.02);
                    display: flex;
                    flex-direction: column;
                    height: auto;
                    min-height: 280px;
                    justify-content: space-between;
                    box-sizing: border-box;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .feedback-card:hover {
                    transform: translateY(-6px);
                    box-shadow: 0 25px 50px rgba(0,0,0,0.06);
                    border-color: rgba(27, 163, 82, 0.15);
                }

                @media (max-width: 1024px) {
                    .feedback-card {
                        flex: 0 0 calc(50% - 10px);
                        padding: 25px;
                    }
                }

                @media (max-width: 768px) {
                    section.feedback-section {
                        padding: 48px 12px !important;
                    }

                    .feedback-header {
                        margin-bottom: 28px !important;
                    }

                    .feedback-carousel-wrap {
                        padding: 0 !important;
                    }

                    .feedback-nav-btn {
                        width: 30px !important;
                        height: 30px !important;
                        font-size: 0.72rem !important;
                        background: rgba(255, 255, 255, 0.94) !important;
                        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14) !important;
                    }

                    .feedback-nav-left {
                        left: -4px !important;
                    }

                    .feedback-nav-right {
                        right: -4px !important;
                    }

                    .feedback-scroll-row {
                        gap: 10px !important;
                        padding: 8px 2px 24px 2px !important;
                    }

                    .feedback-card {
                        flex: 0 0 calc(50% - 5px) !important;
                        padding: 14px 12px !important;
                        border-radius: 18px !important;
                        min-height: 200px !important;
                        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.04) !important;
                    }

                    .feedback-card-header {
                        gap: 8px !important;
                        margin-bottom: 10px !important;
                    }

                    .feedback-avatar {
                        width: 32px !important;
                        height: 32px !important;
                        font-size: 0.72rem !important;
                    }

                    .feedback-author-name {
                        font-size: 0.78rem !important;
                        line-height: 1.2 !important;
                    }

                    .feedback-star-icon {
                        font-size: 0.58rem !important;
                    }

                    .feedback-quote {
                        font-size: 0.74rem !important;
                        line-height: 1.45 !important;
                        margin: 0 0 12px 0 !important;
                    }

                    .feedback-card-footer {
                        padding-top: 10px !important;
                    }

                    .feedback-meta-row {
                        font-size: 0.66rem !important;
                        line-height: 1.35 !important;
                    }
                }
            `}} />
            </div>
        </section>
    );
};

export default FeedbackSection;
