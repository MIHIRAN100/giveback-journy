import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { tourPackages as staticTourPackages } from '../data/tours';
import { useCurrency } from '../context/CurrencyContext';
import { useProducts } from '../hooks/useProducts';
import BannerSnowfall from './BannerSnowfall';
import cardLogo from '../assets/WhatsApp_Image_2026-07-27_at_11.04.19-removebg-preview.png';

export const TourCard = ({ pkg, isExactMatch, isRecommendation }) => {
    const location = useLocation();
    const isPackagesPage = location.pathname.includes('/packages');
    const { currency, currencies } = useCurrency();
    const currentCurrency = currencies[currency] || currencies.USD;
    const symbol = currentCurrency.symbol + (currency === 'LKR' ? ' ' : '');
    const rate = currentCurrency.rate;

    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const slideImages = [];
    if (pkg.routeMap) slideImages.push(pkg.routeMap);
    if (pkg.image && !slideImages.includes(pkg.image)) slideImages.push(pkg.image);
    (pkg.itinerary || []).forEach(day => {
        if (day.image && !slideImages.includes(day.image)) slideImages.push(day.image);
    });
    if (slideImages.length === 1) slideImages.push(pkg.image || pkg.routeMap);

    const nextImage = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev + 1) % slideImages.length);
    };

    const prevImage = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev === 0 ? slideImages.length - 1 : prev - 1));
    };

    const getPriceVal = () => {
        const basePriceVal = parseInt(pkg.price.replace('$', '').replace(',', ''));
        if (pkg.id === 1) return 840;
        if (pkg.id === 2) return 600;
        return basePriceVal;
    };

    const getDiscountFactor = () => {
        const factors = [0.65, 0.75, 0.8, 0.7, 0.85];
        return factors[pkg.id % factors.length];
    };

    const originalPrice = Math.floor(getPriceVal() / getDiscountFactor());
    const discountPercent = Math.round((1 - getPriceVal() / originalPrice) * 100);

    const convertedPrice = Math.round(getPriceVal() * rate);
    const formattedPriceVal = convertedPrice.toLocaleString();

    const convertedOriginalPrice = Math.round(originalPrice * rate);
    const formattedOriginalPrice = `${symbol}${convertedOriginalPrice.toLocaleString()}`;

    // Days & nights
    const daysNum = parseInt(pkg.days);
    const nightsNum = daysNum > 1 ? daysNum - 1 : 0;

    // Determine category & location from tour data
    const getCategory = () => {
        if (pkg.isVolunteer) return 'Volunteering & Impact';
        return 'Tours';
    };

    const getLocation = () => {
        if (pkg.location) return pkg.location;
        const name = (pkg.name + ' ' + pkg.description).toLowerCase();
        if (name.includes('kandy')) return 'Kandy';
        if (name.includes('galle')) return 'Galle';
        if (name.includes('ella')) return 'Ella';
        if (name.includes('sigiriya') || name.includes('dambulla')) return 'Dambulla';
        if (name.includes('yala')) return 'Yala';
        if (name.includes('kitulgala')) return 'Kitulgala';
        if (name.includes('sinharaja')) return 'Sinharaja';
        return 'Sri Lanka';
    };

    // Generate booking popularity text
    const getBookingInfo = () => {
        if (pkg.rating >= 5.0) return 'New Activity';
        const booked = Math.floor(pkg.rating * 20 + pkg.id * 7);
        if (booked > 80) return `${Math.floor(booked / 10) * 10}+ booked`;
        return null;
    };

    const reviewCount = pkg.reviews ? pkg.reviews.length : Math.floor(pkg.rating * 3);

    return (
        <Link to={pkg.isVolunteer ? `/volunteer-program/real-sri-lanka-experience` : `/package/${pkg.id}`} className={`package-card gyg-card ${isExactMatch ? 'exact-match' : ''} ${isRecommendation ? 'recommendation-card' : ''}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="gyg-card-img-wrapper" style={{ position: 'relative' }}>
                <img src={slideImages[currentImageIndex]} alt={pkg.name} className="gyg-card-img" />
                
                {slideImages.length > 1 && (
                    <>
                        <button 
                            onClick={prevImage} 
                            style={{ position: 'absolute', top: '50%', left: '10px', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.7)', color: '#000', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="bi bi-chevron-left" style={{ fontSize: '14px', strokeWidth: '1px' }}></i>
                        </button>
                        <button 
                            onClick={nextImage} 
                            style={{ position: 'absolute', top: '50%', right: '10px', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.7)', color: '#000', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="bi bi-chevron-right" style={{ fontSize: '14px', strokeWidth: '1px' }}></i>
                        </button>
                        
                        <div style={{ position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px', zIndex: 20 }}>
                            {slideImages.map((_, idx) => (
                                <div 
                                    key={idx} 
                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentImageIndex(idx); }} 
                                    style={{ width: '8px', height: '8px', borderRadius: '50%', background: currentImageIndex === idx ? '#fff' : 'rgba(255,255,255,0.5)', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} 
                                />
                            ))}
                        </div>
                    </>
                )}
                
                {/* Small Logo Badge on Left Bottom Corner (Only on Tour Packages page) */}
                {isPackagesPage && (
                    <div style={{
                        position: 'absolute',
                        bottom: '10px',
                        left: '10px',
                        zIndex: 10,
                        background: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none'
                    }}>
                        <img 
                            src={cardLogo} 
                            alt="Logo" 
                            style={{ height: '24px', width: 'auto', display: 'block', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }} 
                        />
                    </div>
                )}

                {pkg.name.includes('Breathe Sri Lanka') && (
                    <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'var(--primary-green)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', zIndex: 10, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                        Volunteer Combined
                    </div>
                )}
                {/* Days / Nights badge */}
                <div className="gyg-days-badge">
                    <span className="gyg-days-num">{daysNum}</span>
                    <span className="gyg-days-label">Days</span>
                    {nightsNum > 0 && (
                        <>
                            <span className="gyg-days-divider"></span>
                            <span className="gyg-days-num">{nightsNum}</span>
                            <span className="gyg-days-label">Nights</span>
                        </>
                    )}
                </div>
                {/* Discount badge */}
                {discountPercent > 0 && (
                    <div className="gyg-discount-badge" style={pkg.name.includes('Breathe Sri Lanka') ? { top: '44px', left: '10px' } : {}}>
                        -{discountPercent}%
                    </div>
                )}
            </div>
            <div className="gyg-card-body">
                {/* Category • Location */}
                <div className="gyg-card-category">
                    {getCategory()} • {getLocation()}
                </div>

                {/* Title */}
                <h3 className="gyg-card-title">{pkg.name}</h3>

                {/* Meta tags */}
                <div className="gyg-card-meta">
                    <span className="gyg-meta-tag">Book now for tomorrow</span>
                    <span className="gyg-meta-tag">{pkg.days.includes('Day') ? pkg.days : `${pkg.days.split(' ')[0]}-day tour`}</span>
                </div>

                {/* Rating row */}
                <div className="gyg-card-rating-row">
                    <span className="gyg-star">★</span>
                    <span className="gyg-rating-score">{pkg.rating}</span>
                    <span className="gyg-rating-count">({reviewCount})</span>
                    {getBookingInfo() && (
                        <>
                            <span className="gyg-rating-dot">·</span>
                            <span className="gyg-booking-info">{getBookingInfo()}</span>
                        </>
                    )}
                </div>

                {/* Premium Price Box (styled like requested image) */}
                <div className="tour-price-box-wrapper">
                    <div className="tour-price-box-top">
                        <div className="tour-price-box-left">
                            <div className="tour-price-duration-label">{pkg.days.split(' / ')[0]} from ({currency})</div>
                            <div className="tour-price-amount-container">
                                <span className="tour-price-symbol">{symbol}</span>
                                <span className="tour-price-value">{formattedPriceVal}</span>
                            </div>
                            <div className="tour-price-twin-share">Per person (all-inclusive)</div>
                        </div>
                        
                        <div className="tour-price-box-divider"></div>
                        
                        <div className="tour-price-box-right">
                            <div className="tour-price-valued-label">Regular Price</div>
                            <div className="tour-price-valued-amount">{formattedOriginalPrice}</div>
                            <span className="tour-price-save-badge">SAVE {discountPercent}%</span>
                        </div>
                    </div>
                    
                    <div className="tour-price-box-bottom">
                        <i className="bi bi-sliders" style={{ color: '#3B7FBA' }}></i>
                        <span>Free Itinerary Customization</span>
                    </div>

                    {/* Promo deal banner below price box */}
                    <div className="tour-promo-banner">
                        <div className="tour-promo-icon-circle" style={{ backgroundColor: '#3B7FBA' }}>
                            <i className="bi bi-car-front-fill"></i>
                        </div>
                        <span>Local Driver & Private Vehicle Included</span>
                    </div>
                </div>
            </div>
        </Link>
    );
};

const PromoCountdownBanner = () => {
    const targetDate = new Date('2026-12-15T23:59:59').getTime();
    const [timeLeft, setTimeLeft] = React.useState({ days: 155, hours: 12, minutes: 30, seconds: 0 });

    React.useEffect(() => {
        const updateTimer = () => {
            const now = new Date().getTime();
            const difference = targetDate - now;
            if (difference > 0) {
                const days = Math.floor(difference / (1000 * 60 * 60 * 24));
                const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((difference % (1000 * 60)) / 1000);
                setTimeLeft({ days, hours, minutes, seconds });
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000); // update every second
        return () => clearInterval(interval);
    }, [targetDate]);

    return (
        <div className="promo-countdown-banner" style={{
            background: 'linear-gradient(135deg, #3b7fba 0%, #24527a 100%)',
            border: '1px solid rgba(186, 230, 253, 0.55)',
            borderRadius: '20px',
            padding: '16px 28px',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '30px',
            boxShadow: '0 10px 30px rgba(59, 127, 186, 0.15), inset 0 0 22px rgba(224, 242, 254, 0.22)',
            fontFamily: 'inherit',
            flexWrap: 'wrap',
            gap: '15px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Falling snow animation */}
            <BannerSnowfall />
            <style>
                {`
                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
                @media (max-width: 992px) {
                    .promo-countdown-banner {
                        flex-direction: column !important;
                        text-align: center !important;
                        align-items: center !important;
                        padding: 16px !important;
                    }
                    .promo-countdown-banner .banner-middle {
                        margin: 6px 0 !important;
                        flex-wrap: wrap !important;
                        justify-content: center !important;
                    }
                    .promo-countdown-banner .banner-right {
                        align-items: center !important;
                        text-align: center !important;
                    }
                }
                @media (max-width: 768px) {
                    .promo-countdown-banner {
                        padding: 13px 14px !important;
                        border-radius: 14px !important;
                        gap: 8px !important;
                        margin-bottom: 14px !important;
                    }
                    .promo-countdown-banner h2 {
                        font-size: 1.05rem !important;
                        gap: 6px !important;
                    }
                    .promo-countdown-banner h2 svg {
                        width: 18px !important;
                        height: 18px !important;
                    }
                    .promo-countdown-banner .banner-middle {
                        margin: 2px 0 !important;
                        padding: 6px 12px !important;
                        border-radius: 12px !important;
                        gap: 10px !important;
                        width: 100%;
                        box-sizing: border-box;
                        flex-wrap: nowrap !important;
                    }
                    .promo-countdown-banner .banner-save-amt {
                        font-size: 1rem !important;
                    }
                    .promo-countdown-banner .banner-timer-num {
                        font-size: 0.92rem !important;
                    }
                    .promo-countdown-banner .banner-timer-col {
                        min-width: 24px !important;
                    }
                    .promo-countdown-banner .banner-timer-wrap {
                        gap: 6px !important;
                    }
                    .promo-countdown-banner .banner-right {
                        flex-direction: row !important;
                        gap: 8px !important;
                        align-items: baseline !important;
                    }
                    .promo-countdown-banner .banner-end-date {
                        font-size: 0.76rem !important;
                    }
                }
                `}
            </style>
            
            {/* Left side: Heading */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', position: 'relative', zIndex: 1 }}>
                    <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.3px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                            <path d="M5 17C5 11 9 5 14 4C16 3.5 18 5 19 7C17 7 15.5 8 15 10L17 17H5Z" fill="#dc2626"/>
                            <rect x="4" y="16" width="14" height="3.5" rx="1.75" fill="#ffffff"/>
                            <circle cx="19.5" cy="7.5" r="2" fill="#ffffff"/>
                        </svg>
                        <span>Merry, Save, <span style={{ color: '#8cd2ff' }}>GO!</span></span>
                    </h2>
            </div>

            {/* Middle: Pill Countdown */}
            <div className="banner-middle" style={{
                background: 'white',
                borderRadius: '50px',
                padding: '8px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                color: '#111',
                boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
                position: 'relative',
                zIndex: 1
            }}>
                {/* Save info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>SAVE</span>
                        <span className="banner-save-amt" style={{ fontSize: '1.25rem', fontWeight: 900, color: '#111' }}>$150</span>
                        <span style={{ fontSize: '0.55rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>PER PERSON</span>
                    </div>
                    {/* Tag badge */}
                    <div style={{
                        background: '#3b7fba',
                        color: 'white',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '0.85rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}>
                        <i className="bi bi-tag-fill" style={{ fontSize: '0.85rem' }}></i>
                        <span>1</span>
                    </div>
                </div>

                {/* Vertical Divider */}
                <div style={{ height: '30px', borderLeft: '1px solid #e0e0e0' }}></div>

                {/* Timer block */}
                <div className="banner-timer-wrap" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="banner-timer-col" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '32px' }}>
                        <span className="banner-timer-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111', lineHeight: 1.1 }}>{timeLeft.days}</span>
                        <span style={{ fontSize: '0.52rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px' }}>DAYS</span>
                    </div>
                    <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#3b7fba', animation: 'blink 1s infinite', alignSelf: 'flex-start', marginTop: '-2px' }}>:</span>
                    <div className="banner-timer-col" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '32px' }}>
                        <span className="banner-timer-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111', lineHeight: 1.1 }}>{timeLeft.hours}</span>
                        <span style={{ fontSize: '0.52rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px' }}>HOURS</span>
                    </div>
                    <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#3b7fba', animation: 'blink 1s infinite', alignSelf: 'flex-start', marginTop: '-2px' }}>:</span>
                    <div className="banner-timer-col" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '32px' }}>
                        <span className="banner-timer-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111', lineHeight: 1.1 }}>{timeLeft.minutes}</span>
                        <span style={{ fontSize: '0.52rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px' }}>MINS</span>
                    </div>
                    <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#3b7fba', animation: 'blink 1s infinite', alignSelf: 'flex-start', marginTop: '-2px' }}>:</span>
                    <div className="banner-timer-col" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '32px' }}>
                        <span className="banner-timer-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#111', lineHeight: 1.1 }}>{timeLeft.seconds}</span>
                        <span style={{ fontSize: '0.52rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px' }}>SECS</span>
                    </div>
                </div>
            </div>

            {/* Right side: Drop Info */}
            <div className="banner-right" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', fontFamily: 'inherit', position: 'relative', zIndex: 1 }}>
                <span className="banner-end-date" style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.1px' }}>Christmas Offer Ends 25 Dec</span>
                <span style={{ fontSize: '0.62rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>T&Cs apply.*</span>
            </div>
        </div>
    );
};

const TourPackages = ({ searchTerm }) => {
    const { products: dbProducts, loading } = useProducts('tour');
    
    // Map DB products to match the static package structure
    const mappedDbProducts = (dbProducts || []).map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.short_description || p.full_description || '',
        price: p.price ? `$${p.price.toLocaleString()}` : '$0',
        days: p.duration ? p.duration.split(' ')[0] : '1',
        isVolunteer: false,
        location: p.location || '',
        category: p.product_type,
        image: p.featured_image || '',
        ...p.details
    }));
    
    const allPackages = [...staticTourPackages, ...mappedDbProducts];

    const [filterCategory, setFilterCategory] = React.useState('all');

    // Sidebar Filter States
    const [minDuration, setMinDuration] = React.useState('any');
    const [maxDuration, setMaxDuration] = React.useState('any');
    const [minPrice, setMinPrice] = React.useState('');
    const [maxPrice, setMaxPrice] = React.useState('');
    const [tripsOnSale, setTripsOnSale] = React.useState(false);
    const [saleNowOn, setSaleNowOn] = React.useState(false);
    const [earlyBird, setEarlyBird] = React.useState(false);
    const [minRating, setMinRating] = React.useState('any');
    const [intensityEasy, setIntensityEasy] = React.useState(false);
    const [intensityModerate, setIntensityModerate] = React.useState(false);
    const [intensityChallenging, setIntensityChallenging] = React.useState(false);

    // Expandable sections
    const [durationExpanded, setDurationExpanded] = React.useState(true);
    const [priceExpanded, setPriceExpanded] = React.useState(true);
    const [dealsExpanded, setDealsExpanded] = React.useState(true);
    const [intensityExpanded, setIntensityExpanded] = React.useState(true);
    const [ratingExpanded, setRatingExpanded] = React.useState(true);
    const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

    const activeSidebarFilterCount = [
        minDuration !== 'any',
        maxDuration !== 'any',
        Boolean(minPrice),
        Boolean(maxPrice),
        tripsOnSale,
        saleNowOn,
        earlyBird,
        minRating !== 'any',
        intensityEasy,
        intensityModerate,
        intensityChallenging,
    ].filter(Boolean).length;

    const handleReset = () => {
        setFilterCategory('all');
        setMinDuration('any');
        setMaxDuration('any');
        setMinPrice('');
        setMaxPrice('');
        setTripsOnSale(false);
        setSaleNowOn(false);
        setEarlyBird(false);
        setMinRating('any');
        setIntensityEasy(false);
        setIntensityModerate(false);
        setIntensityChallenging(false);
    };

    // Check if the searchTerm is an exact match
    const searchLower = (searchTerm || "").toLowerCase();
    const exactMatch = searchLower.length > 2 
        ? allPackages.find(pkg => pkg.name.toLowerCase().includes(searchLower))
        : null;

    const filteredPackages = allPackages.filter(pkg => {
        // Search Filter
        const searchWords = searchLower.split(' ').filter(w => w.length > 0);
        const searchMatch = searchWords.every(word => {
            const inName = pkg.name.toLowerCase().includes(word);
            const inDesc = pkg.description.toLowerCase().includes(word);
            return inName || inDesc;
        });

        if (!searchMatch) return false;

        // Duration Filter
        const days = parseInt(pkg.days);
        if (minDuration !== 'any' && days < parseInt(minDuration)) return false;
        if (maxDuration !== 'any' && days > parseInt(maxDuration)) return false;

        // Price Filter
        const getPriceVal = () => {
            const basePriceVal = parseInt(pkg.price.replace('$', '').replace(',', ''));
            if (pkg.id === 1) return 840;
            if (pkg.id === 2) return 600;
            return basePriceVal;
        };
        const priceVal = getPriceVal();
        if (minPrice && priceVal < parseInt(minPrice)) return false;
        if (maxPrice && priceVal > parseInt(maxPrice)) return false;

        // Deals Filter
        const getDiscountFactor = () => {
            const factors = [0.65, 0.75, 0.8, 0.7, 0.85];
            return factors[pkg.id % factors.length];
        };
        const originalPrice = Math.floor(priceVal / getDiscountFactor());
        const discountPercent = Math.round((1 - priceVal / originalPrice) * 100);

        if (tripsOnSale && discountPercent <= 20) return false;
        if (saleNowOn && pkg.id !== 6 && pkg.id % 2 !== 0) return false;
        if (earlyBird && pkg.rating < 4.8) return false;

        // Review Rating Filter
        if (minRating !== 'any' && pkg.rating < parseFloat(minRating)) return false;

        // Physical Intensity Filter
        const intensity = pkg.physicalIntensity || 2;
        const isEasy = intensity <= 2;
        const isModerate = intensity === 3 || intensity === 4;
        const isChallenging = intensity === 5;
        const hasIntensityFilter = intensityEasy || intensityModerate || intensityChallenging;
        if (hasIntensityFilter) {
            if (intensityEasy && isEasy) {
                // match
            } else if (intensityModerate && isModerate) {
                // match
            } else if (intensityChallenging && isChallenging) {
                // match
            } else {
                return false;
            }
        }

        // Category Filter
        const tags = (pkg.name + pkg.description + (pkg.tags ? pkg.tags.join(' ') : '')).toLowerCase();
        if (filterCategory === 'wildlife' && !tags.includes('wild') && !tags.includes('nature') && !tags.includes('safari') && !tags.includes('elephant') && !tags.includes('leopard')) return false;
        if (filterCategory === 'cultural' && !tags.includes('temple') && !tags.includes('ancient') && !tags.includes('cultural') && !tags.includes('history') && !tags.includes('heritage')) return false;
        if (filterCategory === 'beach' && !tags.includes('beach') && !tags.includes('coast') && !tags.includes('shore') && !tags.includes('surf')) return false;
        if (filterCategory === 'adventure' && !tags.includes('hike') && !tags.includes('trek') && !tags.includes('mountain') && !tags.includes('adventure') && !tags.includes('rafting') && !tags.includes('rainforest') && !tags.includes('peak')) return false;
        if (filterCategory === 'volunteer' && !tags.includes('volunteer') && !tags.includes('impact') && !tags.includes('giveback') && !tags.includes('meaningful')) return false;

        return true;
    });

    const otherPackages = filteredPackages.filter(pkg => pkg.id !== (exactMatch ? exactMatch.id : null));

    return (
        <section className="premium-filter-section" id="tours">
            <style>
                {`
                .premium-filter-section {
                    padding-top: 70px !important;
                }
                .premium-filter-header {
                    margin-top: 15px;
                    margin-bottom: 35px;
                }
                .tours-page-layout {
                    display: grid;
                    grid-template-columns: 280px 1fr;
                    gap: 30px;
                    align-items: start;
                    margin-top: 40px;
                    max-width: 1400px;
                    margin-left: auto;
                    margin-right: auto;
                }
                .tours-sidebar {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                    position: sticky;
                    top: 110px;
                    z-index: 90;
                }
                .tours-listing-content {
                    flex: 1;
                }
                .tours-listing-content .packages-grid {
                    grid-template-columns: repeat(3, 1fr) !important;
                    width: 100% !important;
                    margin: 0 !important;
                    gap: 25px !important;
                }
                .mobile-filter-toggle-bar {
                    display: none;
                }
                .mobile-apply-filters-btn {
                    display: none;
                }
                @media (max-width: 1200px) {
                    .tours-listing-content .packages-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }
                @media (max-width: 992px) {
                    .mobile-filter-toggle-bar {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 10px;
                        margin: 0 0 12px;
                    }
                    .mobile-filter-toggle-btn {
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        padding: 8px 14px;
                        border-radius: 999px;
                        background: #ffffff;
                        border: 1.5px solid #cbd5e1;
                        color: #0f172a;
                        font-size: 0.8rem;
                        font-weight: 700;
                        cursor: pointer;
                        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
                    }
                    .mobile-filter-toggle-btn.has-active {
                        border-color: #3b7fba;
                        color: #245a8d;
                        background: #eff6ff;
                    }
                    .mobile-filter-badge {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        min-width: 18px;
                        height: 18px;
                        padding: 0 5px;
                        border-radius: 999px;
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        color: #ffffff;
                        font-size: 0.68rem;
                        font-weight: 800;
                    }
                    .tours-page-layout {
                        grid-template-columns: 1fr !important;
                        gap: 14px !important;
                        margin-top: 8px !important;
                    }
                    .tours-sidebar {
                        position: static !important;
                        display: none !important;
                        gap: 10px !important;
                    }
                    .tours-sidebar.mobile-open {
                        display: flex !important;
                    }
                    .mobile-apply-filters-btn {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        width: 100%;
                        padding: 11px 16px;
                        border-radius: 12px;
                        border: none;
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        color: #ffffff;
                        font-size: 0.85rem;
                        font-weight: 700;
                        cursor: pointer;
                        box-shadow: 0 6px 16px rgba(59, 127, 186, 0.28);
                    }
                }
                @media (max-width: 768px) {
                    section.premium-filter-section {
                        padding: 22px 14px 30px !important;
                    }
                    .premium-filter-header {
                        margin: 0 0 14px !important;
                    }
                    .premium-filter-header h1 {
                        font-size: 1.32rem !important;
                        line-height: 1.22 !important;
                        margin-bottom: 6px !important;
                    }
                    .premium-filter-header p {
                        font-size: 0.8rem !important;
                        line-height: 1.48 !important;
                    }
                    .premium-filter-underline {
                        width: 68px !important;
                        height: 3px !important;
                        margin-top: 10px !important;
                    }
                    .results-meta {
                        font-size: 0.78rem !important;
                        margin-bottom: 10px !important;
                    }
                    .premium-filter-bar {
                        gap: 7px !important;
                        padding: 2px 0 8px !important;
                        margin-bottom: 12px !important;
                    }
                    .premium-filter-bar .filter-pill {
                        padding: 6px 12px !important;
                        font-size: 0.74rem !important;
                    }
                    .premium-filter-bar .filter-pill.active {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%) !important;
                        border-color: transparent !important;
                        color: #ffffff !important;
                        box-shadow: 0 4px 12px rgba(59, 127, 186, 0.3) !important;
                    }
                    .tours-sidebar > div {
                        padding: 13px 14px !important;
                        border-radius: 12px !important;
                    }
                    .tours-listing-content .packages-grid {
                        gap: 14px !important;
                    }
                    .tours-listing-content .package-card {
                        border-radius: 16px !important;
                    }
                    .tours-listing-content .gyg-card-img-wrapper {
                        height: 170px !important;
                    }
                    .tours-listing-content .gyg-days-badge,
                    .tours-listing-content .gyg-discount-badge {
                        padding: 3px 8px !important;
                        font-size: 0.66rem !important;
                    }
                    .tours-listing-content .gyg-card-body {
                        padding: 12px 13px 13px !important;
                        gap: 6px !important;
                    }
                    .tours-listing-content .gyg-card-category {
                        font-size: 0.68rem !important;
                    }
                    .tours-listing-content .gyg-card-title {
                        font-size: 0.96rem !important;
                        line-height: 1.26 !important;
                        margin: 0 !important;
                    }
                    .tours-listing-content .gyg-meta-tag {
                        font-size: 0.67rem !important;
                        padding: 2px 7px !important;
                    }
                    .tours-listing-content .gyg-card-rating-row {
                        font-size: 0.76rem !important;
                    }
                    .tours-listing-content .tour-price-box-wrapper {
                        margin-top: 4px !important;
                    }
                    .tours-listing-content .tour-price-box-top {
                        padding: 9px 11px !important;
                    }
                    .tours-listing-content .tour-price-duration-label,
                    .tours-listing-content .tour-price-twin-share,
                    .tours-listing-content .tour-price-valued-label {
                        font-size: 0.66rem !important;
                    }
                    .tours-listing-content .tour-price-symbol {
                        font-size: 0.85rem !important;
                    }
                    .tours-listing-content .tour-price-value {
                        font-size: 1.18rem !important;
                    }
                    .tours-listing-content .tour-price-valued-amount {
                        font-size: 0.8rem !important;
                    }
                    .tours-listing-content .tour-price-save-badge {
                        font-size: 0.6rem !important;
                        padding: 2px 6px !important;
                    }
                    .tours-listing-content .tour-price-box-bottom {
                        padding: 7px 10px !important;
                        font-size: 0.72rem !important;
                    }
                    .tours-listing-content .tour-promo-banner {
                        padding: 7px 10px !important;
                        font-size: 0.72rem !important;
                        gap: 7px !important;
                    }
                    .tours-listing-content .tour-promo-icon-circle {
                        width: 22px !important;
                        height: 22px !important;
                        font-size: 0.68rem !important;
                    }
                }
                @media (max-width: 600px) {
                    .tours-listing-content .packages-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
                `}
            </style>
            <div className="premium-filter-header">
                <h1>All Sri Lanka Tours & Meaningful Experiences in 2026</h1>
                <p style={{ color: '#64748b', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
                    Discover handcrafted journeys across Sri Lanka, from wildlife safaris and misty tea hills to cultural heritage and coastal escapes.
                </p>
                <div className="premium-filter-underline" style={{ width: '140px', height: '4px', background: '#3b7fba', borderRadius: '4px', margin: '14px auto 0' }} />
            </div>

            {/* Results Meta Info */}
            <div className="results-meta">
                <span className="results-count">{filteredPackages.length} {filteredPackages.length === 1 ? 'Journey' : 'Journeys'} found in Sri Lanka</span>
                <div className="sort-dropdown">
                    Sort by: Featured <i className="fa-solid fa-chevron-down" style={{fontSize: '0.7rem'}}></i>
                </div>
            </div>

            {/* Premium Pill Filter Bar */}
            <div className="premium-filter-bar">
                {/* Interest Filters */}
                <button 
                    onClick={() => setFilterCategory('all')}
                    className={`filter-pill ${filterCategory === 'all' ? 'active' : ''}`}
                >
                    All Tours
                </button>

                <button 
                    onClick={() => setFilterCategory('wildlife')}
                    className={`filter-pill ${filterCategory === 'wildlife' ? 'active' : ''}`}
                >
                    Wildlife Safaris
                </button>

                <button 
                    onClick={() => setFilterCategory('cultural')}
                    className={`filter-pill ${filterCategory === 'cultural' ? 'active' : ''}`}
                >
                    Cultural Heritage
                </button>

                <button 
                    onClick={() => setFilterCategory('beach')}
                    className={`filter-pill ${filterCategory === 'beach' ? 'active' : ''}`}
                >
                    Beach & Surf
                </button>

                <button 
                    onClick={() => setFilterCategory('adventure')}
                    className={`filter-pill ${filterCategory === 'adventure' ? 'active' : ''}`}
                >
                    Nature & Adventure
                </button>



                <button 
                    onClick={handleReset}
                    className="filter-pill"
                    style={{marginLeft: 'auto'}}
                >
                    Reset
                </button>
            </div>

            {/* Promo Countdown Banner */}
            <PromoCountdownBanner />

            {/* Mobile Collapsible Filter Trigger Bar */}
            <div className="mobile-filter-toggle-bar">
                <button
                    type="button"
                    className={`mobile-filter-toggle-btn ${activeSidebarFilterCount > 0 ? 'has-active' : ''}`}
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                >
                    <i className="bi bi-sliders"></i>
                    <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
                    {activeSidebarFilterCount > 0 && (
                        <span className="mobile-filter-badge">{activeSidebarFilterCount}</span>
                    )}
                    <i className={`bi bi-chevron-${mobileFiltersOpen ? 'up' : 'down'}`} style={{ fontSize: '0.72rem' }}></i>
                </button>
                {activeSidebarFilterCount > 0 && (
                    <button
                        type="button"
                        onClick={handleReset}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#3b7fba',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            padding: '6px 8px'
                        }}
                    >
                        Clear all
                    </button>
                )}
            </div>

            {/* MAIN LAYOUT: Sidebar Filters + Tour Listings */}
            <div className="tours-page-layout">
                
                {/* Left Column: Sidebar Filters */}
                <aside className={`tours-sidebar ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
                    
                    {/* Duration Filter Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        border: '1px solid rgba(0,0,0,0.06)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: durationExpanded ? '15px' : '0'
                    }}>
                        <div 
                            onClick={() => setDurationExpanded(!durationExpanded)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        >
                            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111', fontFamily: 'inherit' }}>Duration</span>
                            <i className={`bi bi-chevron-${durationExpanded ? 'up' : 'down'}`} style={{ color: '#666' }}></i>
                        </div>
                        {durationExpanded && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', display: 'block', marginBottom: '4px' }}>Min</label>
                                    <select 
                                        value={minDuration} 
                                        onChange={(e) => setMinDuration(e.target.value)}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.85rem', fontWeight: 600, outline: 'none', background: 'white' }}
                                    >
                                        <option value="any">Any</option>
                                        <option value="1">1 Day</option>
                                        <option value="2">2 Days</option>
                                        <option value="3">3 Days</option>
                                        <option value="5">5 Days</option>
                                        <option value="7">7 Days</option>
                                        <option value="10">10 Days</option>
                                    </select>
                                </div>
                                <span style={{ color: '#888', fontSize: '0.85rem', marginTop: '20px' }}>to</span>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', display: 'block', marginBottom: '4px' }}>Max</label>
                                    <select 
                                        value={maxDuration} 
                                        onChange={(e) => setMaxDuration(e.target.value)}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.85rem', fontWeight: 600, outline: 'none', background: 'white' }}
                                    >
                                        <option value="any">Any</option>
                                        <option value="1">1 Day</option>
                                        <option value="2">2 Days</option>
                                        <option value="3">3 Days</option>
                                        <option value="5">5 Days</option>
                                        <option value="7">7 Days</option>
                                        <option value="10">10 Days</option>
                                        <option value="15">15 Days</option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Price Filter Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        border: '1px solid rgba(0,0,0,0.06)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: priceExpanded ? '15px' : '0'
                    }}>
                        <div 
                            onClick={() => setPriceExpanded(!priceExpanded)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        >
                            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111', fontFamily: 'inherit' }}>Price</span>
                            <i className={`bi bi-chevron-${priceExpanded ? 'up' : 'down'}`} style={{ color: '#666' }}></i>
                        </div>
                        {priceExpanded && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                                <div style={{ flex: 1, position: 'relative' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', display: 'block', marginBottom: '4px' }}>Min</label>
                                    <span style={{ position: 'absolute', left: '12px', bottom: '9px', fontSize: '0.85rem', color: '#666', fontWeight: 600 }}>$</span>
                                    <input 
                                        type="number" 
                                        value={minPrice} 
                                        onChange={(e) => setMinPrice(e.target.value)}
                                        placeholder="Min" 
                                        style={{ width: '100%', padding: '8px 12px 8px 24px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.85rem', fontWeight: 600, outline: 'none', boxSizing: 'border-box' }}
                                    />
                                </div>
                                <span style={{ color: '#888', fontSize: '0.85rem', marginTop: '20px' }}>to</span>
                                <div style={{ flex: 1, position: 'relative' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', display: 'block', marginBottom: '4px' }}>Max</label>
                                    <span style={{ position: 'absolute', left: '12px', bottom: '9px', fontSize: '0.85rem', color: '#666', fontWeight: 600 }}>$</span>
                                    <input 
                                        type="number" 
                                        value={maxPrice} 
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                        placeholder="Max" 
                                        style={{ width: '100%', padding: '8px 12px 8px 24px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.85rem', fontWeight: 600, outline: 'none', boxSizing: 'border-box' }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Travel Deals Filter Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        border: '1px solid rgba(0,0,0,0.06)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: dealsExpanded ? '15px' : '0'
                    }}>
                        <div 
                            onClick={() => setDealsExpanded(!dealsExpanded)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        >
                            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111', fontFamily: 'inherit' }}>Special offers</span>
                            <i className={`bi bi-chevron-${dealsExpanded ? 'up' : 'down'}`} style={{ color: '#666' }}></i>
                        </div>
                        {dealsExpanded && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="checkbox" 
                                        checked={tripsOnSale} 
                                        onChange={(e) => setTripsOnSale(e.target.checked)}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Trips on sale
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="checkbox" 
                                        checked={saleNowOn} 
                                        onChange={(e) => setSaleNowOn(e.target.checked)}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Sale now on
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="checkbox" 
                                        checked={earlyBird} 
                                        onChange={(e) => setEarlyBird(e.target.checked)}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Early bird
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Physical Intensity Filter Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        border: '1px solid rgba(0,0,0,0.06)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: intensityExpanded ? '15px' : '0'
                    }}>
                        <div 
                            onClick={() => setIntensityExpanded(!intensityExpanded)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        >
                            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111', fontFamily: 'inherit' }}>Physical intensity</span>
                            <i className={`bi bi-chevron-${intensityExpanded ? 'up' : 'down'}`} style={{ color: '#666' }}></i>
                        </div>
                        {intensityExpanded && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="checkbox" 
                                        checked={intensityEasy} 
                                        onChange={(e) => setIntensityEasy(e.target.checked)}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Easy (1-2)
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="checkbox" 
                                        checked={intensityModerate} 
                                        onChange={(e) => setIntensityModerate(e.target.checked)}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Moderate (3-4)
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="checkbox" 
                                        checked={intensityChallenging} 
                                        onChange={(e) => setIntensityChallenging(e.target.checked)}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Challenging (5)
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Review Rating Filter Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        border: '1px solid rgba(0,0,0,0.06)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: ratingExpanded ? '15px' : '0'
                    }}>
                        <div 
                            onClick={() => setRatingExpanded(!ratingExpanded)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        >
                            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111', fontFamily: 'inherit' }}>Review rating</span>
                            <i className={`bi bi-chevron-${ratingExpanded ? 'up' : 'down'}`} style={{ color: '#666' }}></i>
                        </div>
                        {ratingExpanded && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="radio" 
                                        name="ratingFilter"
                                        checked={minRating === 'any'} 
                                        onChange={() => setMinRating('any')}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    Any rating
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="radio" 
                                        name="ratingFilter"
                                        checked={minRating === '4.5'} 
                                        onChange={() => setMinRating('4.5')}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    4.5★ and up
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', color: '#333', cursor: 'pointer', fontWeight: 600 }}>
                                    <input 
                                        type="radio" 
                                        name="ratingFilter"
                                        checked={minRating === '4.8'} 
                                        onChange={() => setMinRating('4.8')}
                                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary-green)' }}
                                    />
                                    4.8★ and up
                                </label>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="mobile-apply-filters-btn"
                        onClick={() => setMobileFiltersOpen(false)}
                    >
                        Show {filteredPackages.length} {filteredPackages.length === 1 ? 'Tour' : 'Tours'}
                    </button>

                </aside>

                {/* Right Column: Tour Grid */}
                <div className="tours-listing-content">
                    <div className="packages-grid">
                        {exactMatch ? (
                            <>
                                <TourCard pkg={exactMatch} isExactMatch={true} />
                                {otherPackages.length > 0 && (
                                    otherPackages.map((pkg) => (
                                        <TourCard key={pkg.id} pkg={pkg} isRecommendation={true} />
                                    ))
                                )}
                            </>
                        ) : (
                            otherPackages.length > 0 ? (
                                otherPackages.map((pkg) => (
                                    <TourCard key={pkg.id} pkg={pkg} />
                                ))
                            ) : (
                                <div style={{gridColumn: '1/-1', textAlign: 'center', padding: '100px 0', opacity: 0.5}}>
                                    <i className="bi bi-search" style={{fontSize: '3rem', marginBottom: '20px', display: 'block'}}></i>
                                    <h3>No tours found matching filters</h3>
                                    <p>Try resetting the filters or adjusting your inputs.</p>
                                    <button className="btn-modern btn-itinerary-toggle" onClick={handleReset} style={{margin: '20px auto'}}>Reset Filters</button>
                                </div>
                            )
                        )}
                    </div>
                </div>

            </div>
        </section>
    );
};

export default TourPackages;
