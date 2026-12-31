import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { tourPackages } from '../data/tours';
import { useCurrency } from '../context/CurrencyContext';
import ScrollReveal from '../components/ScrollReveal';
import emailjs from '@emailjs/browser';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import DocuSignModal from '../components/DocuSignModal';
import DocumentUploadField, { validateFileClientSide, formatFileSize } from '../components/DocumentUploadField';
import {
    isShortTripTour,
    getTourStartCity,
    getDefaultJoiningPoint,
    containsAirportPickup,
    validateShortTripPickup
} from '../utils/tourPickup';


const BookingInquiryPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { formatPrice } = useCurrency();
    const initialTransport = searchParams.get('transport') || 'taxi';
    
    const pkg = tourPackages.find(p => p.id === parseInt(id));
    const isShortTrip = isShortTripTour(pkg);
    const startCity = getTourStartCity(pkg);

    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const [pickupError, setPickupError] = useState('');
    const isSending = useRef(false);
    
    const [formData, setFormData] = useState({
        // Step 1: The Traveler
        travelerType: 'Couple / Friends',
        userName: '',
        userEmail: '',
        userPhone: '',
        emergencyContact: '',
        
        // Step 2: Logistics & Timing
        arrivalDate: '',
        flightNumber: '',
        joiningPoint: getDefaultJoiningPoint(pkg),
        joiningTime: '',
        transport: initialTransport,
        
        // Step 3: Group & Stay
        adults: 1,
        kids: 0, // 5-10 years (50% off)
        infants: 0, // 1-5 years (Free)
        hasUnder16: false,
        roomPreference: 'Double Room',
        
        // Step 4: Requirements & Impact
        dietary: '',
        fitnessLevel: 'Moderate',
        specialOccasion: '',
        wantsVolunteering: false,
        additionalInfo: '',
        referral: ''
    });
    
    // Comprehensive Tour Documents State (Passport, Visa, Travel Insurance, Background Check)
    const [documents, setDocuments] = useState({
        passport: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
            storagePath: '',
            status: 'idle',
            errorMessage: '',
            previewUrl: null
        },
        visa: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
            storagePath: '',
            status: 'idle',
            errorMessage: '',
            previewUrl: null
        },
        travelInsurance: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
            storagePath: '',
            status: 'idle',
            errorMessage: '',
            previewUrl: null
        },
        policeClearance: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
            storagePath: '',
            status: 'idle',
            errorMessage: '',
            previewUrl: null
        },
        parentalConsent: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
            storagePath: '',
            status: 'idle',
            errorMessage: '',
            previewUrl: null
        }
    });
    const [docGlobalError, setDocGlobalError] = useState('');
    const hasMinorUnder16 = formData.hasUnder16 || formData.kids > 0 || formData.infants > 0;

    const handleFileSelected = async (docId, file) => {
        setDocGlobalError('');
        const clientVal = validateFileClientSide(file);
        if (!clientVal.isValid) {
            setDocuments(prev => ({
                ...prev,
                [docId]: {
                    ...prev[docId],
                    file: null,
                    fileName: file.name || '',
                    fileSize: file.size || 0,
                    fileType: file.type || '',
                    status: 'error',
                    errorMessage: clientVal.error,
                    previewUrl: null
                }
            }));
            return;
        }

        let preview = null;
        if (file.type && file.type.startsWith('image/')) {
            try { preview = URL.createObjectURL(file); } catch (e) {}
        }

        setDocuments(prev => ({
            ...prev,
            [docId]: {
                ...prev[docId],
                file,
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
                status: 'uploading',
                errorMessage: '',
                previewUrl: preview
            }
        }));

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64Data = reader.result;
            try {
                const travelerId = user?.id || (formData.userEmail ? formData.userEmail.toLowerCase().trim().replace(/[^a-z0-9]/g, '_') : 'tour_guest');
                const response = await fetch('/api/upload-document', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        docType: docId === 'policeClearance'
                            ? 'criminal_background_check'
                            : docId === 'travelInsurance'
                                ? 'travel_insurance'
                                : docId === 'parentalConsent'
                                    ? 'parental_consent'
                                    : docId,
                        fileName: file.name,
                        fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
                        fileData: base64Data,
                        volunteerId: travelerId
                    })
                });

                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error(data.error || 'Server validation failed during upload.');
                }

                setDocuments(prev => ({
                    ...prev,
                    [docId]: {
                        ...prev[docId],
                        status: 'success',
                        errorMessage: '',
                        fileUrl: data.fileUrl,
                        storagePath: data.storagePath || '',
                        storageBucket: data.storageBucket || 'volunteer-documents',
                        fileSize: data.fileSize,
                        fileName: data.fileName,
                        uploadedAt: data.uploadedAt
                    }
                }));
            } catch (err) {
                console.error(`Document upload error for ${docId}:`, err);
                setDocuments(prev => ({
                    ...prev,
                    [docId]: {
                        ...prev[docId],
                        status: 'error',
                        errorMessage: err.message || 'Upload failed. Please check your connection and retry.',
                        fileUrl: ''
                    }
                }));
            }
        };

        reader.onerror = () => {
            setDocuments(prev => ({
                ...prev,
                [docId]: {
                    ...prev[docId],
                    status: 'error',
                    errorMessage: 'Failed to read file from your device.',
                    fileUrl: ''
                }
            }));
        };

        reader.readAsDataURL(file);
    };

    const handleRemoveFile = (docId) => {
        setDocuments(prev => {
            if (prev[docId]?.previewUrl) {
                try { URL.revokeObjectURL(prev[docId].previewUrl); } catch (e) {}
            }
            return {
                ...prev,
                [docId]: {
                    file: null,
                    fileName: '',
                    fileSize: 0,
                    fileType: '',
                    fileUrl: '',
                    storagePath: '',
                    status: 'idle',
                    errorMessage: '',
                    previewUrl: null
                }
            };
        });
    };

    const getPriceData = () => {
        if (!pkg) return { perAdult: 0, total: 0 };
        const basePriceVal = parseInt(pkg.price.replace('$', '').replace(',', ''));
        let currentBase = basePriceVal;
        if (pkg.id === 1) currentBase = 840;
        if (pkg.id === 2) currentBase = 600;
        
        let perAdult = currentBase;
        if (formData.transport === 'tuktuk') {
            const discount = pkg.id === 1 ? 200 : (pkg.id === 2 ? 110 : (pkg.id === 3 ? 200 : (pkg.id === 8 ? 35 : (pkg.id === 9 ? 40 : (pkg.id === 10 ? 90 : (pkg.id === 12 ? 90 : (pkg.id === 13 ? 110 : 300)))))));
            perAdult -= discount;
        } else if (formData.transport === 'van') {
            perAdult += (pkg.id === 9 ? 140 : (pkg.id === 12 ? 40 : (pkg.id === 13 ? 65 : 150)));
        }

        const total = (formData.adults * perAdult) + (formData.kids * perAdult * 0.5) + (formData.infants * 0);
        return { perAdult, total };
    };

    const priceData = getPriceData();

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

        // Pre-fill derived joining point (and clear airport/flight defaults for 1-day & 2-day trips)
        if (pkg) {
            setPickupError('');
            setFormData(prev => ({
                ...prev,
                flightNumber: isShortTrip ? '' : prev.flightNumber,
                joiningPoint: getDefaultJoiningPoint(pkg)
            }));
        }
    }, [pkg, isShortTrip]);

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


    if (!pkg) {
        return (
            <div style={{ padding: '150px 20px', textAlign: 'center' }}>
                <h2>Package Not Found</h2>
                <button className="btn-modern btn-black" onClick={() => navigate('/packages')}>Back to Packages</button>
            </div>
        );
    }

    const nextStep = () => setCurrentStep(prev => prev + 1);
    const prevStep = () => setCurrentStep(prev => prev - 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (currentStep === 2 && isShortTrip) {
            const err = validateShortTripPickup(formData.joiningPoint, startCity);
            if (err) {
                setPickupError(err);
                return;
            }
            setPickupError('');
        }
        if (currentStep < 5) {
            nextStep();
            return;
        }
        if (isShortTrip) {
            const err = validateShortTripPickup(formData.joiningPoint, startCity);
            if (err) {
                setPickupError(err);
                setCurrentStep(2);
                return;
            }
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
        setLoading(true);
        
        // Auto-fix common email typos to prevent delivery failure
        let cleanEmail = formData.userEmail.trim().toLowerCase();
        if (cleanEmail.endsWith('@gmai.com')) cleanEmail = cleanEmail.replace('@gmai.com', '@gmail.com');
        if (cleanEmail.endsWith('@yaho.com')) cleanEmail = cleanEmail.replace('@yaho.com', '@yahoo.com');

        const SERVICE_ID = "service_95ud991";
        const TEMPLATE_ID_ADMIN = "template_pnw73ln"; 
        const TEMPLATE_ID_USER = "template_xd7jlaq";   
        const PUBLIC_KEY = "Z-S0sHMSNtxZTuFwF";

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

        const booking_reference = `GBJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        const templateParams = {
            name: formData.userName,
            email: cleanEmail,
            reply_to: cleanEmail, // Used in Admin template
            admin_email: "hello@givebackjourney.com", // Use this in User template for Reply-To
            phone: formData.userPhone,
            emergency_contact: formData.emergencyContact,
            traveler_type: formData.travelerType,
            
            tour_package: pkg.name,
            booking_date: formData.arrivalDate,
            flight_number: isShortTrip ? 'N/A (Hotel pickup only)' : formData.flightNumber,
            joining_point: formData.joiningPoint.trim(),
            joining_time: formData.joiningTime,
            transport: formData.transport,
            
            adults: formData.adults,
            children: formData.children,
            children_ages: formData.childrenAges,
            has_under_16: hasMinorUnder16 ? 'Yes' : 'No',
            parental_consent_document: documents.parentalConsent.fileName || 'Not provided',
            room_preference: formData.roomPreference,
            
            dietary: formData.dietary,
            fitness_level: formData.fitnessLevel,
            special_occasion: formData.specialOccasion,
            wants_volunteering: formData.wantsVolunteering ? 'Yes' : 'No',
            additional_info: `${formData.additionalInfo}\n\n${ndaManifest}`,
            referral: formData.referral,
            
            price: priceData.total,
            booking_id: booking_reference,
            submitted_at: new Date().toLocaleString(),
            to_email: "hello@givebackjourney.com",
            terms_agreed: "Yes (Verified via Checkout)",
            nda_agreed: ndaDetails.signed ? "Yes (DocuSign Verified)" : "Yes (Agreed via Checkout)"
        };

        try {
            // Check session for logged in user
            const { data: { session } } = await supabase.auth.getSession();
            const currentUserId = session?.user?.id || null;

            const cleanPrice = parseFloat(String(priceData.total).replace(/[^0-9.]/g, '')) || 0;

            const formatDocNote = (doc) => {
                if (doc && doc.fileName) {
                    return `${doc.fileName} (${formatFileSize(doc.fileSize || 0)}) [Path: ${doc.storagePath || doc.fileUrl || 'Uploaded'}]`;
                }
                return 'Not provided / Pending later submission';
            };

            // 1. SAVE TO DATABASE FIRST
            const { data: bookingData, error: bookingError } = await supabase
                .from('bookings')
                .insert({
                    user_id: currentUserId,
                    booking_reference: booking_reference,
                    customer_name: formData.userName,
                    customer_email: cleanEmail,
                    customer_phone: formData.userPhone,
                    legacy_product_name: pkg.name,
                    legacy_product_type: 'tour',
                    booking_date: formData.arrivalDate || new Date().toISOString().split('T')[0],
                    participants: (parseInt(formData.adults, 10) || 0) + (parseInt(formData.kids, 10) || 0) + (parseInt(formData.infants, 10) || 0),
                    amount_due: cleanPrice,
                    amount_received: 0,
                    currency: 'USD',
                    payment_method: 'cash',
                    payment_status: 'awaiting_payment',
                    booking_status: 'pending',
                    notes: `${isShortTrip
                        ? `--- LOGISTICS & HOTEL PICKUP DETAILS ---
Tour Start Date: ${formData.arrivalDate || 'Not provided'}
Pickup Area: Hotel in / near ${startCity}
Joining Point: ${formData.joiningPoint.trim()}
Joining Time: ${formData.joiningTime || 'Not specified'}
Transport Choice: ${formData.transport || 'Standard'}`
                        : `--- LOGISTICS & FLIGHT DETAILS ---
Flight Number: ${formData.flightNumber || 'Not provided'}
Arrival Date: ${formData.arrivalDate || 'Not provided'}
Joining Point: ${formData.joiningPoint || 'Katunayake Airport'}
Joining Time: ${formData.joiningTime || 'Not specified'}
Transport Choice: ${formData.transport || 'Standard'}`}

--- TRAVELERS & ACCOMMODATION ---
Traveler Type: ${formData.travelerType || 'N/A'}
Adults: ${formData.adults}
Kids (5-10 yrs): ${formData.kids || 0}
Infants (1-5 yrs): ${formData.infants || 0}
Under 16 Traveler in Group: ${hasMinorUnder16 ? 'Yes' : 'No'}
Room Preference: ${formData.roomPreference || 'Standard'}

--- VERIFIED TRAVEL DOCUMENTS ---
Passport Copy: ${formatDocNote(documents.passport)}
Visa Copy: ${formatDocNote(documents.visa)}
Travel Insurance: ${formatDocNote(documents.travelInsurance)}
Police Clearance / Background Check: ${formatDocNote(documents.policeClearance)}
Parental Consent (Under 16): ${documents.parentalConsent.fileName ? formatDocNote(documents.parentalConsent) : (hasMinorUnder16 ? 'Not provided / Pending later submission' : 'Not applicable')}

--- REQUIREMENTS & PREFERENCES ---
Dietary Preferences: ${formData.dietary || 'None specified'}
Fitness Level: ${formData.fitnessLevel || 'Moderate'}
Special Occasion / Notes: ${formData.specialOccasion || 'None'}
Interested in Volunteering: ${formData.wantsVolunteering ? 'Yes' : 'No'}
Emergency Contact: ${formData.emergencyContact || 'None provided'}
Referral Source: ${formData.referral || 'Direct'}
Additional Information: ${formData.additionalInfo || 'None'}
${ndaManifest}`
                })
                .select('id')
                .single();

            if (bookingError) throw new Error("Database error: " + bookingError.message);

            // 1b. SAVE DETAILED TOUR INQUIRY ROW
            const { error: tourInquiryErr } = await supabase
                .from('tour_inquiries')
                .insert({
                    booking_id: bookingData?.id || null,
                    user_id: currentUserId,
                    booking_reference: booking_reference,
                    tour_id: pkg.id,
                    tour_name: pkg.name,
                    price_total: cleanPrice,
                    currency: 'USD',
                    traveler_type: formData.travelerType,
                    customer_name: formData.userName,
                    customer_email: cleanEmail,
                    customer_phone: formData.userPhone,
                    emergency_contact: formData.emergencyContact,
                    arrival_date: formData.arrivalDate || null,
                    flight_number: isShortTrip ? null : formData.flightNumber,
                    joining_point: formData.joiningPoint.trim(),
                    joining_time: formData.joiningTime,
                    transport: formData.transport,
                    adults: parseInt(formData.adults),
                    kids: parseInt(formData.kids || 0),
                    infants: parseInt(formData.infants || 0),
                    room_preference: formData.roomPreference,
                    dietary: formData.dietary,
                    fitness_level: formData.fitnessLevel,
                    special_occasion: formData.specialOccasion,
                    wants_volunteering: formData.wantsVolunteering,
                    referral: formData.referral,
                    additional_info: formData.additionalInfo,
                    passport_file_name: documents.passport.fileName || null,
                    passport_file_url: documents.passport.fileUrl || null,
                    visa_file_name: documents.visa.fileName || null,
                    visa_file_url: documents.visa.fileUrl || null,
                    insurance_file_name: documents.travelInsurance.fileName || null,
                    insurance_file_url: documents.travelInsurance.fileUrl || null,
                    police_clearance_file_name: documents.policeClearance.fileName || null,
                    police_clearance_file_url: documents.policeClearance.fileUrl || null,
                    nda_signed: ndaDetails.signed,
                    nda_signer_name: ndaSignedName,
                    nda_envelope_id: ndaEnvelopeId,
                    nda_signed_date: ndaSignedDate,
                    terms_agreed: termsAccepted
                });

            if (tourInquiryErr) {
                console.error("tour_inquiries Insert Error:", tourInquiryErr);
            }

            // 1c. SAVE ALL UPLOADED DOCUMENTS TO volunteer_documents TABLE
            const docEntries = [
                { key: 'passport', dbType: 'passport' },
                { key: 'visa', dbType: 'visa' },
                { key: 'travelInsurance', dbType: 'travel_insurance' },
                { key: 'policeClearance', dbType: 'policeClearance' },
                { key: 'parentalConsent', dbType: 'parental_consent' }
            ];

            for (const { key, dbType } of docEntries) {
                const docItem = documents[key];
                if (docItem && docItem.fileName && docItem.status === 'success') {
                    try {
                        await supabase
                            .from('volunteer_documents')
                            .insert([{
                                volunteer_id: currentUserId,
                                booking_id: bookingData?.id || null,
                                document_type: dbType,
                                storage_path: docItem.storagePath || `tour-documents/${currentUserId || 'guest'}/${dbType}/${docItem.fileName}`,
                                original_filename: docItem.fileName,
                                mime_type: docItem.fileType || 'application/pdf',
                                file_size: docItem.fileSize || 0,
                                verification_status: 'pending',
                                uploaded_at: docItem.uploadedAt || new Date().toISOString()
                            }]);
                    } catch (docErr) {
                        console.warn(`volunteer_documents insert error for ${dbType}:`, docErr);
                    }
                }
            }

            // 2. SEND EMAILJS NOTIFICATIONS (Do not block success if email fails)
            try {
                // Send to Admin
                await emailjs.send(SERVICE_ID, TEMPLATE_ID_ADMIN, templateParams, PUBLIC_KEY);
                // Send Confirmation to Customer
                await emailjs.send(SERVICE_ID, TEMPLATE_ID_USER, templateParams, PUBLIC_KEY);
            } catch (emailErr) {
                console.error("EmailJS Error - Booking is in DB though:", emailErr);
            }

            setSubmitted(true);
        } catch (err) {
            console.error('Database/Email error:', err);
            alert('Something went wrong processing your booking: ' + err.message);
        } finally {
            setLoading(false);
            isSending.current = false;
        }
    };

    const steps = [
        { num: 1, label: 'Traveller details' },
        { num: 2, label: 'Logistics' },
        { num: 3, label: 'Group & Stay' },
        { num: 4, label: 'Documents' },
        { num: 5, label: 'Requirements' }
    ];

    const renderStepIndicator = () => {
        const activeStepObj = steps[currentStep - 1] || steps[0];
        const progressPercent = Math.round((currentStep / steps.length) * 100);
        return (
            <>
                <div className="bi-desktop-stepper" style={{ marginBottom: '50px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', maxWidth: '600px', margin: '0 auto' }}>
                        <div style={{ position: 'absolute', top: '15px', left: '0', right: '0', height: '1px', background: '#E5E7EB', zIndex: 0 }}></div>
                        
                        {steps.map((step) => {
                            const isActive = currentStep === step.num;
                            const isPast = currentStep > step.num;
                            return (
                                <div key={step.num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 1, width: '100px' }}>
                                    <div style={{ 
                                        width: '32px', 
                                        height: '32px', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        fontSize: '0.9rem',
                                        fontWeight: isActive || isPast ? '600' : '400',
                                        backgroundColor: isActive ? '#3b7fba' : '#FFF',
                                        color: isActive ? '#FFF' : '#333',
                                        border: `1px solid ${isActive || isPast ? '#3b7fba' : '#CCC'}`,
                                        transition: 'all 0.3s ease',
                                        marginBottom: '10px'
                                    }}>
                                        {step.num}
                                    </div>
                                    <div style={{ 
                                        fontSize: '0.75rem', 
                                        color: isActive ? '#3b7fba' : '#888', 
                                        fontWeight: isActive ? '600' : '400',
                                        textAlign: 'center'
                                    }}>
                                        {step.label}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Mobile Compact Segmented Progress Header */}
                <div className="bi-mobile-stepper">
                    <div className="bi-mobile-stepper-top">
                        <div className="bi-mobile-stepper-left">
                            <span className="bi-step-pill">Step {currentStep} of {steps.length}</span>
                            <span className="bi-step-name">{activeStepObj.label}</span>
                        </div>
                        <span className="bi-step-percent">{progressPercent}%</span>
                    </div>
                    <div className="bi-mobile-segments">
                        {steps.map((step) => {
                            const isActive = currentStep === step.num;
                            const isPast = currentStep > step.num;
                            return (
                                <div
                                    key={step.num}
                                    className={`bi-mobile-seg ${isActive ? 'active' : isPast ? 'past' : ''}`}
                                />
                            );
                        })}
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="inquiry-page" style={{ background: '#fcfcfc', minHeight: '100vh', padding: '120px 20px 80px' }}>
            <div className="container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
                <ScrollReveal>
                    <div className="bi-page-header" style={{ marginBottom: '40px' }}>
                        <span className="bi-eyebrow" style={{ 
                            fontSize: '0.75rem', 
                            textTransform: 'uppercase', 
                            letterSpacing: '2px', 
                            fontWeight: 800, 
                            color: 'var(--primary-green)',
                            display: 'block',
                            marginBottom: '10px'
                        }}>Very Detailed Booking Inquiry</span>
                        <h1 className="bi-main-title" style={{ fontSize: '2.5rem', fontWeight: 900, color: '#111' }}>Craft Your Perfect Journey</h1>
                    </div>
                </ScrollReveal>

                {/* Bring a Friend Discount Notice Card */}
                <ScrollReveal>
                    <div className="bi-friend-card" style={{
                        background: 'linear-gradient(135deg, #f4fbf7 0%, #e8f7ee 100%)',
                        border: '1px solid rgba(27, 163, 82, 0.25)',
                        borderRadius: '24px',
                        padding: '24px 30px',
                        marginBottom: '40px',
                        display: 'flex',
                        gap: '20px',
                        alignItems: 'flex-start',
                        boxShadow: '0 10px 30px rgba(27, 163, 82, 0.05)'
                    }}>
                        <div className="bi-friend-icon" style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: '#1ba352',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '1.4rem',
                            flexShrink: 0,
                            boxShadow: '0 4px 15px rgba(27, 163, 82, 0.2)'
                        }}>
                            <i className="bi bi-gift-fill"></i>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <h3 className="bi-friend-title" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#111e15', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                                Bring a Friend Discount
                            </h3>
                            <p className="bi-friend-desc" style={{ fontSize: '0.92rem', lineHeight: 1.65, color: '#2c3e35', margin: '0 0 16px 0', fontWeight: 550 }}>
                                If you bring one additional participant with you, you may be eligible for a special discount. Discount eligibility and the final offer will be decided by our local team based on availability and program conditions.
                            </p>
                            <div className="bi-friend-notes" style={{ 
                                borderTop: '1px solid rgba(27, 163, 82, 0.15)', 
                                paddingTop: '14px', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                gap: '8px' 
                            }}>
                                <div className="bi-friend-notes-lbl" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>
                                    Please note:
                                </div>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#1ba352', flexShrink: 0 }}></span>
                                    <span className="bi-friend-note-item" style={{ fontSize: '0.85rem', color: '#334139', fontWeight: 600 }}>
                                        This offer is applicable for one additional participant only.
                                    </span>
                                </div>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#1ba352', flexShrink: 0 }}></span>
                                    <span className="bi-friend-note-item" style={{ fontSize: '0.85rem', color: '#334139', fontWeight: 600 }}>
                                        Special pricing and conditions for group bookings can be discussed directly with our team.
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </ScrollReveal>

                <div className="inquiry-grid" style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1.8fr', 
                    gap: '40px',
                    alignItems: 'start'
                }}>
                    {/* Left side: Tour Summary */}
                    <ScrollReveal delay={0.1}>
                        <div className="bi-summary-card" style={{ 
                            background: 'linear-gradient(135deg, #ffffff 0%, #f4fbf7 100%)', 
                            borderRadius: '24px', 
                            boxShadow: '0 20px 40px rgba(27, 163, 82, 0.08)',
                            border: '1px solid rgba(27, 163, 82, 0.15)',
                            position: 'sticky',
                            top: '120px',
                            color: '#111827',
                            overflow: 'hidden'
                        }}>
                            <div className="bi-summary-hero" style={{ position: 'relative', height: '260px' }}>
                                <img src={pkg.image} alt={pkg.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                <div style={{ 
                                    position: 'absolute', 
                                    inset: 0, 
                                    background: 'linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.8) 100%)' 
                                }}></div>
                                <div className="bi-signature-badge" style={{
                                    position: 'absolute',
                                    top: '20px',
                                    right: '20px',
                                    background: 'rgba(10, 15, 11, 0.75)',
                                    backdropFilter: 'blur(12px)',
                                    WebkitBackdropFilter: 'blur(12px)',
                                    padding: '6px 14px',
                                    borderRadius: '100px',
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
                                }}>
                                    <span style={{
                                        width: '6px',
                                        height: '6px',
                                        background: '#1ba352',
                                        borderRadius: '50%',
                                        display: 'inline-block',
                                        boxShadow: '0 0 8px #1ba352'
                                    }}></span>
                                    <span style={{
                                        color: '#ffffff',
                                        fontSize: '0.65rem',
                                        fontWeight: 800,
                                        letterSpacing: '1px',
                                        textTransform: 'uppercase'
                                    }}>Signature Tour</span>
                                </div>

                                <div className="bi-summary-hero-text" style={{ position: 'absolute', bottom: '24px', left: '24px', right: '24px' }}>
                                    <h3 className="bi-summary-tour-name" style={{ 
                                        fontSize: '1.6rem', 
                                        fontWeight: 900, 
                                        margin: 0, 
                                        color: 'white',
                                        letterSpacing: '-0.02em',
                                        lineHeight: 1.2,
                                        textShadow: '0 2px 10px rgba(0,0,0,0.3)',
                                        marginBottom: '8px'
                                    }}>{pkg.name}</h3>
                                    <p className="bi-summary-tour-desc" style={{
                                        fontSize: '0.8rem',
                                        color: 'rgba(255, 255, 255, 0.9)',
                                        margin: 0,
                                        lineHeight: 1.5,
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden'
                                    }}>
                                        {pkg.description ? pkg.description.split('.')[0] + '.' : 'Craft your perfect journey with our signature experience.'}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="bi-summary-body" style={{ padding: '24px' }}>
                                <div className="bi-meta-pills" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px' }}>
                                    <div className="bi-meta-pill" style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '8px', 
                                        fontSize: '0.8rem', 
                                        background: '#FFFFFF', 
                                        padding: '8px 14px', 
                                        borderRadius: '100px',
                                        border: '1px solid rgba(27, 163, 82, 0.2)',
                                        color: '#111e15'
                                    }}>
                                        <i className="bi bi-calendar3" style={{ color: '#1ba352' }}></i>
                                        <span style={{ fontWeight: 600 }}>{pkg.days}</span>
                                    </div>
                                    <div className="bi-meta-pill" style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '8px', 
                                        fontSize: '0.8rem', 
                                        background: '#FFFFFF', 
                                        padding: '8px 14px', 
                                        borderRadius: '100px',
                                        border: '1px solid rgba(27, 163, 82, 0.2)',
                                        color: '#111e15'
                                    }}>
                                        <i className="bi bi-people" style={{ color: '#1ba352' }}></i>
                                        <span style={{ fontWeight: 600 }}>{formData.travelerType}</span>
                                    </div>
                                    <div className="bi-meta-pill" style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '8px', 
                                        fontSize: '0.8rem', 
                                        background: '#FFFFFF', 
                                        padding: '8px 14px', 
                                        borderRadius: '100px',
                                        border: '1px solid rgba(27, 163, 82, 0.2)',
                                        color: '#111e15'
                                    }}>
                                        <i className="bi bi-compass" style={{ color: '#1ba352' }}></i>
                                        <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                                            {formData.transport === 'taxi' ? 'SUV Car' : (formData.transport === 'van' ? 'Private Van' : 'Tuk Tuk')}
                                        </span>
                                    </div>
                                </div>

                                <div className="bi-price-card" style={{ 
                                    background: '#FFFFFF', 
                                    borderRadius: '16px', 
                                    padding: '24px', 
                                    border: '1px solid #E5E7EB',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                    marginBottom: '25px'
                                }}>
                                    <h4 className="bi-price-title" style={{ 
                                        fontSize: '1.2rem', 
                                        fontWeight: 700, 
                                        color: '#333', 
                                        margin: '0 0 20px 0' 
                                    }}>Price Breakdown</h4>
                                    
                                    <div className="bi-price-rows" style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563', alignItems: 'flex-start' }}>
                                            <div>
                                                <div style={{ color: '#4B5563', marginBottom: '6px' }}>{formData.roomPreference || 'Twin Room'}</div>
                                                <div className="bi-price-sub" style={{ fontSize: '0.85rem', color: '#6B7280' }}>
                                                    {formData.adults} {formData.adults === 1 ? 'Traveler' : 'Travelers'} x {formatPrice(priceData.perAdult)}
                                                </div>
                                            </div>
                                            <span style={{ color: '#4B5563' }}>{formatPrice(formData.adults * priceData.perAdult)}</span>
                                        </div>
                                        
                                        {formData.kids > 0 && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563', alignItems: 'flex-start' }}>
                                                <div>
                                                    <div style={{ color: '#4B5563', marginBottom: '6px' }}>Children (50% Off)</div>
                                                    <div className="bi-price-sub" style={{ fontSize: '0.85rem', color: '#6B7280' }}>
                                                        {formData.kids} x {formatPrice(priceData.perAdult * 0.5)}
                                                    </div>
                                                </div>
                                                <span style={{ color: '#4B5563' }}>{formatPrice(formData.kids * priceData.perAdult * 0.5)}</span>
                                            </div>
                                        )}
                                        
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#328b61', marginTop: '8px' }}>
                                            <span>Deals of The Week</span>
                                            <span>- {formatPrice(priceData.total * 0.2)}</span>
                                        </div>
                                        
                                        <div style={{ 
                                            margin: '12px 0 16px 0', 
                                            borderTop: '1px solid #E5E7EB' 
                                        }}></div>
                                        
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                            <span className="bi-price-strike" style={{ 
                                                color: '#d32f2f', 
                                                textDecoration: 'line-through',
                                                fontSize: '0.95rem'
                                            }}>US{formatPrice(priceData.total)}</span>
                                            
                                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                                <span className="bi-price-total-lbl" style={{ fontWeight: 700, color: '#333', fontSize: '1.05rem' }}>Total due</span>
                                                <span className="bi-price-total-val" style={{ 
                                                    fontWeight: 800, 
                                                    color: '#222', 
                                                    fontSize: '1.4rem'
                                                }}>US{formatPrice(priceData.total * 0.8)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {formData.wantsVolunteering && (
                                    <div className="bi-impact-box" style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '12px', 
                                        background: 'rgba(27, 163, 82, 0.08)', 
                                        padding: '16px 20px', 
                                        borderRadius: '16px',
                                        border: '1px solid rgba(27, 163, 82, 0.15)',
                                        marginBottom: '25px',
                                        animation: 'pulseGlow 2s infinite ease-in-out'
                                    }}>
                                        <i className="bi bi-heart-fill" style={{ color: '#1ba352', fontSize: '1.2rem' }}></i>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#111e15' }}>Social Impact Included</div>
                                            <div style={{ fontSize: '0.72rem', color: '#4b5563', marginTop: '2px' }}>A portion of your booking supports local community projects.</div>
                                        </div>
                                    </div>
                                )}

                                <div className="bi-summary-note" style={{ 
                                    borderTop: '1px solid #E5E7EB', 
                                    paddingTop: '20px', 
                                    fontSize: '0.75rem', 
                                    color: '#6B7280', 
                                    lineHeight: 1.6 
                                }}>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'start' }}>
                                        <i className="bi bi-shield-check" style={{ color: '#1ba352', fontSize: '0.9rem' }}></i>
                                        <span>Fully customizable. Our travel designers will tailor this route to your exact specifications.</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </ScrollReveal>

                    {/* Right side: Inquiry Form */}
                    <ScrollReveal delay={0.2}>
                        <div className="bi-form-card" style={{ 
                            background: 'white', 
                            borderRadius: '24px', 
                            padding: '40px',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
                            border: '1px solid #eee',
                            minHeight: '600px',
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            {submitted ? (
                                <div className="bi-submitted-box" style={{ textAlign: 'center', padding: '40px 0', margin: 'auto' }}>
                                    <div className="bi-submitted-icon" style={{ 
                                        width: '80px', 
                                        height: '80px', 
                                        background: 'var(--primary-green)', 
                                        color: 'white', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        fontSize: '2rem',
                                        margin: '0 auto 20px'
                                    }}>
                                        <i className="bi bi-check-lg"></i>
                                    </div>
                                    <h2 className="bi-submitted-title" style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Request Received!</h2>
                                    <p className="bi-submitted-desc" style={{ color: '#666', lineHeight: 1.6 }}>Thank you for providing such detailed information. Our travel experts are now crafting your perfect {pkg.name} itinerary. We'll be in touch via WhatsApp or Email within 24 hours.</p>
                                    <button 
                                        className="btn-modern btn-black bi-submitted-btn" 
                                        style={{ marginTop: '30px' }}
                                        onClick={() => navigate('/packages')}
                                    >
                                        Explore More Tours
                                    </button>
                                </div>
                            ) : (
                                <>
                                    {renderStepIndicator()}
                                    
                                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                                        <div className="step-content" style={{ flex: 1 }}>
                                            {currentStep === 1 && (
                                                <div className="animate-fade-in bi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div className="bi-step-heading-wrap" style={{ marginBottom: '24px' }}>
                                                        <h3 className="bi-step-title" style={{ margin: 0, fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.02em', color: '#222' }}>Traveller details</h3>
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="modern-label">Who are you traveling as?</label>
                                                        <div className="bi-traveler-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                                                            {['Solo Traveler', 'Couple / Friends', 'Family', 'Small Group', 'Large Group'].map((type, idx) => (
                                                                <div 
                                                                    key={type}
                                                                    className={`bi-traveler-pill${idx === 4 ? ' bi-traveler-last' : ''}`}
                                                                    onClick={() => setFormData({...formData, travelerType: type})}
                                                                    style={{
                                                                        padding: '14px',
                                                                        borderRadius: '8px',
                                                                        border: `2px solid ${formData.travelerType === type ? '#1ba352' : '#727272'}`,
                                                                        background: formData.travelerType === type ? 'rgba(27, 163, 82, 0.05)' : 'white',
                                                                        cursor: 'pointer',
                                                                        textAlign: 'center',
                                                                        fontSize: '0.85rem',
                                                                        fontWeight: 700,
                                                                        color: formData.travelerType === type ? '#1ba352' : '#121212',
                                                                        transition: 'all 0.2s ease'
                                                                    }}
                                                                >
                                                                    {type}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="modern-label">Lead Traveler Full Name</label>
                                                        <input 
                                                            type="text" required placeholder="Enter your full name" 
                                                            value={formData.userName}
                                                            onChange={(e) => setFormData({...formData, userName: e.target.value})}
                                                            className="modern-input"
                                                        />
                                                    </div>

                                                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                                        <div className="form-group">
                                                            <label className="modern-label">Email Address</label>
                                                            <input 
                                                                type="email" required placeholder="email@example.com" 
                                                                value={formData.userEmail}
                                                                onChange={(e) => setFormData({...formData, userEmail: e.target.value})}
                                                                className="modern-input"
                                                            />
                                                        </div>
                                                        <div className="form-group">
                                                            <label className="modern-label">WhatsApp / Phone</label>
                                                            <input 
                                                                type="tel" required placeholder="+1 234 567 890" 
                                                                value={formData.userPhone}
                                                                onChange={(e) => setFormData({...formData, userPhone: e.target.value})}
                                                                className="modern-input"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="modern-label">Emergency Contact Info</label>
                                                        <input 
                                                            type="text" placeholder="Name & Number (Relationship)" 
                                                            value={formData.emergencyContact}
                                                            onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                                                            className="modern-input"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {currentStep === 2 && (
                                                <div className="animate-fade-in bi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div className="bi-step-heading-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                                                        <div className="bi-step-icon-badge" style={{ width: '40px', height: '40px', background: '#121212', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                                                            <i className="bi bi-geo-alt"></i>
                                                        </div>
                                                        <h3 className="bi-step-title" style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>Logistics & Timing</h3>
                                                    </div>

                                                    {isShortTrip ? (
                                                        <>
                                                            <div className="form-group">
                                                                <label className="modern-label">Tour Start Date</label>
                                                                <input 
                                                                    type="date" required 
                                                                    value={formData.arrivalDate}
                                                                    onChange={(e) => setFormData({...formData, arrivalDate: e.target.value})}
                                                                    className="modern-input"
                                                                />
                                                            </div>

                                                            <div style={{
                                                                padding: '14px 16px',
                                                                borderRadius: '10px',
                                                                background: '#f0fdf4',
                                                                border: '1px solid #bbf7d0',
                                                                display: 'flex',
                                                                alignItems: 'flex-start',
                                                                gap: '12px',
                                                                fontSize: '0.84rem',
                                                                lineHeight: 1.55,
                                                                color: '#14532d'
                                                            }}>
                                                                <i className="bi bi-building-check" style={{ fontSize: '1.15rem', color: '#1ba352', marginTop: '2px', flexShrink: 0 }}></i>
                                                                <div>
                                                                    <strong style={{ display: 'block', marginBottom: '2px' }}>Hotel Pickup Only ({startCity} Area)</strong>
                                                                    For day trips and 2-day trips, pickup from Katunayake Airport (CMB) is not available. We pick up travelers directly from a hotel or accommodation in or near <strong>{startCity}</strong>.
                                                                </div>
                                                            </div>

                                                            <div className="form-group">
                                                                <label className="modern-label">Pickup Hotel / Accommodation (Near {startCity}) *</label>
                                                                <input 
                                                                    type="text" required
                                                                    value={formData.joiningPoint}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value;
                                                                        setFormData({...formData, joiningPoint: val});
                                                                        if (containsAirportPickup(val)) {
                                                                            setPickupError(`Katunayake Airport (CMB) / airport pickup is not available for day trips or 2-day trips. Please enter a hotel or accommodation in or near ${startCity}.`);
                                                                        } else if (pickupError) {
                                                                            setPickupError('');
                                                                        }
                                                                    }}
                                                                    className="modern-input"
                                                                    style={pickupError ? { borderColor: '#dc2626', background: '#fef2f2' } : undefined}
                                                                    placeholder={`e.g. Earl's Regency, Queen's Hotel, or your hotel near ${startCity}`}
                                                                />
                                                                {pickupError ? (
                                                                    <span style={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: 600, marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                                        <i className="bi bi-exclamation-circle-fill"></i>
                                                                        {pickupError}
                                                                    </span>
                                                                ) : (
                                                                    <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '6px', display: 'block' }}>
                                                                        Please mention the name (and address, if available) of your hotel or guesthouse in or near {startCity}.
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                                                <div className="form-group">
                                                                    <label className="modern-label">Arrival Date</label>
                                                                    <input 
                                                                        type="date" required 
                                                                        value={formData.arrivalDate}
                                                                        onChange={(e) => setFormData({...formData, arrivalDate: e.target.value})}
                                                                        className="modern-input"
                                                                    />
                                                                </div>
                                                                <div className="form-group">
                                                                    <label className="modern-label">Flight Number (Optional)</label>
                                                                    <input 
                                                                        type="text" placeholder="e.g. EK650" 
                                                                        value={formData.flightNumber}
                                                                        onChange={(e) => setFormData({...formData, flightNumber: e.target.value})}
                                                                        className="modern-input"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="form-group">
                                                                <label className="modern-label">Where should we pick you up?</label>
                                                                <input 
                                                                    type="text" required
                                                                    value={formData.joiningPoint}
                                                                    onChange={(e) => setFormData({...formData, joiningPoint: e.target.value})}
                                                                    className="modern-input"
                                                                    placeholder="e.g. Katunayake Airport, Hotel name..."
                                                                />
                                                                <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '6px', display: 'block' }}>
                                                                    Derived from this journey's official start point. Feel free to customize your exact hotel or pickup address.
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}

                                                    <div className="form-group">
                                                        <label className="modern-label">Transport Preference</label>
                                                        <div className="bi-transport-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                                            {[
                                                                { id: 'taxi', label: 'Private Car / SUV', icon: 'bi-car-front' },
                                                                { id: 'van', label: 'Private Van', icon: 'bi-bus-front' },
                                                                { id: 'tuktuk', label: 'Tuk Tuk', icon: 'bi-bicycle' }
                                                            ].map(opt => (
                                                                <div 
                                                                    key={opt.id}
                                                                    className="bi-transport-card"
                                                                    onClick={() => setFormData({...formData, transport: opt.id})}
                                                                    style={{
                                                                        padding: '15px 10px',
                                                                        borderRadius: '8px',
                                                                        border: `2px solid ${formData.transport === opt.id ? '#1ba352' : '#727272'}`,
                                                                        background: formData.transport === opt.id ? 'rgba(27, 163, 82, 0.05)' : 'white',
                                                                        cursor: 'pointer',
                                                                        textAlign: 'center',
                                                                        transition: 'all 0.2s ease'
                                                                    }}
                                                                >
                                                                    {opt.id === 'tuktuk' ? (
                                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', margin: '0 auto 5px auto', color: formData.transport === opt.id ? '#1ba352' : '#121212' }}>
                                                                            <path d="M6 7c0-2 2-3 6-3s6 1 6 3v4H6V7z" />
                                                                            <rect x="7" y="7" width="10" height="4" rx="0.5" />
                                                                            <path d="M5 11h14l-2 7H7l-2-7z" />
                                                                            <rect x="11.2" y="18" width="1.6" height="4" rx="0.5" fill="currentColor" stroke="none" />
                                                                            <rect x="4.5" y="17" width="1.6" height="4" rx="0.5" fill="currentColor" stroke="none" />
                                                                            <rect x="17.9" y="17" width="1.6" height="4" rx="0.5" fill="currentColor" stroke="none" />
                                                                            <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
                                                                        </svg>
                                                                    ) : (
                                                                        <i className={`bi ${opt.icon}`} style={{ display: 'block', fontSize: '1.2rem', marginBottom: '5px', color: formData.transport === opt.id ? '#1ba352' : '#121212' }}></i>
                                                                    )}
                                                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: formData.transport === opt.id ? '#1ba352' : '#121212' }}>{opt.label}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {currentStep === 3 && (
                                                <div className="animate-fade-in bi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div className="bi-step-heading-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                                                        <div className="bi-step-icon-badge" style={{ width: '40px', height: '40px', background: '#121212', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                                                            <i className="bi bi-people"></i>
                                                        </div>
                                                        <h3 className="bi-step-title" style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>Group & Stay</h3>
                                                    </div>

                                                    <div className="bi-counter-box" style={{ display: 'flex', flexDirection: 'column', gap: '15px', background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #727272' }}>
                                                        {[
                                                            { id: 'adults', label: 'Adults', sub: '10 years and above', count: formData.adults, min: 1 },
                                                            { id: 'kids', label: 'Children', sub: '5 - 10 years (50% Off)', count: formData.kids, min: 0 },
                                                            { id: 'infants', label: 'Infants', sub: '1 - 5 years (Free)', count: formData.infants, min: 0 }
                                                        ].map(item => (
                                                            <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                                                                <div>
                                                                    <div className="bi-counter-lbl" style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em' }}>{item.label}</div>
                                                                    <div className="bi-counter-sub" style={{ fontSize: '0.75rem', color: '#727272', fontWeight: 700 }}>{item.sub}</div>
                                                                </div>
                                                                <div className="bi-counter-controls" style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                                                                    <button 
                                                                        type="button"
                                                                        className="bi-counter-btn"
                                                                        onClick={() => setFormData({...formData, [item.id]: Math.max(item.min, item.count - 1)})}
                                                                        style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid #727272', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 700 }}
                                                                    >-</button>
                                                                    <span className="bi-counter-val" style={{ fontWeight: 800, minWidth: '24px', textAlign: 'center', fontSize: '1.1rem' }}>{item.count}</span>
                                                                    <button 
                                                                        type="button"
                                                                        className="bi-counter-btn"
                                                                        onClick={() => setFormData({...formData, [item.id]: item.count + 1})}
                                                                        style={{ width: '36px', height: '36px', borderRadius: '50%', border: '2px solid #1ba352', background: 'white', color: '#1ba352', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 700 }}
                                                                    >+</button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="modern-label">Room Preference</label>
                                                        <select 
                                                            value={formData.roomPreference}
                                                            onChange={(e) => setFormData({...formData, roomPreference: e.target.value})}
                                                            className="modern-select"
                                                        >
                                                            <option>Double Room</option>
                                                            <option>Twin Room (2 Single Beds)</option>
                                                            <option>Single Room (Solo)</option>
                                                            <option>Triple Room</option>
                                                            <option>Family Room (Large)</option>
                                                            <option>Suite / Premium</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            )}

                                            {currentStep === 4 && (
                                                <div className="animate-fade-in bi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div className="bi-step-heading-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                                        <div className="bi-step-icon-badge" style={{ width: '40px', height: '40px', background: '#1ba352', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                                                            <i className="bi bi-file-earmark-check"></i>
                                                        </div>
                                                        <div>
                                                            <h3 className="bi-step-title" style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>Travel & Verification Documents</h3>
                                                            <p className="bi-step-sub" style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#666' }}>Upload your travel documents now to fast-track your booking confirmation, or submit them closer to your departure.</p>
                                                        </div>
                                                    </div>

                                                    <div className="bi-doc-shield" style={{ padding: '14px 18px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '0.85rem', color: '#166534', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <i className="bi bi-shield-check" style={{ fontSize: '1.2rem', color: '#1ba352', flexShrink: 0 }}></i>
                                                        <span>All documents are securely encrypted and stored in our private compliance storage. Accepted formats: PDF, JPG, PNG (Max 5MB each).</span>
                                                    </div>

                                                    {docGlobalError && (
                                                        <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '0.85rem' }}>
                                                            {docGlobalError}
                                                        </div>
                                                    )}

                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                                                        <DocumentUploadField
                                                            id="passport"
                                                            label="Passport Copy (Photo Page)"
                                                            subtitle="Clear copy or photo of your passport information page with at least 6 months validity."
                                                            required={false}
                                                            icon="fa-solid fa-passport"
                                                            docState={documents.passport}
                                                            onFileSelected={handleFileSelected}
                                                            onRemoveFile={handleRemoveFile}
                                                        />

                                                        <DocumentUploadField
                                                            id="visa"
                                                            label="Sri Lanka ETA / Visa Copy"
                                                            subtitle="Electronic Travel Authorization (ETA) approval or Sri Lanka entry visa copy (if already obtained)."
                                                            required={false}
                                                            icon="fa-solid fa-stamp"
                                                            docState={documents.visa}
                                                            onFileSelected={handleFileSelected}
                                                            onRemoveFile={handleRemoveFile}
                                                        />

                                                        <DocumentUploadField
                                                            id="travelInsurance"
                                                            label="Travel & Medical Insurance Copy"
                                                            subtitle="Proof of international travel and medical coverage valid for the duration of your trip."
                                                            required={false}
                                                            icon="fa-solid fa-heart-pulse"
                                                            docState={documents.travelInsurance}
                                                            onFileSelected={handleFileSelected}
                                                            onRemoveFile={handleRemoveFile}
                                                        />

                                                        <DocumentUploadField
                                                            id="policeClearance"
                                                            label="Criminal Background Check / Police Clearance"
                                                            subtitle="Official police clearance or background check certificate for safety verification."
                                                            required={false}
                                                            icon="fa-solid fa-shield-halved"
                                                            docState={documents.policeClearance}
                                                            onFileSelected={handleFileSelected}
                                                            onRemoveFile={handleRemoveFile}
                                                        />

                                                        <div style={{
                                                            padding: '16px 18px',
                                                            background: hasMinorUnder16 ? '#f0fdf4' : '#f8fafc',
                                                            border: `1.5px solid ${hasMinorUnder16 ? '#86efac' : '#cbd5e1'}`,
                                                            borderRadius: '14px',
                                                            transition: 'all 0.2s ease'
                                                        }}>
                                                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: (formData.kids > 0 || formData.infants > 0) ? 'default' : 'pointer' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={hasMinorUnder16}
                                                                    disabled={formData.kids > 0 || formData.infants > 0}
                                                                    onChange={(e) => setFormData({ ...formData, hasUnder16: e.target.checked })}
                                                                    style={{ width: '19px', height: '19px', marginTop: '2px', accentColor: '#1ba352', flexShrink: 0, cursor: (formData.kids > 0 || formData.infants > 0) ? 'default' : 'pointer' }}
                                                                />
                                                                <div style={{ flex: 1 }}>
                                                                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
                                                                        Booking or family includes a traveler under 16 years old
                                                                    </div>
                                                                    <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '3px', lineHeight: 1.45 }}>
                                                                        {formData.kids > 0 || formData.infants > 0
                                                                            ? 'Automatically enabled because you selected children or infants in your group. You may upload a signed Parental Consent form below (optional).'
                                                                            : 'Check this if you or any family/group member is under 16 to reveal the optional Parental Consent upload.'}
                                                                    </div>
                                                                </div>
                                                            </label>
                                                        </div>

                                                        {hasMinorUnder16 && (
                                                            <DocumentUploadField
                                                                id="parentalConsent"
                                                                label="Parental / Guardian Consent Form (Under 16)"
                                                                subtitle="Signed consent letter from a parent or legal guardian for travelers under 16 years old. Optional — you may upload now or provide it before departure."
                                                                required={false}
                                                                icon="fa-solid fa-file-signature"
                                                                docState={documents.parentalConsent}
                                                                onFileSelected={handleFileSelected}
                                                                onRemoveFile={handleRemoveFile}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {currentStep === 5 && (
                                                <div className="animate-fade-in bi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div className="bi-step-heading-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                                                        <div className="bi-step-icon-badge" style={{ width: '40px', height: '40px', background: '#121212', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                                                            <i className="bi bi-heart"></i>
                                                        </div>
                                                        <h3 className="bi-step-title" style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.03em' }}>Requirements & Impact</h3>
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="modern-label">Dietary & Health Notes</label>
                                                        <textarea 
                                                            placeholder="Vegetarian, Allergies, or specific health requirements..." 
                                                            value={formData.dietary}
                                                            onChange={(e) => setFormData({...formData, dietary: e.target.value})}
                                                            className="modern-textarea"
                                                            style={{ minHeight: '80px' }}
                                                        ></textarea>
                                                    </div>

                                                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                                        <div className="form-group">
                                                            <label className="modern-label">Physical Fitness Level</label>
                                                            <select 
                                                                value={formData.fitnessLevel}
                                                                onChange={(e) => setFormData({...formData, fitnessLevel: e.target.value})}
                                                                className="modern-select"
                                                            >
                                                                <option>Low (Easy walks)</option>
                                                                <option>Moderate (Standard hikes)</option>
                                                                <option>High (Challenging treks)</option>
                                                            </select>
                                                        </div>
                                                        <div className="form-group">
                                                            <label className="modern-label">Special Occasion?</label>
                                                            <input 
                                                                type="text" placeholder="Honeymoon, Birthday..." 
                                                                value={formData.specialOccasion}
                                                                onChange={(e) => setFormData({...formData, specialOccasion: e.target.value})}
                                                                className="modern-input"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="bi-vol-checkbox-box" style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '16px', border: '1px solid #727272', borderRadius: '8px' }}>
                                                            <input 
                                                                type="checkbox" checked={formData.wantsVolunteering}
                                                                onChange={(e) => setFormData({...formData, wantsVolunteering: e.target.checked})}
                                                                style={{ width: '20px', height: '20px', flexShrink: 0, accentColor: '#1ba352' }}
                                                            />
                                                            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#121212' }}>
                                                                I'm interested in impactful volunteering activities during my journey.
                                                            </span>
                                                        </label>
                                                    </div>

                                                    <div className="form-group">
                                                        <label className="modern-label">Additional Information</label>
                                                        <textarea 
                                                            placeholder="Anything else we should know to make your trip perfect..." 
                                                            value={formData.additionalInfo}
                                                            onChange={(e) => setFormData({...formData, additionalInfo: e.target.value})}
                                                            className="modern-textarea"
                                                            style={{ minHeight: '100px' }}
                                                        ></textarea>
                                                    </div>

                                                    <div className="ds-form-agreements" style={{ margin: '25px 0', display: 'flex', flexDirection: 'column', gap: '15px', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'left' }}>
                                                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                                                            <input 
                                                                type="checkbox" 
                                                                checked={termsAccepted} 
                                                                onChange={(e) => setTermsAccepted(e.target.checked)} 
                                                                required 
                                                                style={{ width: '18px', height: '18px', flexShrink: 0, marginTop: '2px', accentColor: '#1ba352', cursor: 'pointer' }} 
                                                            />
                                                            <span>I agree to the <Link to="/terms-and-conditions" target="_blank" style={{ color: '#1ba352', textDecoration: 'underline' }}>Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" style={{ color: '#1ba352', textDecoration: 'underline' }}>Privacy Policy</Link>. *</span>
                                                        </label>

                                                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                                                            <input 
                                                                type="checkbox" 
                                                                checked={ndaAccepted} 
                                                                onChange={(e) => setNdaAccepted(e.target.checked)} 
                                                                disabled={ndaDetails.signed} 
                                                                required 
                                                                style={{ width: '18px', height: '18px', flexShrink: 0, marginTop: '2px', accentColor: '#1ba352', cursor: 'pointer' }} 
                                                            />
                                                            {ndaDetails.signed ? (
                                                                <span style={{ color: '#168a45', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                                                    <i className="fa-solid fa-circle-check"></i> Verified DocuSign Signature Applied <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', opacity: 0.8 }}>({ndaDetails.envelopeId.slice(0, 11)}...)</span>
                                                                </span>
                                                            ) : (
                                                                <span>I agree to the <Link to="/nda" target="_blank" onClick={(e) => { e.preventDefault(); setIsNdaModalOpen(true); }} style={{ color: '#1ba352', textDecoration: 'underline' }}>Non-Disclosure Agreement (NDA)</Link> (DocuSign Required). *</span>
                                                            )}
                                                        </label>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="form-footer" style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
                                            {currentStep > 1 && (
                                                <button type="button" onClick={prevStep} className="btn-modern btn-outline" style={{ flex: 1, padding: '14px' }}>
                                                    Back
                                                </button>
                                            )}
                                            <button type="submit" className="btn-modern btn-black" disabled={loading} style={{ flex: 2, padding: '14px' }}>
                                                {loading ? 'Submitting...' : (currentStep === 5 ? 'Confirm & Send Detailed Inquiry' : 'Continue to Next Step')}
                                            </button>
                                        </div>
                                        <p style={{ fontSize: '0.75rem', color: '#999', textAlign: 'center', marginTop: '20px' }}>
                                            {currentStep === 5 && 'By clicking "Confirm & Send Detailed Inquiry", you agree to be contacted by our travel team.'}
                                        </p>
                                    </form>
                                </>
                            )}
                        </div>
                    </ScrollReveal>
                </div>
            </div>

            <DocuSignModal 
                isOpen={isNdaModalOpen} 
                onClose={() => setIsNdaModalOpen(false)} 
                onSignComplete={handleNdaSignComplete} 
                defaultName={formData.userName}
                defaultEmail={formData.userEmail}
            />

            <style dangerouslySetInnerHTML={{ __html: `
                .animate-fade-in {
                    animation: fadeIn 0.4s ease forwards;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(12px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulseGlow {
                    0%, 100% { opacity: 0.95; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.01); box-shadow: 0 0 25px rgba(27, 163, 82, 0.18); }
                }

                /* Spotify-inspired Form Styles */
                .modern-input, .modern-select, .modern-textarea {
                    width: 100%;
                    padding: 14px 18px;
                    background: #ffffff;
                    border: 1px solid #727272;
                    border-radius: 4px;
                    font-size: 1rem;
                    color: #121212;
                    transition: all 0.2s ease;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                }

                .modern-input:hover, .modern-select:hover, .modern-textarea:hover {
                    border-color: #111;
                }

                .modern-input:focus, .modern-select:focus, .modern-textarea:focus {
                    outline: none;
                    border: 2px solid #1ba352;
                    padding: 13px 17px; /* Adjust for border width change */
                }

                .modern-label {
                    display: block;
                    font-size: 0.875rem;
                    font-weight: 700;
                    margin-bottom: 8px;
                    color: #121212;
                    letter-spacing: -0.02em;
                }

                .btn-modern {
                    border-radius: 500px; /* Spotify Pill Shape */
                    font-weight: 700;
                    text-transform: none;
                    letter-spacing: 0.5px;
                    transition: transform 0.1s ease, background 0.2s ease;
                    cursor: pointer;
                    border: none;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                }

                .btn-modern:active {
                    transform: scale(0.95);
                }

                .btn-black {
                    background: #1a2332;
                    color: white;
                }

                .btn-black:hover {
                    background: #151d2b;
                }

                .btn-outline {
                    background: transparent;
                    border: 1px solid #727272 !important;
                    color: #121212;
                }

                .btn-outline:hover {
                    border-color: #121212 !important;
                    background: #f6f6f6;
                }

                .btn-modern:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                /* Step Indicators */
                .step-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #b3b3b3;
                    transition: all 0.3s ease;
                }
                .step-dot.active {
                    background: #1ba352;
                    transform: scale(1.3);
                }

                .bi-mobile-stepper {
                    display: none;
                }

                @media (max-width: 992px) {
                    .inquiry-grid {
                        grid-template-columns: 1fr !important;
                        gap: 20px !important;
                    }
                    .bi-summary-card {
                        position: static !important;
                    }
                }

                @media (max-width: 768px) {
                    .inquiry-page {
                        padding: 12px 12px 48px !important;
                        background: #f8fafc !important;
                    }
                    .inquiry-page .container {
                        padding: 0 !important;
                    }
                    .bi-page-header {
                        margin-bottom: 16px !important;
                        text-align: center;
                    }
                    .bi-eyebrow {
                        font-size: 0.66rem !important;
                        letter-spacing: 1.5px !important;
                        margin-bottom: 5px !important;
                    }
                    .inquiry-page h1.bi-main-title {
                        font-size: 1.45rem !important;
                        line-height: 1.2 !important;
                        margin: 0 !important;
                    }

                    /* Bring a Friend Card */
                    .bi-friend-card {
                        padding: 14px 13px !important;
                        border-radius: 16px !important;
                        margin-bottom: 16px !important;
                        gap: 11px !important;
                    }
                    .bi-friend-icon {
                        width: 34px !important;
                        height: 34px !important;
                        border-radius: 10px !important;
                        font-size: 1rem !important;
                    }
                    .inquiry-page h3.bi-friend-title {
                        font-size: 0.96rem !important;
                        margin-bottom: 5px !important;
                    }
                    .bi-friend-desc {
                        font-size: 0.78rem !important;
                        line-height: 1.48 !important;
                        margin-bottom: 10px !important;
                    }
                    .bi-friend-notes {
                        padding-top: 10px !important;
                        gap: 6px !important;
                    }
                    .bi-friend-notes-lbl {
                        font-size: 0.68rem !important;
                    }
                    .bi-friend-note-item {
                        font-size: 0.74rem !important;
                        line-height: 1.38 !important;
                    }

                    /* Grid & Tour Summary Card */
                    .inquiry-grid {
                        grid-template-columns: 1fr !important;
                        gap: 16px !important;
                    }
                    .bi-summary-card {
                        border-radius: 18px !important;
                        box-shadow: 0 10px 24px rgba(27, 163, 82, 0.06) !important;
                    }
                    .bi-summary-hero {
                        height: 155px !important;
                    }
                    .bi-signature-badge {
                        top: 12px !important;
                        right: 12px !important;
                        padding: 4px 10px !important;
                    }
                    .bi-summary-hero-text {
                        bottom: 14px !important;
                        left: 14px !important;
                        right: 14px !important;
                    }
                    .inquiry-page h3.bi-summary-tour-name {
                        font-size: 1.15rem !important;
                        margin-bottom: 4px !important;
                    }
                    .bi-summary-tour-desc {
                        font-size: 0.73rem !important;
                        line-height: 1.38 !important;
                    }
                    .bi-summary-body {
                        padding: 14px !important;
                    }
                    .bi-meta-pills {
                        gap: 6px !important;
                        margin-bottom: 14px !important;
                    }
                    .bi-meta-pill {
                        font-size: 0.72rem !important;
                        padding: 5px 10px !important;
                        gap: 5px !important;
                    }
                    .bi-price-card {
                        padding: 14px !important;
                        border-radius: 14px !important;
                        margin-bottom: 14px !important;
                    }
                    .bi-price-title {
                        font-size: 0.94rem !important;
                        margin-bottom: 12px !important;
                    }
                    .bi-price-rows {
                        font-size: 0.84rem !important;
                        gap: 8px !important;
                    }
                    .bi-price-sub {
                        font-size: 0.74rem !important;
                    }
                    .bi-price-strike {
                        font-size: 0.8rem !important;
                    }
                    .bi-price-total-lbl {
                        font-size: 0.9rem !important;
                    }
                    .bi-price-total-val {
                        font-size: 1.15rem !important;
                    }
                    .bi-impact-box {
                        padding: 11px 12px !important;
                        border-radius: 12px !important;
                        margin-bottom: 12px !important;
                    }
                    .bi-summary-note {
                        padding-top: 12px !important;
                        font-size: 0.72rem !important;
                        line-height: 1.45 !important;
                    }

                    /* Form Card & Mobile Stepper */
                    .bi-form-card {
                        padding: 18px 14px !important;
                        border-radius: 18px !important;
                        min-height: 0 !important;
                        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05) !important;
                    }
                    .bi-desktop-stepper {
                        display: none !important;
                    }
                    .bi-mobile-stepper {
                        display: block;
                        margin-bottom: 18px;
                        padding-bottom: 14px;
                        border-bottom: 1px solid #f1f5f9;
                    }
                    .bi-mobile-stepper-top {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        margin-bottom: 10px;
                        gap: 8px;
                    }
                    .bi-mobile-stepper-left {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        min-width: 0;
                    }
                    .bi-step-pill {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        color: #fff;
                        font-size: 0.68rem;
                        font-weight: 800;
                        padding: 4px 10px;
                        border-radius: 999px;
                        white-space: nowrap;
                        letter-spacing: 0.3px;
                        box-shadow: 0 4px 10px rgba(59, 127, 186, 0.25);
                    }
                    .bi-step-name {
                        font-size: 0.78rem;
                        font-weight: 700;
                        color: #475569;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .bi-step-percent {
                        font-size: 0.74rem;
                        font-weight: 800;
                        color: #3b7fba;
                        white-space: nowrap;
                    }
                    .bi-mobile-segments {
                        display: grid;
                        grid-template-columns: repeat(5, 1fr);
                        gap: 6px;
                    }
                    .bi-mobile-seg {
                        height: 5px;
                        border-radius: 999px;
                        background: #e2e8f0;
                        transition: all 0.3s ease;
                    }
                    .bi-mobile-seg.past {
                        background: #1ba352;
                    }
                    .bi-mobile-seg.active {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        box-shadow: 0 2px 6px rgba(59, 127, 186, 0.3);
                    }

                    /* Step Content & Form Controls */
                    .bi-step-stack {
                        gap: 14px !important;
                    }
                    .bi-step-heading-wrap {
                        margin-bottom: 6px !important;
                    }
                    .bi-step-heading-row {
                        margin-bottom: 6px !important;
                        gap: 10px !important;
                    }
                    .bi-step-icon-badge {
                        width: 32px !important;
                        height: 32px !important;
                        font-size: 0.95rem !important;
                    }
                    .inquiry-page h3.bi-step-title {
                        font-size: 1.12rem !important;
                        line-height: 1.25 !important;
                    }
                    .bi-step-sub {
                        font-size: 0.76rem !important;
                        line-height: 1.4 !important;
                    }
                    .form-row {
                        grid-template-columns: 1fr !important;
                        gap: 14px !important;
                    }
                    .modern-label {
                        font-size: 0.74rem !important;
                        margin-bottom: 6px !important;
                        color: #334155 !important;
                    }
                    .modern-input, .modern-select, .modern-textarea {
                        padding: 11px 13px !important;
                        border-radius: 12px !important;
                        border: 1.5px solid #cbd5e1 !important;
                        font-size: 0.88rem !important;
                        box-sizing: border-box !important;
                    }
                    .modern-input:focus, .modern-select:focus, .modern-textarea:focus {
                        border: 1.5px solid #3b7fba !important;
                        padding: 11px 13px !important;
                        box-shadow: 0 0 0 3px rgba(59, 127, 186, 0.12);
                    }
                    .modern-textarea {
                        min-height: 82px !important;
                    }

                    /* Step 1: Traveler Type Grid */
                    .bi-traveler-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                        gap: 8px !important;
                    }
                    .bi-traveler-pill {
                        padding: 10px 8px !important;
                        border-radius: 11px !important;
                        font-size: 0.78rem !important;
                        border-width: 1.5px !important;
                    }
                    .bi-traveler-pill.bi-traveler-last {
                        grid-column: 1 / -1;
                    }

                    /* Step 2: Transport Cards */
                    .bi-transport-grid {
                        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                        gap: 8px !important;
                    }
                    .bi-transport-card {
                        padding: 11px 6px !important;
                        border-radius: 12px !important;
                        border-width: 1.5px !important;
                    }
                    .bi-transport-card span {
                        font-size: 0.69rem !important;
                        line-height: 1.25;
                        display: block;
                    }

                    /* Step 3: Counters */
                    .bi-counter-box {
                        padding: 14px 13px !important;
                        border-radius: 14px !important;
                        border-color: #e2e8f0 !important;
                        gap: 12px !important;
                    }
                    .bi-counter-lbl {
                        font-size: 0.88rem !important;
                    }
                    .bi-counter-sub {
                        font-size: 0.71rem !important;
                    }
                    .bi-counter-controls {
                        gap: 12px !important;
                    }
                    .bi-counter-btn {
                        width: 32px !important;
                        height: 32px !important;
                        font-size: 1.05rem !important;
                    }
                    .bi-counter-val {
                        font-size: 0.96rem !important;
                    }

                    /* Step 4: Documents */
                    .bi-doc-shield {
                        padding: 11px 12px !important;
                        border-radius: 12px !important;
                        font-size: 0.76rem !important;
                        line-height: 1.45;
                        align-items: flex-start !important;
                    }
                    .doc-upload-card {
                        padding: 14px 12px !important;
                        border-radius: 16px !important;
                        gap: 12px !important;
                    }
                    .doc-upload-header {
                        gap: 8px !important;
                    }
                    .doc-upload-icon-box {
                        width: 36px !important;
                        height: 36px !important;
                        border-radius: 11px !important;
                        font-size: 1rem !important;
                    }
                    .doc-upload-title {
                        font-size: 0.88rem !important;
                    }
                    .doc-upload-subtitle {
                        font-size: 0.74rem !important;
                    }
                    .doc-upload-dropzone {
                        padding: 16px 12px !important;
                        border-radius: 13px !important;
                        gap: 6px !important;
                    }
                    .doc-upload-dropzone-icon {
                        width: 40px !important;
                        height: 40px !important;
                        border-radius: 12px !important;
                        font-size: 1.05rem !important;
                    }
                    .doc-upload-dropzone-title {
                        font-size: 0.82rem !important;
                    }
                    .doc-upload-dropzone-sub {
                        font-size: 0.72rem !important;
                    }
                    .doc-upload-select-btn {
                        padding: 9px 18px !important;
                        font-size: 0.78rem !important;
                        margin-top: 4px !important;
                    }
                    .doc-upload-file-row {
                        padding: 10px 12px !important;
                        border-radius: 12px !important;
                    }
                    .doc-upload-file-meta {
                        min-width: 0 !important;
                    }

                    /* Step 5: Volunteering & Agreements */
                    .bi-vol-checkbox-box {
                        padding: 12px !important;
                        border-radius: 12px !important;
                        border-color: #cbd5e1 !important;
                        gap: 10px !important;
                    }
                    .bi-vol-checkbox-box span {
                        font-size: 0.8rem !important;
                        line-height: 1.4 !important;
                    }
                    .ds-form-agreements {
                        padding: 14px 12px !important;
                        margin: 12px 0 !important;
                        gap: 12px !important;
                    }
                    .ds-form-agreements label {
                        font-size: 0.78rem !important;
                        line-height: 1.45 !important;
                        gap: 10px !important;
                    }

                    /* Footer Actions */
                    .form-footer {
                        gap: 10px !important;
                        margin-top: 20px !important;
                    }
                    .form-footer .btn-modern {
                        padding: 12px 14px !important;
                        font-size: 0.84rem !important;
                    }
                    .form-footer .btn-black {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%) !important;
                        box-shadow: 0 6px 16px rgba(59, 127, 186, 0.28);
                    }

                    /* Submitted Screen */
                    .bi-submitted-box {
                        padding: 16px 0 !important;
                    }
                    .bi-submitted-icon {
                        width: 60px !important;
                        height: 60px !important;
                        font-size: 1.6rem !important;
                        margin-bottom: 14px !important;
                    }
                    .inquiry-page h2.bi-submitted-title {
                        font-size: 1.25rem !important;
                    }
                    .bi-submitted-desc {
                        font-size: 0.82rem !important;
                    }
                    .bi-submitted-btn {
                        margin-top: 20px !important;
                        padding: 12px 24px !important;
                        font-size: 0.85rem !important;
                    }
                }
            `}} />
        </div>
    );
};

export default BookingInquiryPage;
