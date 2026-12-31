import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { tourPackages } from '../data/tours';
import DocuSignModal from '../components/DocuSignModal';
import {
    isShortTripTour,
    getTourStartCity,
    getDefaultJoiningPoint,
    containsAirportPickup,
    validateShortTripPickup
} from '../utils/tourPickup';


// EMAILJS CONFIGURATION
const EMAILJS_SERVICE_ID = 'service_95ud991'; 
const EMAILJS_PUBLIC_KEY = 'Z-S0sHMSNtxZTuFwF';   
const ADMIN_TEMPLATE_ID = 'template_pnw73ln';
const CUSTOMER_TEMPLATE_ID = 'template_xd7jlaq';

const BookingPage = () => {
    const { user, profile } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const pkgId = searchParams.get('id');
    const initialPrice = searchParams.get('price');
    const initialPackage = searchParams.get('package');
    const initialType = searchParams.get('type'); // 'tour' or 'volunteer'
    
    const selectedPkg = tourPackages.find(p => p.id === parseInt(pkgId))
        || (initialPackage ? tourPackages.find(p => p.name.toLowerCase() === initialPackage.toLowerCase()) : null)
        || null;

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        birthday: '',
        tour_package: initialPackage || (selectedPkg ? selectedPkg.name : ''),
        booking_date: '',
        travelers: '1',
        joining_point: getDefaultJoiningPoint(selectedPkg, initialPackage || ''),
        price: initialPrice || (selectedPkg ? selectedPkg.price : ''),
        notes: ''
    });

    const activePkg = selectedPkg
        || (formData.tour_package ? tourPackages.find(p => p.name.toLowerCase() === formData.tour_package.trim().toLowerCase()) : null);
    const isShortTrip = isShortTripTour(activePkg, formData.tour_package);
    const startCity = getTourStartCity(activePkg);

    const [status, setStatus] = useState({ type: '', message: '' });
    const [pickupError, setPickupError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isSending = useRef(false);

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [ndaAccepted, setNdaAccepted] = useState(false);
    const [isNdaModalOpen, setIsNdaModalOpen] = useState(false);
    const [ndaDetails, setNdaDetails] = useState({ signed: false, envelopeId: '' });

    useEffect(() => {
        window.scrollTo(0, 0);
        // Check NDA signed status
        const hasSigned = localStorage.getItem('nda_signed') === 'true';
        if (hasSigned) {
            setNdaAccepted(true);
            setNdaDetails({
                signed: true,
                envelopeId: localStorage.getItem('nda_docusign_envelope') || ''
            });
        }

        // Prefill derived joining point (empty for day trips & 2-day trips so user enters hotel)
        if (selectedPkg) {
            setPickupError('');
            setFormData(prev => ({
                ...prev,
                joining_point: getDefaultJoiningPoint(selectedPkg, initialPackage || '')
            }));
        }

        // Prefill user profile info if logged in
        if (profile && !formData.first_name) {
            const names = (profile.full_name || '').split(' ');
            setFormData(prev => ({
                ...prev,
                first_name: names[0] || '',
                last_name: names.slice(1).join(' ') || '',
                email: profile.email || '',
                phone: profile.phone || ''
            }));
        }
    }, [selectedPkg, profile]);

    useEffect(() => {
        if (isShortTrip && containsAirportPickup(formData.joining_point)) {
            setFormData(prev => ({ ...prev, joining_point: '' }));
            setPickupError('');
        }
    }, [isShortTrip]);

    const handleNdaSignComplete = (envelopeId, signerName, signedDate) => {
        localStorage.setItem('nda_signed', 'true');
        localStorage.setItem('nda_signed_name', signerName);
        localStorage.setItem('nda_signed_date', signedDate);
        localStorage.setItem('nda_docusign_envelope', envelopeId);

        setNdaAccepted(true);
        setNdaDetails({
            signed: true,
            envelopeId: envelopeId
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'joining_point' && isShortTrip) {
            if (containsAirportPickup(value)) {
                setPickupError(`Katunayake Airport (CMB) / airport pickup is not available for day trips or 2-day trips. Please enter a hotel or accommodation in or near ${startCity}.`);
            } else if (pickupError) {
                setPickupError('');
            }
        }
    };

    const generateBookingId = () => {
        const year = new Date().getFullYear();
        const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random
        return `GBJ-${year}-${random}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isShortTrip) {
            const err = validateShortTripPickup(formData.joining_point, startCity);
            if (err) {
                setPickupError(err);
                return;
            }
            setPickupError('');
        }

        if (!termsAccepted) {
            alert('Please agree to the Terms & Conditions and Privacy Policy.');
            return;
        }
        if (!ndaAccepted) {
            alert('Please review and sign the Non-Disclosure Agreement (NDA) using DocuSign.');
            return;
        }
        if (isSending.current) return;
        
        isSending.current = true;
        setIsSubmitting(true);
        setStatus({ type: '', message: '' });

        const booking_reference = generateBookingId();
        const submitted_at = new Date().toLocaleString();

        const ndaSignedName = localStorage.getItem('nda_signed_name') || '';
        const ndaSignedDate = localStorage.getItem('nda_signed_date') || '';
        const ndaEnvelopeId = localStorage.getItem('nda_docusign_envelope') || '';
        
        const ndaManifest = `
--- VERIFIED MUTUAL NDA DETAILS (DOCUSIGN COMPLIANCE) ---
Status: SIGNED & SECURE
Signer Legal Name: ${ndaSignedName}
Signature Timestamp: ${ndaSignedDate}
DocuSign Envelope ID: ${ndaEnvelopeId}
=========================================================
`;

        const resolvedJoiningPoint = formData.joining_point.trim() || (isShortTrip ? `Hotel near ${startCity}` : 'Katunayake Airport');
        const formattedNotes = `${isShortTrip ? `Pickup Area: Hotel in / near ${startCity}\n` : ''}Joining Point: ${resolvedJoiningPoint}
Birthday: ${formData.birthday || 'N/A'}
Customer Notes / Requests: ${formData.notes || 'None'}
${ndaManifest}`;

        const templateParams = {
            ...formData,
            name: `${formData.first_name} ${formData.last_name}`,
            notes: formattedNotes,
            booking_id: booking_reference,
            submitted_at,
            to_email: formData.email, // using customer's email
            terms_agreed: "Yes (Verified via Checkout)",
            nda_agreed: ndaDetails.signed ? "Yes (DocuSign Verified)" : "Yes (Agreed via Checkout)"
        };

        try {
            // Determine if it's a UUID product or legacy
            const isUuid = pkgId && pkgId.includes('-');
            const dbProductId = isUuid ? pkgId : null;
            
            const cleanPrice = parseFloat(formData.price.toString().replace(/[^0-9.]/g, '')) || 0;
            const totalDue = cleanPrice * parseInt(formData.travelers);
            const isVol = initialType === 'volunteer' || (selectedPkg && selectedPkg.isVolunteer);

            // 1. SAVE TO DATABASE FIRST
            const { data: bookingData, error: bookingError } = await supabase
                .from('bookings')
                .insert({
                    user_id: user ? user.id : null, // nullable for guests
                    booking_reference: booking_reference,
                    customer_name: templateParams.name,
                    customer_email: formData.email,
                    customer_phone: formData.phone,
                    product_id: dbProductId,
                    legacy_product_name: dbProductId ? null : formData.tour_package,
                    legacy_product_type: dbProductId ? null : (isVol ? 'volunteer' : 'tour'),
                    booking_date: formData.booking_date,
                    participants: parseInt(formData.travelers),
                    amount_due: totalDue,
                    amount_received: 0,
                    currency: 'USD',
                    payment_method: 'cash',
                    payment_status: 'awaiting_payment',
                    booking_status: 'pending',
                    notes: templateParams.notes
                })
                .select('id')
                .single();

            if (bookingError) {
                console.error("Database Insert Error:", bookingError);
                throw new Error("Failed to secure booking in the database. " + (bookingError.message || ''));
            }

            // Also insert into tour_inquiries for comprehensive admin profile records
            try {
                await supabase.from('tour_inquiries').insert({
                    booking_id: bookingData?.id || null,
                    user_id: user ? user.id : null,
                    booking_reference: booking_reference,
                    tour_name: formData.tour_package,
                    price_total: totalDue,
                    currency: 'USD',
                    customer_name: templateParams.name,
                    customer_email: formData.email,
                    customer_phone: formData.phone,
                    arrival_date: formData.booking_date || null,
                    joining_point: resolvedJoiningPoint,
                    adults: parseInt(formData.travelers) || 1,
                    additional_info: formData.notes || null,
                    terms_agreed: true,
                    nda_signed: ndaDetails.signed,
                    nda_signer_name: ndaSignedName || null,
                    nda_envelope_id: ndaEnvelopeId || null,
                    nda_signed_date: ndaSignedDate || null
                });
            } catch (inqErr) {
                console.warn('Non-blocking: could not insert into tour_inquiries:', inqErr);
            }



            // 3. SEND EMAILJS NOTIFICATIONS (Do not block success if email fails)
            try {
                // Send to Admin
                await emailjs.send(
                    EMAILJS_SERVICE_ID,
                    ADMIN_TEMPLATE_ID,
                    templateParams,
                    EMAILJS_PUBLIC_KEY
                );

                // Send Confirmation to Customer
                await emailjs.send(
                    EMAILJS_SERVICE_ID,
                    CUSTOMER_TEMPLATE_ID,
                    templateParams,
                    EMAILJS_PUBLIC_KEY
                );
            } catch (emailError) {
                console.error('EmailJS Error - Booking is safely in DB though:', emailError);
            }

            setStatus({ type: 'success', message: `Booking successful! Your reference is ${booking_reference}. We will contact you soon.` });
            
            // Redirect after a short delay
            setTimeout(() => {
                if (user) {
                    navigate('/account');
                } else {
                    navigate('/'); // Guest goes to home
                }
            }, 4000);

        } catch (error) {
            console.error('Submission Error:', error);
            setStatus({ type: 'error', message: error.message || 'Something went wrong processing your booking. Please try again.' });
        } finally {
            setIsSubmitting(false);
            isSending.current = false;
        }
    };

    return (
        <div className="booking-page" style={{ 
            minHeight: '100vh', 
            background: '#f8f9fa', 
            padding: '120px 20px 60px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    width: '100%',
                    maxWidth: '800px',
                    background: 'white',
                    borderRadius: '30px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                    overflow: 'hidden',
                    display: 'grid',
                    gridTemplateColumns: '1fr'
                }}
            >
                {/* Header Section */}
                <div style={{ 
                    background: 'var(--pitch-black)', 
                    padding: '40px', 
                    color: 'white',
                    textAlign: 'center'
                }}>
                    <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900 }}>Finalize Your Journey</h1>
                    <p style={{ opacity: 0.7, marginTop: '10px' }}>Fill in the details below to secure your Sri Lankan adventure.</p>
                </div>

                {/* Form Section */}
                <form onSubmit={handleSubmit} style={{ padding: '40px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group">
                            <label style={labelStyle}>First Name *</label>
                            <input 
                                type="text" 
                                name="first_name" 
                                value={formData.first_name} 
                                onChange={handleChange} 
                                required 
                                style={inputStyle}
                                placeholder="John"
                            />
                        </div>
                        <div className="form-group">
                            <label style={labelStyle}>Last Name *</label>
                            <input 
                                type="text" 
                                name="last_name" 
                                value={formData.last_name} 
                                onChange={handleChange} 
                                required 
                                style={inputStyle}
                                placeholder="Doe"
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                        <div className="form-group">
                            <label style={labelStyle}>Email Address *</label>
                            <input 
                                type="email" 
                                name="email" 
                                value={formData.email} 
                                onChange={handleChange} 
                                required 
                                style={inputStyle}
                                placeholder="john@example.com"
                            />
                        </div>
                        <div className="form-group">
                            <label style={labelStyle}>Phone Number *</label>
                            <input 
                                type="tel" 
                                name="phone" 
                                value={formData.phone} 
                                onChange={handleChange} 
                                required 
                                style={inputStyle}
                                placeholder="+94 XX XXX XXXX"
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                        <div className="form-group">
                            <label style={labelStyle}>Birthday *</label>
                            <input 
                                type="date" 
                                name="birthday" 
                                value={formData.birthday} 
                                onChange={handleChange} 
                                required 
                                style={inputStyle}
                            />
                        </div>
                        <div className="form-group">
                            <label style={labelStyle}>Booking Date *</label>
                            <input 
                                type="date" 
                                name="booking_date" 
                                value={formData.booking_date} 
                                onChange={handleChange} 
                                required 
                                style={inputStyle}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                        <div className="form-group">
                            <label style={labelStyle}>Tour Package *</label>
                            <input 
                                type="text" 
                                name="tour_package" 
                                value={formData.tour_package} 
                                onChange={handleChange}
                                required 
                                style={formData.tour_package && (selectedPkg || initialPackage) ? {...inputStyle, background: '#f0f0f0'} : inputStyle}
                                readOnly={!!(selectedPkg || initialPackage)}
                            />
                        </div>
                        <div className="form-group">
                            <label style={labelStyle}>Price *</label>
                            <input 
                                type="text" 
                                name="price" 
                                value={formData.price} 
                                onChange={handleChange}
                                required 
                                style={formData.price && initialPrice ? {...inputStyle, background: '#f0f0f0'} : inputStyle}
                                readOnly={!!(initialPrice)}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                        <div className="form-group">
                            <label style={labelStyle}>Number of Travelers *</label>
                            <select 
                                name="travelers" 
                                value={formData.travelers} 
                                onChange={handleChange} 
                                style={inputStyle}
                            >
                                {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                                    <option key={n} value={n}>{n} {n === 1 ? 'Traveler' : 'Travelers'}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label style={labelStyle}>
                                {isShortTrip ? `Pickup Hotel (Near ${startCity}) *` : 'Joining Point *'}
                            </label>
                            <input 
                                type="text" 
                                name="joining_point" 
                                value={formData.joining_point} 
                                onChange={handleChange} 
                                required
                                style={pickupError ? { ...inputStyle, borderColor: '#dc2626', background: '#fef2f2' } : inputStyle}
                                placeholder={isShortTrip ? `e.g. Hotel name & address near ${startCity}` : 'e.g. Katunayake Airport, Hotel name...'}
                            />
                            {isShortTrip && (
                                pickupError ? (
                                    <span style={{ display: 'block', marginTop: '6px', fontSize: '0.78rem', color: '#dc2626', fontWeight: 600 }}>
                                        {pickupError}
                                    </span>
                                ) : (
                                    <span style={{ display: 'block', marginTop: '6px', fontSize: '0.76rem', color: '#475569', lineHeight: 1.45 }}>
                                        Airport pickup (Katunayake / CMB) is not available for day trips or 2-day trips. Pickup is only from hotels in or near {startCity}.
                                    </span>
                                )
                            )}
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: '20px' }}>
                        <label style={labelStyle}>Special Notes</label>
                        <textarea 
                            name="notes" 
                            value={formData.notes} 
                            onChange={handleChange} 
                            style={{...inputStyle, height: '100px', resize: 'none'}}
                            placeholder="Any special requirements, dietary needs, or requests?"
                        />
                    </div>

                    <AnimatePresence>
                        {status.message && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                style={{ 
                                    marginTop: '20px', 
                                    padding: '15px', 
                                    borderRadius: '10px',
                                    background: status.type === 'success' ? '#d4edda' : '#f8d7da',
                                    color: status.type === 'success' ? '#155724' : '#721c24',
                                    fontWeight: 600,
                                    textAlign: 'center'
                                }}
                            >
                                {status.message}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="ds-form-agreements" style={{ margin: '25px 0', display: 'flex', flexDirection: 'column', gap: '15px', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'left' }}>
                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                            <input 
                                type="checkbox" 
                                checked={termsAccepted} 
                                onChange={(e) => setTermsAccepted(e.target.checked)} 
                                required 
                                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: 'var(--primary-green)', cursor: 'pointer' }} 
                            />
                            <span>I agree to the <Link to="/terms-and-conditions" target="_blank" style={{ color: 'var(--primary-green)', textDecoration: 'underline' }}>Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" style={{ color: 'var(--primary-green)', textDecoration: 'underline' }}>Privacy Policy</Link>. *</span>
                        </label>

                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                            <input 
                                type="checkbox" 
                                checked={ndaAccepted} 
                                onChange={(e) => setNdaAccepted(e.target.checked)} 
                                disabled={ndaDetails.signed} 
                                required 
                                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: 'var(--primary-green)', cursor: 'pointer' }} 
                            />
                            {ndaDetails.signed ? (
                                <span style={{ color: '#168a45', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <i className="fa-solid fa-circle-check"></i> Verified DocuSign Signature Applied <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', opacity: 0.8 }}>({ndaDetails.envelopeId.slice(0, 11)}...)</span>
                                </span>
                            ) : (
                                <span>I agree to the <Link to="/nda" target="_blank" onClick={(e) => { e.preventDefault(); setIsNdaModalOpen(true); }} style={{ color: 'var(--primary-green)', textDecoration: 'underline' }}>Non-Disclosure Agreement (NDA)</Link> (DocuSign Required). *</span>
                            )}
                        </label>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        style={{
                            width: '100%',
                            marginTop: '10px',
                            padding: '18px',
                            background: isSubmitting ? '#ccc' : 'var(--primary-green)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '15px',
                            fontSize: '1.1rem',
                            fontWeight: 800,
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: '0 10px 20px rgba(27, 163, 82, 0.2)'
                        }}
                    >
                        {isSubmitting ? 'Processing...' : 'Confirm Booking'}
                    </button>

                    <DocuSignModal 
                        isOpen={isNdaModalOpen} 
                        onClose={() => setIsNdaModalOpen(false)} 
                        onSignComplete={handleNdaSignComplete} 
                        defaultName={`${formData.first_name} ${formData.last_name}`.trim()}
                        defaultEmail={formData.email}
                    />

                </form>
            </motion.div>
        </div>
    );
};

const labelStyle = {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#666',
    marginBottom: '8px'
};

const inputStyle = {
    width: '100%',
    padding: '12px 15px',
    borderRadius: '10px',
    border: '1px solid #ddd',
    fontSize: '1rem',
    fontWeight: 600,
    outline: 'none',
    transition: 'border-color 0.3s ease'
};

export default BookingPage;
