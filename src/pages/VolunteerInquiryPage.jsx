import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import ScrollReveal from '../components/ScrollReveal';
import emailjs from '@emailjs/browser';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import DocuSignModal from '../components/DocuSignModal';
import { useCurrency } from '../context/CurrencyContext';
import { getProgramPriceDetails } from './VolunteerPage';
import DocumentUploadField, { validateFileClientSide, formatFileSize } from '../components/DocumentUploadField';

const VolunteerInquiryPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { formatPrice } = useCurrency();
    const initialProgram = searchParams.get('program') || 'Short-Term Impact (1 Week)';
    const initialSkills = searchParams.get('skills') || '';
    
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 7;
    const isSending = useRef(false);
    
    const [formData, setFormData] = useState({
        // Step 1: Personal
        userName: '',
        userEmail: '',
        userPhone: '',
        userCountry: '',
        userGender: 'Select Gender',
        userAge: '',
        hasUnder16: false,
        userOccupation: '',
        
        // Step 2: Program
        program: initialProgram,
        volunteerProject: initialProgram || '',
        startDate: '',
        duration: (initialProgram === 'Breathe Sri Lanka') ? '27 Days (Full Program)' : (initialProgram === 'Ceylon Skill Odyssey') ? '7 Days (Full Program)' : '1 Week',
        projectFocus: '',
        arrivalMethod: 'Flight',
        flightNumber: '',
        arrivalTime: '',
        airline: '',
        flightNotes: '',
        overlandNotes: '',
        
        // Step 3: Emergency
        emergencyName: '',
        emergencyRelation: '',
        emergencyPhone: '',
        
        // Step 4: Skills & Motivation
        skills: initialSkills,
        motivation: '',
        referral: 'Social Media',
        
        // Step 5: Declarations
        hasBackgroundCheck: false,
        hasInsurance: false,
        dietary: '',
        medicalNotes: ''
    });

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [ndaAccepted, setNdaAccepted] = useState(false);
    const [isNdaModalOpen, setIsNdaModalOpen] = useState(false);
    const [ndaDetails, setNdaDetails] = useState({ signed: false, envelopeId: '' });
    const [durationCategory, setDurationCategory] = useState('weeks');
    const [mixMonths, setMixMonths] = useState('3 Months');
    const [mixWeeks, setMixWeeks] = useState('2 Weeks');

    // Document Uploads State (Passport, Visa, Criminal Background Check)
    const [documents, setDocuments] = useState({
        passport: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
            status: 'idle', // 'idle' | 'uploading' | 'success' | 'error'
            errorMessage: '',
            previewUrl: null
        },
        visa: {
            file: null,
            fileName: '',
            fileSize: 0,
            fileType: '',
            fileUrl: '',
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
            status: 'idle',
            errorMessage: '',
            previewUrl: null
        }
    });
    const [docGlobalError, setDocGlobalError] = useState('');

    const parsedApplicantAge = parseInt(formData.userAge, 10);
    const isApplicantUnder16 = !isNaN(parsedApplicantAge) && parsedApplicantAge > 0 && parsedApplicantAge < 16;
    const hasUnder16Participant = isApplicantUnder16 || formData.hasUnder16;

    const validateAllDocuments = () => {
        const docLabels = {
            passport: 'Passport Copy',
            visa: 'Visa Copy',
            policeClearance: 'Criminal Background Check / Police Clearance',
            travelInsurance: 'Travel Insurance Policy'
        };

        const missing = [];
        const failed = [];
        const inProgress = [];

        Object.keys(docLabels).forEach(key => {
            const doc = documents[key];
            if (!doc || doc.status === 'idle' || !doc.fileName) {
                missing.push(docLabels[key]);
            } else if (doc.status === 'uploading') {
                inProgress.push(docLabels[key]);
            } else if (doc.status === 'error' || doc.status !== 'success') {
                failed.push(docLabels[key]);
            }
        });

        if (documents.parentalConsent?.status === 'uploading') {
            inProgress.push('Parental / Guardian Consent Form');
        }

        if (inProgress.length > 0) {
            return {
                isValid: false,
                message: `Please wait for ${inProgress.join(', ')} to finish uploading before proceeding.`
            };
        }

        if (missing.length > 0 || failed.length > 0) {
            const issues = [];
            if (missing.length > 0) issues.push(`Missing: ${missing.join(', ')}`);
            if (failed.length > 0) issues.push(`Upload failed: ${failed.join(', ')}`);
            return {
                isValid: false,
                message: `All four required documents must be uploaded and successfully verified: ${issues.join(' | ')}.`
            };
        }

        return { isValid: true, message: null };
    };

    const handleFileSelected = async (docId, file) => {
        setDocGlobalError('');

        // 1. Client-side validation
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
            try {
                preview = URL.createObjectURL(file);
            } catch (e) {}
        }

        // Set uploading state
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

        // 2. Read as base64 and send to server for server-side validation & storage
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64Data = reader.result;
            try {
                // Determine clean volunteer identifier for private storage pathing
                const volunteerId = user?.id || (formData.userEmail ? formData.userEmail.toLowerCase().trim().replace(/[^a-z0-9]/g, '_') : 'guest_applicant');
                const response = await fetch('/api/upload-document', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        docType: docId === 'parentalConsent' ? 'parental_consent' : docId,
                        fileName: file.name,
                        fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
                        fileData: base64Data,
                        volunteerId: volunteerId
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

                // Auto-confirm background check declaration checkbox when police clearance is verified
                if (docId === 'policeClearance') {
                    setFormData(f => ({ ...f, hasBackgroundCheck: true }));
                }
                if (docId === 'travelInsurance') {
                    setFormData(f => ({ ...f, hasInsurance: true }));
                }
            } catch (err) {
                console.error(`Upload error for ${docId}:`, err);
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
                    status: 'idle',
                    errorMessage: '',
                    previewUrl: null
                }
            };
        });
        setDocGlobalError('');
    };

    useEffect(() => {
        if (durationCategory === 'mix') {
            setFormData(prev => ({
                ...prev,
                duration: `${mixMonths}, ${mixWeeks}`
            }));
        }
    }, [durationCategory, mixMonths, mixWeeks]);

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
    }, []);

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

    const nextStep = () => {
        if (currentStep < totalSteps) setCurrentStep(prev => prev + 1);
    };
    const prevStep = () => setCurrentStep(prev => prev - 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (currentStep < totalSteps) {
            // When leaving Step 6 (Documents), validate that all 3 required documents are verified
            if (currentStep === 6) {
                const docCheck = validateAllDocuments();
                if (!docCheck.isValid) {
                    setDocGlobalError(docCheck.message);
                    return;
                }
            }
            nextStep();
            return;
        }

        // Final verification check for documents before submit
        const docCheck = validateAllDocuments();
        if (!docCheck.isValid) {
            alert(docCheck.message);
            setDocGlobalError(docCheck.message);
            setCurrentStep(6);
            return;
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

        // Auto-fix typos
        let cleanEmail = formData.userEmail.trim().toLowerCase();
        if (cleanEmail.endsWith('@gmai.com')) cleanEmail = cleanEmail.replace('@gmai.com', '@gmail.com');

        const SERVICE_ID = "service_95ud991";
        const TEMPLATE_ID_ADMIN = "template_isr2x0x"; 
        const TEMPLATE_ID_USER = "template_88vx3ml";   
        const PUBLIC_KEY = "Z-S0sHMSNtxZTuFwF";

        const ndaSignedName = localStorage.getItem('nda_signed_name') || '';
        const ndaSignedDate = localStorage.getItem('nda_signed_date') || '';
        const ndaEnvelopeId = localStorage.getItem('nda_docusign_envelope') || '';
        
        const ndaManifest = `
                --- MUTUAL NDA AGREEMENT ---
                Status: SIGNED & SECURE
                Signer Legal Name: ${ndaSignedName}
                Signature Timestamp: ${ndaSignedDate}
                DocuSign Envelope ID: ${ndaEnvelopeId}
        `;

        const templateParams = {
            name: formData.userName,
            email: cleanEmail,
            reply_to: cleanEmail,
            admin_email: "hello@givebackjourney.com",
            phone: formData.userPhone,
            tour_package: `VOLUNTEER APPLICATION: ${formData.program}`,
            booking_date: `${formData.startDate} (${formData.arrivalMethod === 'Flight' ? `Flight: ${formData.flightNumber}${formData.airline ? ` (${formData.airline})` : ''}` : `Overland${formData.overlandNotes ? ` - Notes: ${formData.overlandNotes}` : ''}`} at ${formData.arrivalTime})`,
            submitted_at: new Date().toLocaleString(),
            to_email: "hello@givebackjourney.com",

            // Detailed granular parameters
            user_name: formData.userName,
            user_email: cleanEmail,
            user_phone: formData.userPhone,
            user_country: formData.userCountry,
            user_gender: formData.userGender,
            user_age: formData.userAge,
            user_occupation: formData.userOccupation,
            
            program_project: formData.volunteerProject,
            program_duration: formData.duration,
            program_fee: priceDetails ? formatPrice(priceDetails.total) : '—',
            
            arrival_date: formData.startDate,
            arrival_method: formData.arrivalMethod,
            arrival_time: formData.arrivalTime,
            flight_airline: formData.airline || 'N/A',
            flight_number: formData.flightNumber || 'N/A',
            flight_notes: formData.flightNotes || 'N/A',
            overland_notes: formData.overlandNotes || 'N/A',
            
            emergency_name: formData.emergencyName,
            emergency_relation: formData.emergencyRelation,
            emergency_phone: formData.emergencyPhone,
            
            motivation: formData.motivation,
            skills: formData.skills || 'N/A',
            referral: formData.referral,
            
            background_check: formData.hasBackgroundCheck ? 'YES' : 'NO',
            travel_insurance: formData.hasInsurance ? 'YES' : 'NO',
            dietary: formData.dietary || 'None',
            medical_notes: formData.medicalNotes || 'None',
            
            nda_signed_name: ndaSignedName || 'N/A',
            nda_signed_date: ndaSignedDate || 'N/A',
            nda_envelope_id: ndaEnvelopeId || 'N/A',

            // Required Verification Documents
            passport_document: documents.passport.fileName || 'N/A',
            passport_url: documents.passport.fileUrl || 'N/A',
            visa_document: documents.visa.fileName || 'N/A',
            visa_url: documents.visa.fileUrl || 'N/A',
            police_clearance_document: documents.policeClearance.fileName || 'N/A',
            police_clearance_url: documents.policeClearance.fileUrl || 'N/A',
            has_under_16: hasUnder16Participant ? 'Yes' : 'No',
            parental_consent_document: documents.parentalConsent.fileName || 'Not provided',
            parental_consent_url: documents.parentalConsent.fileUrl || 'N/A',
            documents_verified: 'YES - All 3 Required Documents Verified & Uploaded',
            documents_summary: `Passport: ${documents.passport.fileName} (${formatFileSize(documents.passport.fileSize)}), Visa: ${documents.visa.fileName} (${formatFileSize(documents.visa.fileSize)}), Police Clearance: ${documents.policeClearance.fileName} (${formatFileSize(documents.policeClearance.fileSize)})`,

            additional_info: `
                --- PERSONAL ---
                Country: ${formData.userCountry}
                Gender: ${formData.userGender}
                Age: ${formData.userAge}
                Occupation: ${formData.userOccupation}

                --- PROGRAM ---
                Project: ${formData.projectFocus}
                Duration: ${formData.duration}
                Arrival Date: ${formData.startDate}
                Arrival Method: ${formData.arrivalMethod}
                Arrival Time: ${formData.arrivalTime}
                ${formData.arrivalMethod === 'Flight' ? `Airline: ${formData.airline || 'N/A'}
                Flight Number: ${formData.flightNumber || 'N/A'}
                Flight Details: ${formData.flightNotes || 'None'}` : `Overland Transfer${formData.overlandNotes ? ` (Notes: ${formData.overlandNotes})` : ''}`}

                --- EMERGENCY ---
                Contact: ${formData.emergencyName} (${formData.emergencyRelation})
                Phone: ${formData.emergencyPhone}

                --- EXPERIENCE ---
                Motivation: ${formData.motivation}
                Skills: ${formData.skills}
                Referral: ${formData.referral}

                --- REQUIRED DOCUMENTS (VERIFIED) ---
                Passport Copy: ${documents.passport.fileName} (${formatFileSize(documents.passport.fileSize)})
                Visa Copy: ${documents.visa.fileName} (${formatFileSize(documents.visa.fileSize)})
                Police Clearance Certificate: ${documents.policeClearance.fileName} (${formatFileSize(documents.policeClearance.fileSize)})
                Parental Consent (Under 16): ${documents.parentalConsent.fileName ? `${documents.parentalConsent.fileName} (${formatFileSize(documents.parentalConsent.fileSize)})` : (hasUnder16Participant ? 'Not provided / Pending later submission' : 'Not applicable')}

                --- DECLARATIONS ---
                Background Check: ${formData.hasBackgroundCheck ? 'YES' : 'NO'}
                Insurance: ${formData.hasInsurance ? 'YES' : 'NO'}
                Dietary: ${formData.dietary}
                Medical: ${formData.medicalNotes}
                ${ndaManifest}
            `
        };

        try {
            // Check local session or match profile by email
            const { data: { session } } = await supabase.auth.getSession();
            let resolvedVolunteerId = session?.user?.id || user?.id || null;

            // 1. Identify or link existing customer profile if not logged in
            if (!resolvedVolunteerId && cleanEmail) {
                try {
                    const { data: matchedProfile } = await supabase
                        .from('profiles')
                        .select('id')
                        .eq('email', cleanEmail)
                        .maybeSingle();
                    if (matchedProfile?.id) {
                        resolvedVolunteerId = matchedProfile.id;
                    }
                } catch (profErr) {
                    console.warn('Profile lookup notice:', profErr);
                }
            }

            const cleanPrice = priceDetails ? priceDetails.total : 0;
            const booking_reference = `GBJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

            // 1a. SAVE TO DATABASE FIRST (BOOKING)
            const { data: bookingData, error: bookingError } = await supabase
                .from('bookings')
                .insert({
                    user_id: resolvedVolunteerId,
                    booking_reference: booking_reference,
                    customer_name: formData.userName,
                    customer_email: cleanEmail,
                    customer_phone: formData.userPhone,
                    legacy_product_name: `VOLUNTEER: ${formData.program}`,
                    legacy_product_type: 'volunteer',
                    booking_date: formData.startDate || new Date().toISOString().split('T')[0],
                    participants: 1,
                    amount_due: cleanPrice,
                    amount_received: 0,
                    currency: 'USD',
                    payment_method: 'cash',
                    payment_status: 'awaiting_payment',
                    booking_status: 'pending',
                    notes: `--- VOLUNTEER & PROGRAM DETAILS ---
Program: ${formData.program}
Project: ${formData.volunteerProject || formData.projectFocus || 'General'}
Duration: ${formData.duration || 'Standard'}
Gender: ${formData.userGender || 'N/A'}
Age: ${formData.userAge || 'N/A'}
Under 16 Applicant / Family Member: ${hasUnder16Participant ? 'Yes' : 'No'}
Occupation: ${formData.userOccupation || 'N/A'}
Country: ${formData.userCountry || 'N/A'}

--- ARRIVAL & FLIGHT DETAILS ---
Arrival Date: ${formData.startDate || 'N/A'}
Arrival Method: ${formData.arrivalMethod || 'Flight'}
Arrival Time: ${formData.arrivalTime || 'N/A'}
Airline: ${formData.airline || 'N/A'}
Flight Number: ${formData.flightNumber || 'N/A'}
Flight / Arrival Notes: ${formData.flightNotes || formData.overlandNotes || 'None'}

--- REQUIRED VERIFIED DOCUMENTS (SUPABASE STORAGE) ---
Passport Copy: ${documents.passport.fileName || 'N/A'} (${formatFileSize(documents.passport.fileSize)}) [Path: ${documents.passport.storagePath || documents.passport.fileUrl || 'Uploaded'}]
Visa Copy: ${documents.visa.fileName || 'N/A'} (${formatFileSize(documents.visa.fileSize)}) [Path: ${documents.visa.storagePath || documents.visa.fileUrl || 'Uploaded'}]
Police Clearance: ${documents.policeClearance.fileName || 'N/A'} (${formatFileSize(documents.policeClearance.fileSize)}) [Path: ${documents.policeClearance.storagePath || documents.policeClearance.fileUrl || 'Uploaded'}]
Travel Insurance: ${documents.travelInsurance.fileName || 'N/A'} (${formatFileSize(documents.travelInsurance.fileSize)}) [Path: ${documents.travelInsurance.storagePath || documents.travelInsurance.fileUrl || 'Uploaded'}]
Parental Consent (Under 16): ${documents.parentalConsent.fileName ? `${documents.parentalConsent.fileName} (${formatFileSize(documents.parentalConsent.fileSize)}) [Path: ${documents.parentalConsent.storagePath || documents.parentalConsent.fileUrl || 'Uploaded'}]` : (hasUnder16Participant ? 'Not provided / Pending later submission' : 'Not applicable')}

--- HEALTH, DIET & REQUIREMENTS ---
Dietary Preferences: ${formData.dietary || 'None'}
Medical Notes: ${formData.medicalNotes || 'None'}
Background Check Verified: ${formData.hasBackgroundCheck ? 'Yes' : 'No'}
Travel Insurance Confirmed: ${formData.hasInsurance ? 'Yes' : 'No'}

--- EMERGENCY CONTACT ---
Contact Name: ${formData.emergencyName || 'N/A'} (${formData.emergencyRelation || 'Relation N/A'})
Contact Phone: ${formData.emergencyPhone || 'N/A'}

--- MOTIVATION & BACKGROUND ---
Motivation: ${formData.motivation || 'N/A'}
Skills / Experience: ${formData.skills || 'N/A'}
Referral: ${formData.referral || 'N/A'}
${ndaManifest}`
                })
                .select('id')
                .single();

            if (bookingError) throw new Error("Database error: " + bookingError.message);

            // 1b. SAVE DETAILED VOLUNTEER INQUIRY ROW
            let createdInquiryId = null;
            try {
                const { data: inquiryData } = await supabase
                    .from('volunteer_inquiries')
                    .insert({
                        booking_id: bookingData?.id || null,
                        user_id: resolvedVolunteerId,
                        booking_reference: booking_reference,
                        customer_name: formData.userName,
                        customer_email: cleanEmail,
                        customer_phone: formData.userPhone,
                        country: formData.userCountry,
                        gender: formData.userGender,
                        age: formData.userAge,
                        occupation: formData.userOccupation,
                        program: formData.program,
                        volunteer_project: formData.volunteerProject,
                        project_focus: formData.projectFocus,
                        start_date: formData.startDate || null,
                        duration: formData.duration,
                        program_fee: cleanPrice,
                        currency: 'USD',
                        arrival_method: formData.arrivalMethod,
                        flight_number: formData.flightNumber,
                        airline: formData.airline,
                        arrival_time: formData.arrivalTime,
                        flight_notes: formData.flightNotes,
                        overland_notes: formData.overlandNotes,
                        emergency_name: formData.emergencyName,
                        emergency_relation: formData.emergencyRelation,
                        emergency_phone: formData.emergencyPhone,
                        skills: formData.skills,
                        motivation: formData.motivation,
                        referral: formData.referral,
                        has_background_check: formData.hasBackgroundCheck,
                        has_insurance: formData.hasInsurance,
                        dietary: formData.dietary,
                        medical_notes: formData.medicalNotes,
                        nda_signed: ndaDetails.signed,
                        nda_signer_name: ndaSignedName,
                        nda_envelope_id: ndaEnvelopeId,
                        nda_signed_date: ndaSignedDate,
                        terms_agreed: termsAccepted,
                        passport_file_name: documents.passport.fileName || null,
                        passport_file_url: documents.passport.fileUrl || null,
                        visa_file_name: documents.visa.fileName || null,
                        visa_file_url: documents.visa.fileUrl || null,
                        police_clearance_file_name: documents.policeClearance.fileName || null,
                        police_clearance_file_url: documents.policeClearance.fileUrl || null,
                        insurance_file_name: documents.travelInsurance.fileName || null,
                        insurance_file_url: documents.travelInsurance.fileUrl || null,
                        documents_verified: true
                    })
                    .select('id')
                    .single();

                if (inquiryData?.id) {
                    createdInquiryId = inquiryData.id;
                }
            } catch (volInquiryErr) {
                console.warn('volunteer_inquiries table insert warning:', volInquiryErr);
            }

            // 1c. SAVE TO volunteer_documents TABLE
            // Links each document to the identified volunteer, booking, and inquiry
            try {
                const docRecords = [];
                const docKeys = [
                    { key: 'passport', type: 'passport' },
                    { key: 'visa', type: 'visa' },
                    { key: 'policeClearance', type: 'criminal_background_check' },
                    { key: 'travelInsurance', type: 'travel_insurance' },
                    { key: 'parentalConsent', type: 'parental_consent' }
                ];

                for (const item of docKeys) {
                    const doc = documents[item.key];
                    if (doc && doc.fileName && doc.status === 'success') {
                        // Check for duplicate document record before inserting
                        if (bookingData?.id) {
                            try {
                                await supabase
                                    .from('volunteer_documents')
                                    .delete()
                                    .match({ booking_id: bookingData.id, document_type: item.type });
                            } catch (delErr) {
                                // silent check
                            }
                        }

                        docRecords.push({
                            volunteer_id: resolvedVolunteerId,
                            booking_id: bookingData?.id || null,
                            inquiry_id: createdInquiryId,
                            document_type: item.type,
                            storage_path: doc.storagePath || `volunteer-documents/${resolvedVolunteerId || 'applicant'}/${item.type}/${doc.fileName}`,
                            original_filename: doc.fileName,
                            mime_type: doc.fileType || 'application/octet-stream',
                            file_size: doc.fileSize || 0,
                            verification_status: 'pending',
                            uploaded_at: doc.uploadedAt || new Date().toISOString()
                        });
                    }
                }

                if (docRecords.length > 0) {
                    const { error: docInsertErr } = await supabase
                        .from('volunteer_documents')
                        .insert(docRecords);
                    if (docInsertErr) {
                        console.warn('volunteer_documents table insert notice:', docInsertErr.message);
                    }
                }
            } catch (docSaveErr) {
                console.warn('volunteer_documents insert error caught:', docSaveErr);
            }



            // Attach booking_reference to emails if possible
            templateParams.booking_id = booking_reference;

            try {
                await Promise.all([
                    emailjs.send(SERVICE_ID, TEMPLATE_ID_ADMIN, templateParams, PUBLIC_KEY),
                    emailjs.send(SERVICE_ID, TEMPLATE_ID_USER, templateParams, PUBLIC_KEY)
                ]);
            } catch (emailErr) {
                console.error("EmailJS Error - Booking is in DB though:", emailErr);
            }

            setSubmitted(true);
        } catch (err) {
            console.error('Database/Email error:', err);
            alert('Something went wrong processing your application. Please try again: ' + err.message);
        } finally {
            setLoading(false);
            isSending.current = false;
        }
    };

    // Map volunteerProject to programWeeklyRates ID
    const projectToRateKey = {
        'Breathe Sri Lanka': 'real-sri-lanka-experience',
        'Ceylon Skill Odyssey': 'ceylon-skill-odyssey',
        'Teaching Volunteer Program': 'sri-lanka-childcare',
        'Special Needs Support': 'special-needs-support',
        'Construction & Renovation': 'village-school-renovation',
        'Women Empowerment': 'women-empowerment',
        'Medical Volunteer': 'medical-volunteer'
    };

    const getDurationWeeks = (durationStr) => {
        if (!durationStr) return 0;
        if (durationStr.includes('27 Days')) return 4;
        if (durationStr.includes('7 Days')) return 1;
        
        let totalWeeks = 0;
        
        // Match months
        const monthMatch = durationStr.match(/(\d+)\s*Month/i);
        if (monthMatch) {
            totalWeeks += parseInt(monthMatch[1], 10) * 4;
        }
        
        // Match weeks
        const weekMatch = durationStr.match(/(\d+)\s*Week/i);
        if (weekMatch) {
            totalWeeks += parseInt(weekMatch[1], 10);
        } else if (!monthMatch) {
            // Fallback to match just a number if no "Month" or "Week" label matches directly
            const simpleMatch = durationStr.match(/^(\d+)/);
            if (simpleMatch) {
                totalWeeks = parseInt(simpleMatch[1], 10);
            }
        }
        
        return totalWeeks;
    };

    const rateKey = projectToRateKey[formData.volunteerProject];
    const weeks = getDurationWeeks(formData.duration);
    const priceDetails = rateKey ? getProgramPriceDetails(rateKey, weeks) : null;

    const steps = [
        { num: 1, label: 'Personal' },
        { num: 2, label: 'Program' },
        { num: 3, label: 'Arrival' },
        { num: 4, label: 'Emergency' },
        { num: 5, label: 'Skills' },
        { num: 6, label: 'Documents' },
        { num: 7, label: 'Health' }
    ];

    const renderProgressBar = () => {
        const activeStepObj = steps[currentStep - 1] || steps[0];
        const progressPercent = Math.round((currentStep / totalSteps) * 100);
        return (
            <>
                {/* Desktop 7-Step Stepper */}
                <div className="desktop-progress-bar" style={{ marginBottom: '40px', overflowX: 'auto', paddingBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', minWidth: '320px', maxWidth: '100%', margin: '0 auto', gap: '4px' }}>
                        <div style={{ position: 'absolute', top: '16px', left: '16px', right: '16px', height: '2px', background: '#E5E7EB', zIndex: 0 }}></div>
                        
                        {steps.map((step) => {
                            const isActive = currentStep === step.num;
                            const isPast = currentStep > step.num;
                            return (
                                <div key={step.num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 1, flex: 1, minWidth: '40px' }}>
                                    <div style={{ 
                                        width: '32px', 
                                        height: '32px', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        fontSize: '0.85rem',
                                        fontWeight: isActive || isPast ? '700' : '400',
                                        backgroundColor: isActive ? '#3b7fba' : isPast ? '#1ba352' : '#FFF',
                                        color: isActive || isPast ? '#FFF' : '#333',
                                        border: `2px solid ${isActive ? '#3b7fba' : isPast ? '#1ba352' : '#D1D5DB'}`,
                                        transition: 'all 0.3s ease',
                                        marginBottom: '8px',
                                        boxShadow: isActive ? '0 0 0 4px rgba(59, 127, 186, 0.15)' : 'none'
                                    }}>
                                        {isPast ? <i className="fa-solid fa-check" style={{ fontSize: '0.75rem' }}></i> : step.num}
                                    </div>
                                    <div style={{ 
                                        fontSize: '0.72rem', 
                                        color: isActive ? '#3b7fba' : isPast ? '#1ba352' : '#6B7280', 
                                        fontWeight: isActive || isPast ? '700' : '500',
                                        textAlign: 'center',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        {step.label}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Mobile Compact Segmented Progress Header */}
                <div className="mobile-progress-bar">
                    <div className="mobile-progress-top">
                        <div className="mobile-progress-left">
                            <span className="mobile-step-pill">Step {currentStep} of {totalSteps}</span>
                            <span className="mobile-step-name">{activeStepObj.label}</span>
                        </div>
                        <span className="mobile-step-percent">{progressPercent}%</span>
                    </div>
                    <div className="mobile-progress-segments">
                        {steps.map((step) => {
                            const isActive = currentStep === step.num;
                            const isPast = currentStep > step.num;
                            return (
                                <div
                                    key={step.num}
                                    className={`mobile-progress-seg ${isActive ? 'active' : isPast ? 'past' : ''}`}
                                />
                            );
                        })}
                    </div>
                </div>
            </>
        );
    };

    const stepTitles = [
        "Personal Information",
        "Program Details",
        "Arrival Details",
        "Emergency Contact",
        "Skills & Motivation",
        "Required Verification Documents",
        "Declarations & Health"
    ];

    return (
        <div className="volunteer-inquiry-page" style={{ background: '#fcfcfc', minHeight: '100vh', padding: '120px 20px 80px' }}>
            <div className="container" style={{ maxWidth: submitted ? '600px' : '1200px', margin: '0 auto', transition: 'max-width 0.3s ease' }}>
                <ScrollReveal>
                    <div className="vi-page-header" style={{ textAlign: 'center', marginBottom: submitted ? '30px' : '50px' }}>
                        <span className="vi-eyebrow" style={{ 
                            fontSize: '0.75rem', 
                            textTransform: 'uppercase', 
                            letterSpacing: '2px', 
                            fontWeight: 800, 
                            color: 'var(--primary-green)',
                            display: 'block',
                            marginBottom: '10px'
                        }}>Global Impact Network</span>
                        <h1 className="vi-main-title" style={{ fontSize: submitted ? '1.8rem' : '2.5rem', fontWeight: 900, color: '#111', letterSpacing: '-0.02em', transition: 'font-size 0.3s ease' }}>Volunteer Application Form</h1>
                    </div>
                </ScrollReveal>

                <div className={submitted ? "" : "form-layout-grid"} style={submitted ? { display: 'block' } : undefined}>
                    <div className="vi-form-card" style={{ 
                    background: 'white', 
                    borderRadius: submitted ? '30px' : '40px', 
                    padding: submitted ? '45px 30px' : '60px',
                    boxShadow: '0 30px 100px rgba(0,0,0,0.05)',
                    border: '1px solid #f0f0f0',
                    position: 'relative',
                    transition: 'all 0.3s ease'
                }}>
                    {submitted ? (
                        <div className="vi-submitted-box" style={{ textAlign: 'center', padding: '10px 0' }}>
                            <div className="vi-submitted-icon" style={{ 
                                width: '80px', 
                                height: '80px', 
                                background: 'var(--primary-green)', 
                                color: 'white', 
                                borderRadius: '50%', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                fontSize: '2.4rem',
                                margin: '0 auto 24px',
                                boxShadow: '0 15px 30px rgba(27, 163, 82, 0.25)'
                            }}>
                                <i className="bi bi-check-lg"></i>
                            </div>
                            <h2 className="vi-submitted-title" style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '16px', color: '#111' }}>Application Submitted</h2>
                            <p className="vi-submitted-desc" style={{ color: '#555', lineHeight: 1.7, maxWidth: '480px', margin: '0 auto', fontSize: '0.95rem' }}>
                                Your application has been successfully logged with our Global Impact Team. We follow a rigorous vetting process similar to IVHQ to ensure the best experience for both our volunteers and local communities. You will receive an email confirmation shortly.
                            </p>
                            <button 
                                className="btn-modern btn-black vi-submitted-btn" 
                                style={{ marginTop: '35px', padding: '14px 40px', borderRadius: '100px', background: '#111', color: 'white', border: 'none', fontWeight: 800, cursor: 'pointer', fontSize: '0.95rem' }}
                                onClick={() => navigate('/volunteer')}
                            >
                                Return to Volunteer Hub
                            </button>
                        </div>
                    ) : (
                        <>
                            {renderProgressBar()}
                            
                            <form className="vi-main-form" onSubmit={handleSubmit} style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                                <h3 className="vi-step-title" style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '30px', color: '#111' }}>{stepTitles[currentStep-1]}</h3>
                                
                                <div style={{ flex: 1 }}>
                                    {currentStep === 1 && (
                                        <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            <div className="form-group">
                                                <label className="prof-label">Full Legal Name</label>
                                                <input type="text" required placeholder="As shown on passport" value={formData.userName} onChange={(e) => setFormData({...formData, userName: e.target.value})} className="prof-input" />
                                            </div>
                                            <div className="vi-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                <div className="form-group">
                                                    <label className="prof-label">Email Address</label>
                                                    <input type="email" required placeholder="primary@email.com" value={formData.userEmail} onChange={(e) => setFormData({...formData, userEmail: e.target.value})} className="prof-input" />
                                                </div>
                                                <div className="form-group">
                                                    <label className="prof-label">Phone (WhatsApp Preferred)</label>
                                                    <input type="tel" required placeholder="+1 234 567 890" value={formData.userPhone} onChange={(e) => setFormData({...formData, userPhone: e.target.value})} className="prof-input" />
                                                </div>
                                            </div>
                                            <div className="vi-grid-3-smart" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                                                <div className="form-group">
                                                    <label className="prof-label">Gender</label>
                                                    <select value={formData.userGender} onChange={(e) => setFormData({...formData, userGender: e.target.value})} className="prof-input prof-select">
                                                        <option>Select Gender</option>
                                                        <option>Male</option>
                                                        <option>Female</option>
                                                        <option>Non-binary</option>
                                                        <option>Prefer not to say</option>
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label className="prof-label">Age</label>
                                                    <input type="number" required min="1" max="120" placeholder="Enter age" value={formData.userAge} onChange={(e) => setFormData({...formData, userAge: e.target.value})} className="prof-input" />
                                                    {isApplicantUnder16 && (
                                                        <span style={{ display: 'block', marginTop: '6px', fontSize: '0.76rem', color: '#2d6ca4', fontWeight: 600 }}>
                                                            Under 16 applicants can upload a Parental Consent form in Step 6 (optional).
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="form-group vi-span-full-mobile">
                                                    <label className="prof-label">Current Occupation</label>
                                                    <input type="text" required placeholder="Student, Teacher, etc" value={formData.userOccupation} onChange={(e) => setFormData({...formData, userOccupation: e.target.value})} className="prof-input" />
                                                </div>
                                            </div>
                                            <div className="form-group">
                                                <label className="prof-label">Country of Residence</label>
                                                <input type="text" required placeholder="e.g. United States" value={formData.userCountry} onChange={(e) => setFormData({...formData, userCountry: e.target.value})} className="prof-input" />
                                            </div>
                                            <div style={{
                                                padding: '14px 16px',
                                                background: hasUnder16Participant ? '#f0f9ff' : '#f8fafc',
                                                border: `1.5px solid ${hasUnder16Participant ? '#7dd3fc' : '#e2e8f0'}`,
                                                borderRadius: '12px'
                                            }}>
                                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: isApplicantUnder16 ? 'default' : 'pointer' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={hasUnder16Participant}
                                                        disabled={isApplicantUnder16}
                                                        onChange={(e) => setFormData({ ...formData, hasUnder16: e.target.checked })}
                                                        style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#3b7fba', flexShrink: 0, cursor: isApplicantUnder16 ? 'default' : 'pointer' }}
                                                    />
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
                                                            Applicant or accompanying family member is under 16 years old
                                                        </div>
                                                        <div style={{ fontSize: '0.76rem', color: '#475569', marginTop: '2px', lineHeight: 1.45 }}>
                                                            {isApplicantUnder16
                                                                ? 'Automatically checked based on the entered age. An optional Parental Consent upload will be shown in Step 6.'
                                                                : 'Check this if your family or group includes anyone under 16 so you can optionally upload Parental Consent in Step 6.'}
                                                        </div>
                                                    </div>
                                                </label>
                                            </div>
                                        </div>
                                    )}

                                    {currentStep === 2 && (() => {
                                        const isBreathe = formData.volunteerProject === 'Breathe Sri Lanka';
                                        const isCeylon = formData.volunteerProject === 'Ceylon Skill Odyssey';
                                        const isFixed = isBreathe || isCeylon;

                                        const projects = [
                                            { id: 'Breathe Sri Lanka', label: 'Breathe Sri Lanka', icon: 'fa-solid fa-earth-asia', desc: 'Cultural immersion journey — 27 days', special: true },
                                            { id: 'Teaching Volunteer Program', label: 'Teaching Volunteer', icon: 'fa-solid fa-chalkboard-user', desc: 'Teach English in rural schools & temples' },
                                            { id: 'Ceylon Skill Odyssey', label: 'Ceylon Skill Odyssey', icon: 'fa-solid fa-compass', desc: 'Short-term impact – 7 days', special: true },
                                            { id: 'Women Empowerment', label: 'Women Empowerment', icon: 'fa-solid fa-venus', desc: 'Support and empower local women' },
                                            { id: 'Special Needs Support', label: 'Special Needs Support', icon: 'fa-solid fa-hands-holding-child', desc: 'Care & support for children with special needs' },
                                            { id: 'Construction & Renovation', label: 'Construction & Renovation', icon: 'fa-solid fa-hammer', desc: 'Build & renovate schools and community spaces' },
                                            { id: 'Medical Volunteer', label: 'Medical Volunteer', icon: 'fa-solid fa-kit-medical', desc: 'Healthcare placements in rural clinics' },
                                        ];

                                        return (
                                            <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                                                {/* Volunteer Project Selector */}
                                                <div className="form-group">
                                                    <label className="prof-label">Select Volunteer Project</label>
                                                    <div className="vi-project-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
                                                        {projects.map((p, idx) => (
                                                            <div
                                                                key={p.id}
                                                                className={`vi-project-card${idx === 0 ? ' vi-project-featured' : ''}`}
                                                                onClick={() => {
                                                                    const isBreatheProject = p.id === 'Breathe Sri Lanka';
                                                                    const isCeylonProject = p.id === 'Ceylon Skill Odyssey';
                                                                    setDurationCategory('weeks');
                                                                    setFormData({
                                                                        ...formData,
                                                                        volunteerProject: p.id,
                                                                        program: p.id,
                                                                        duration: isBreatheProject ? '27 Days (Full Program)' : isCeylonProject ? '7 Days (Full Program)' : '1 Week',
                                                                        projectFocus: p.id
                                                                    });
                                                                }}
                                                                style={{
                                                                    padding: '16px 18px',
                                                                    borderRadius: '16px',
                                                                    border: formData.volunteerProject === p.id ? '2px solid var(--primary-green)' : '2px solid #eee',
                                                                    background: formData.volunteerProject === p.id ? 'rgba(27,163,82,0.06)' : '#fafafa',
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.25s ease',
                                                                    display: 'flex',
                                                                    flexDirection: 'column',
                                                                    gap: '8px',
                                                                    position: 'relative',
                                                                    overflow: 'hidden'
                                                                }}
                                                            >
                                                                {p.special && (
                                                                    <span className="vi-project-badge" style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--primary-green)', color: '#fff', fontSize: '0.6rem', fontWeight: 800, padding: '2px 8px', borderRadius: '50px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Signature</span>
                                                                )}
                                                                <i className={`${p.icon} vi-project-icon`} style={{ fontSize: '1.3rem', color: formData.volunteerProject === p.id ? 'var(--primary-green)' : '#888' }}></i>
                                                                <span className="vi-project-title" style={{ fontWeight: 800, fontSize: '0.88rem', color: '#111', lineHeight: 1.3 }}>{p.label}</span>
                                                                <span className="vi-project-desc" style={{ fontSize: '0.75rem', color: '#888', lineHeight: 1.4 }}>{p.desc}</span>
                                                                {formData.volunteerProject === p.id && (
                                                                    <i className="fa-solid fa-circle-check vi-project-check" style={{ color: 'var(--primary-green)', position: 'absolute', bottom: '12px', right: '14px', fontSize: '1rem' }}></i>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Duration (Full Width) */}
                                                {formData.volunteerProject && (
                                                    <div className="form-group animate-fade-in" style={{ maxWidth: '600px' }}>
                                                        <label className="prof-label">Program Duration</label>
                                                        {isFixed ? (
                                                            <input
                                                                type="text"
                                                                value={isBreathe ? "27 Days (Full Program)" : "7 Days (Full Program)"}
                                                                readOnly
                                                                className="prof-input"
                                                                style={{ background: '#f5f5f7', color: '#555', cursor: 'not-allowed' }}
                                                            />
                                                        ) : (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                                {/* Category selector */}
                                                                <div className="vi-duration-cats" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                                                    <button
                                                                        type="button"
                                                                        className="vi-duration-cat-btn"
                                                                        onClick={() => {
                                                                            setDurationCategory('weeks');
                                                                            setFormData({ ...formData, duration: '1 Week' });
                                                                        }}
                                                                        style={{
                                                                            flex: '1 1 120px',
                                                                            padding: '10px 16px',
                                                                            borderRadius: '12px',
                                                                            border: durationCategory === 'weeks' ? '2px solid var(--primary-green)' : '2px solid #eee',
                                                                            background: durationCategory === 'weeks' ? 'rgba(27,163,82,0.06)' : 'white',
                                                                            fontWeight: 700,
                                                                            fontSize: '0.85rem',
                                                                            cursor: 'pointer',
                                                                            transition: 'all 0.25s ease',
                                                                            color: durationCategory === 'weeks' ? '#111' : '#666'
                                                                        }}
                                                                    >
                                                                        Weeks (1 - 24 Weeks)
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        className="vi-duration-cat-btn"
                                                                        onClick={() => {
                                                                            setDurationCategory('months');
                                                                            setFormData({ ...formData, duration: '1 Month' });
                                                                        }}
                                                                        style={{
                                                                            flex: '1 1 120px',
                                                                            padding: '10px 16px',
                                                                            borderRadius: '12px',
                                                                            border: durationCategory === 'months' ? '2px solid var(--primary-green)' : '2px solid #eee',
                                                                            background: durationCategory === 'months' ? 'rgba(27,163,82,0.06)' : 'white',
                                                                            fontWeight: 700,
                                                                            fontSize: '0.85rem',
                                                                            cursor: 'pointer',
                                                                            transition: 'all 0.25s ease',
                                                                            color: durationCategory === 'months' ? '#111' : '#666'
                                                                        }}
                                                                    >
                                                                        Months (1 - 6 Months)
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        className="vi-duration-cat-btn"
                                                                        onClick={() => {
                                                                            setDurationCategory('mix');
                                                                        }}
                                                                        style={{
                                                                            flex: '1 1 150px',
                                                                            padding: '10px 16px',
                                                                            borderRadius: '12px',
                                                                            border: durationCategory === 'mix' ? '2px solid var(--primary-green)' : '2px solid #eee',
                                                                            background: durationCategory === 'mix' ? 'rgba(27,163,82,0.06)' : 'white',
                                                                            fontWeight: 700,
                                                                            fontSize: '0.85rem',
                                                                            cursor: 'pointer',
                                                                            transition: 'all 0.25s ease',
                                                                            color: durationCategory === 'mix' ? '#111' : '#666'
                                                                        }}
                                                                    >
                                                                        Months & Weeks Mix
                                                                    </button>
                                                                </div>

                                                                {/* Select list based on category */}
                                                                {durationCategory !== 'mix' ? (
                                                                    <select
                                                                        required
                                                                        value={formData.duration}
                                                                        onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                                                        className="prof-input prof-select"
                                                                    >
                                                                        <option value="">Select Duration Option</option>
                                                                        {durationCategory === 'weeks' ? (
                                                                            Array.from({ length: 24 }, (_, i) => `${i + 1} ${i === 0 ? 'Week' : 'Weeks'}`).map(d => (
                                                                                <option key={d} value={d}>{d}</option>
                                                                            ))
                                                                        ) : (
                                                                            Array.from({ length: 6 }, (_, i) => `${i + 1} ${i === 0 ? 'Month' : 'Months'}`).map(d => (
                                                                                <option key={d} value={d}>{d}</option>
                                                                            ))
                                                                        )}
                                                                    </select>
                                                                ) : (
                                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', animation: 'profFadeIn 0.3s ease forwards' }}>
                                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#666', textTransform: 'uppercase' }}>Months</label>
                                                                            <select
                                                                                value={mixMonths}
                                                                                onChange={e => setMixMonths(e.target.value)}
                                                                                className="prof-input prof-select"
                                                                                style={{ padding: '12px 18px', borderRadius: '12px' }}
                                                                            >
                                                                                {Array.from({ length: 5 }, (_, i) => `${i + 1} ${i === 0 ? 'Month' : 'Months'}`).map(m => (
                                                                                    <option key={m} value={m}>{m}</option>
                                                                                ))}
                                                                            </select>
                                                                        </div>
                                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                                            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#666', textTransform: 'uppercase' }}>Weeks</label>
                                                                            <select
                                                                                value={mixWeeks}
                                                                                onChange={e => setMixWeeks(e.target.value)}
                                                                                className="prof-input prof-select"
                                                                                style={{ padding: '12px 18px', borderRadius: '12px' }}
                                                                            >
                                                                                {Array.from({ length: 3 }, (_, i) => `${i + 1} ${i === 0 ? 'Week' : 'Weeks'}`).map(w => (
                                                                                    <option key={w} value={w}>{w}</option>
                                                                                ))}
                                                                            </select>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}

                                    {currentStep === 3 && (
                                        <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            {/* Arrival Date and Arrival Time */}
                                            <div className="vi-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                <div className="form-group">
                                                    <label className="prof-label">Arrival Date *</label>
                                                    <input 
                                                        type="date" 
                                                        required 
                                                        value={formData.startDate} 
                                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })} 
                                                        className="prof-input"
                                                        style={{
                                                            padding: '18px 24px',
                                                            borderRadius: '16px',
                                                            borderColor: '#eee',
                                                            background: 'white'
                                                        }}
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label className="prof-label">Arrival Time *</label>
                                                    <input 
                                                        type="time" 
                                                        required 
                                                        value={formData.arrivalTime} 
                                                        onChange={e => setFormData({ ...formData, arrivalTime: e.target.value })} 
                                                        className="prof-input" 
                                                        style={{ padding: '18px 24px', borderRadius: '16px' }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Arrival Method selector as 2 cards */}
                                            <div className="form-group">
                                                <label className="prof-label">Arrival Method *</label>
                                                <div className="vi-arrival-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                                                    {/* Card 1: By Air */}
                                                    <div
                                                        onClick={() => setFormData({ ...formData, arrivalMethod: 'Flight', overlandNotes: '' })}
                                                        style={{
                                                            padding: '24px 20px',
                                                            borderRadius: '20px',
                                                            border: formData.arrivalMethod === 'Flight' ? '2px solid var(--primary-green)' : '2px solid #eee',
                                                            background: formData.arrivalMethod === 'Flight' ? 'rgba(27,163,82,0.06)' : '#fafafa',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.25s ease',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            gap: '10px',
                                                            position: 'relative',
                                                            overflow: 'hidden'
                                                        }}
                                                        className="arrival-card"
                                                    >
                                                        <i className="fa-solid fa-plane" style={{ fontSize: '1.6rem', color: formData.arrivalMethod === 'Flight' ? 'var(--primary-green)' : '#888' }}></i>
                                                        <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111' }}>By Air / Flight</span>
                                                        <span style={{ fontSize: '0.8rem', color: '#888', lineHeight: 1.4 }}>Arriving at Bandaranaike International Airport (CMB) with flight details.</span>
                                                        {formData.arrivalMethod === 'Flight' && (
                                                            <i className="fa-solid fa-circle-check" style={{ color: 'var(--primary-green)', position: 'absolute', bottom: '15px', right: '15px', fontSize: '1.2rem' }}></i>
                                                        )}
                                                    </div>

                                                    {/* Card 2: Overland */}
                                                    <div
                                                        onClick={() => setFormData({ ...formData, arrivalMethod: 'Overland', flightNumber: '', airline: '', flightNotes: '' })}
                                                        style={{
                                                            padding: '24px 20px',
                                                            borderRadius: '20px',
                                                            border: formData.arrivalMethod === 'Overland' ? '2px solid var(--primary-green)' : '2px solid #eee',
                                                            background: formData.arrivalMethod === 'Overland' ? 'rgba(27,163,82,0.06)' : '#fafafa',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.25s ease',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            gap: '10px',
                                                            position: 'relative',
                                                            overflow: 'hidden'
                                                        }}
                                                        className="arrival-card"
                                                    >
                                                        <i className="fa-solid fa-bus" style={{ fontSize: '1.6rem', color: formData.arrivalMethod === 'Overland' ? 'var(--primary-green)' : '#888' }}></i>
                                                        <span style={{ fontWeight: 800, fontSize: '1rem', color: '#111' }}>Overland Transfer</span>
                                                        <span style={{ fontSize: '0.8rem', color: '#888', lineHeight: 1.4 }}>Arriving via taxi, train, bus, or private transport from another location.</span>
                                                        {formData.arrivalMethod === 'Overland' && (
                                                            <i className="fa-solid fa-circle-check" style={{ color: 'var(--primary-green)', position: 'absolute', bottom: '15px', right: '15px', fontSize: '1.2rem' }}></i>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Airport Pickup 1-Week Notice */}
                                            {weeks === 1 && rateKey && !priceDetails.isFixed && (
                                                <div className="vi-notice-box" style={{
                                                    background: '#fffbeb',
                                                    border: '1px solid #fef3c7',
                                                    borderRadius: '16px',
                                                    padding: '16px 20px',
                                                    marginTop: '20px',
                                                    color: '#b45309',
                                                    fontSize: '0.88rem',
                                                    lineHeight: 1.5,
                                                    display: 'flex',
                                                    alignItems: 'flex-start',
                                                    gap: '12px'
                                                }}>
                                                    <i className="fa-solid fa-circle-exclamation" style={{ fontSize: '1.1rem', marginTop: '2px', flexShrink: 0 }}></i>
                                                    <div>
                                                        <strong>Important Note:</strong> Standard airport arrival pickup is not included for 1-week volunteer stays. You can request it in the field below or discuss it with our team, and we can arrange it for an additional fee.
                                                    </div>
                                                </div>
                                            )}

                                            {/* Flight conditional inputs */}
                                            {formData.arrivalMethod === 'Flight' && (
                                                <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div className="vi-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                        <div className="form-group">
                                                            <label className="prof-label">Airline Name *</label>
                                                            <input 
                                                                type="text"
                                                                required 
                                                                placeholder="e.g. Emirates, Qatar Airways" 
                                                                value={formData.airline || ''} 
                                                                onChange={e => setFormData({ ...formData, airline: e.target.value })} 
                                                                className="prof-input" 
                                                            />
                                                        </div>
                                                        <div className="form-group">
                                                            <label className="prof-label">Flight Number *</label>
                                                            <input 
                                                                type="text" 
                                                                required 
                                                                placeholder="e.g. EK 348" 
                                                                value={formData.flightNumber} 
                                                                onChange={e => setFormData({ ...formData, flightNumber: e.target.value })} 
                                                                className="prof-input" 
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="form-group">
                                                        <label className="prof-label">Flight Additional Details</label>
                                                        <textarea 
                                                            placeholder="e.g. Connecting flights, special requests, luggage info, or layover details" 
                                                            value={formData.flightNotes || ''} 
                                                            onChange={e => setFormData({ ...formData, flightNotes: e.target.value })} 
                                                            className="prof-textarea" 
                                                            style={{ minHeight: '120px' }}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* Overland conditional inputs */}
                                            {formData.arrivalMethod === 'Overland' && (
                                                <div className="form-group animate-fade-in">
                                                    <label className="prof-label">Overland Arrival Notes *</label>
                                                    <textarea 
                                                        required 
                                                        placeholder="Describe your overland travel plans (e.g., bus from Colombo, train, taxi, etc.)" 
                                                        value={formData.overlandNotes || ''} 
                                                        onChange={e => setFormData({ ...formData, overlandNotes: e.target.value })} 
                                                        className="prof-textarea" 
                                                        style={{ minHeight: '120px' }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {currentStep === 4 && (
                                        <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            <div className="form-group">
                                                <label className="prof-label">Emergency Contact Full Name</label>
                                                <input type="text" required placeholder="Full Name" value={formData.emergencyName} onChange={(e) => setFormData({...formData, emergencyName: e.target.value})} className="prof-input" />
                                            </div>
                                            <div className="vi-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                <div className="form-group">
                                                    <label className="prof-label">Relationship to You</label>
                                                    <input type="text" required placeholder="Parent, Spouse, etc" value={formData.emergencyRelation} onChange={(e) => setFormData({...formData, emergencyRelation: e.target.value})} className="prof-input" />
                                                </div>
                                                <div className="form-group">
                                                    <label className="prof-label">Emergency Phone Number</label>
                                                    <input type="tel" required placeholder="+1 234..." value={formData.emergencyPhone} onChange={(e) => setFormData({...formData, emergencyPhone: e.target.value})} className="prof-input" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {currentStep === 5 && (
                                        <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            {formData.volunteerProject === 'Ceylon Skill Odyssey' && formData.skills && (
                                                <div style={{
                                                    background: 'rgba(27, 163, 82, 0.05)',
                                                    border: '1px dashed rgba(27, 163, 82, 0.4)',
                                                    borderRadius: '12px',
                                                    padding: '16px',
                                                    marginBottom: '5px'
                                                }}>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary-green)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-backpack"></i> Prefilled Odyssey Skills ({formData.skills.split(', ').length})
                                                    </div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                        {formData.skills.split(', ').map((skill, sIdx) => (
                                                            <span key={sIdx} style={{
                                                                background: 'white',
                                                                color: '#1d1d1f',
                                                                border: '1px solid rgba(27, 163, 82, 0.15)',
                                                                borderRadius: '20px',
                                                                padding: '4px 12px',
                                                                fontSize: '0.8rem',
                                                                fontWeight: 600,
                                                                boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                                                            }}>
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            <div className="form-group">
                                                <label className="prof-label">Motivation for Volunteering</label>
                                                <textarea required placeholder="What do you hope to achieve and contribute during your journey?" value={formData.motivation} onChange={(e) => setFormData({...formData, motivation: e.target.value})} className="prof-textarea" style={{ minHeight: '120px' }} />
                                            </div>
                                            <div className="form-group">
                                                <label className="prof-label">Relevant Skills & Experience</label>
                                                <textarea placeholder="List any skills, qualifications or previous volunteer experience..." value={formData.skills} onChange={(e) => setFormData({...formData, skills: e.target.value})} className="prof-textarea" style={{ minHeight: '100px' }} />
                                            </div>
                                            <div className="form-group">
                                                <label className="prof-label">How did you hear about us?</label>
                                                <select value={formData.referral} onChange={(e) => setFormData({...formData, referral: e.target.value})} className="prof-input prof-select">
                                                    <option>Social Media</option>
                                                    <option>Search Engine (Google)</option>
                                                    <option>Word of Mouth</option>
                                                    <option>Travel Blog/Article</option>
                                                    <option>Other</option>
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    {currentStep === 6 && (
                                        <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                            <div className="vi-vetting-banner" style={{
                                                background: 'linear-gradient(135deg, rgba(59, 127, 186, 0.09) 0%, rgba(59, 127, 186, 0.03) 100%)',
                                                border: '1px solid rgba(59, 127, 186, 0.22)',
                                                backdropFilter: 'blur(10px)',
                                                WebkitBackdropFilter: 'blur(10px)',
                                                borderRadius: '18px',
                                                padding: '18px 22px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '14px',
                                                boxShadow: '0 8px 25px -6px rgba(59, 127, 186, 0.12)'
                                            }}>
                                                <div className="vi-vetting-icon" style={{
                                                    width: '42px',
                                                    height: '42px',
                                                    borderRadius: '12px',
                                                    background: 'linear-gradient(135deg, rgba(59, 127, 186, 0.22) 0%, rgba(59, 127, 186, 0.08) 100%)',
                                                    border: '1px solid rgba(59, 127, 186, 0.3)',
                                                    backdropFilter: 'blur(8px)',
                                                    WebkitBackdropFilter: 'blur(8px)',
                                                    color: '#3b7fba',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '1.2rem',
                                                    flexShrink: 0,
                                                    boxShadow: '0 4px 14px rgba(59, 127, 186, 0.2)'
                                                }}>
                                                    <i className="fa-solid fa-shield-halved"></i>
                                                </div>
                                                <div className="vi-vetting-text" style={{ fontSize: '0.9rem', color: '#1e3a5f', lineHeight: 1.5 }}>
                                                    <strong style={{ color: '#2d6ca4' }}>Vetting & Safety Compliance:</strong> All international volunteers must submit verified copies of their passport, valid visa/ETA, criminal background check, and travel insurance policy prior to placement approval. Supported formats: <strong>PDF, JPG, JPEG, PNG</strong> (max 5MB each).
                                                </div>
                                            </div>

                                            {docGlobalError && (
                                                <div style={{
                                                    background: '#fef2f2',
                                                    border: '1px solid #f87171',
                                                    borderRadius: '14px',
                                                    padding: '16px 18px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '12px',
                                                    color: '#991b1b',
                                                    fontSize: '0.9rem',
                                                    fontWeight: 600
                                                }}>
                                                    <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '1.2rem', color: '#ef4444', flexShrink: 0 }}></i>
                                                    <div>{docGlobalError}</div>
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                {/* Document 1: Passport Copy */}
                                                <DocumentUploadField
                                                    id="passport"
                                                    label="Passport Copy"
                                                    subtitle="Upload a clear scan or color photo of your passport information page (valid for min. 6 months)."
                                                    required={true}
                                                    icon="fa-solid fa-passport"
                                                    docState={documents.passport}
                                                    onFileSelected={handleFileSelected}
                                                    onRemoveFile={handleRemoveFile}
                                                />

                                                {/* Document 2: Visa Copy */}
                                                <DocumentUploadField
                                                    id="visa"
                                                    label="Visa Copy"
                                                    subtitle="Upload your valid ETA, tourist visa, or entry visa authorization document for Sri Lanka."
                                                    required={true}
                                                    icon="fa-solid fa-ticket-simple"
                                                    docState={documents.visa}
                                                    onFileSelected={handleFileSelected}
                                                    onRemoveFile={handleRemoveFile}
                                                />

                                                {/* Document 3: Police Clearance */}
                                                <DocumentUploadField
                                                    id="policeClearance"
                                                    label="Criminal Background Check / Police Clearance Certificate"
                                                    subtitle="Official police clearance certificate or background check document issued within the last 6 months."
                                                    required={true}
                                                    icon="fa-solid fa-building-shield"
                                                    docState={documents.policeClearance}
                                                    onFileSelected={handleFileSelected}
                                                    onRemoveFile={handleRemoveFile}
                                                />

                                                {/* Document 4: Travel Insurance Policy */}
                                                <DocumentUploadField
                                                    id="travelInsurance"
                                                    label="Travel & Medical Insurance Policy"
                                                    subtitle="Upload your travel insurance certificate or emergency medical coverage policy covering your stay."
                                                    required={true}
                                                    icon="fa-solid fa-heart-pulse"
                                                    docState={documents.travelInsurance}
                                                    onFileSelected={handleFileSelected}
                                                    onRemoveFile={handleRemoveFile}
                                                />

                                                {/* Under-16 Toggle & Optional Document 5: Parental Consent */}
                                                <div style={{
                                                    padding: '16px 18px',
                                                    background: hasUnder16Participant ? '#f0f9ff' : '#f8fafc',
                                                    border: `1.5px solid ${hasUnder16Participant ? '#7dd3fc' : '#cbd5e1'}`,
                                                    borderRadius: '16px',
                                                    transition: 'all 0.2s ease'
                                                }}>
                                                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: isApplicantUnder16 ? 'default' : 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={hasUnder16Participant}
                                                            disabled={isApplicantUnder16}
                                                            onChange={(e) => setFormData({ ...formData, hasUnder16: e.target.checked })}
                                                            style={{ width: '19px', height: '19px', marginTop: '2px', accentColor: '#3b7fba', flexShrink: 0, cursor: isApplicantUnder16 ? 'default' : 'pointer' }}
                                                        />
                                                        <div style={{ flex: 1 }}>
                                                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
                                                                Applicant or accompanying family member is under 16 years old
                                                            </div>
                                                            <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '3px', lineHeight: 1.45 }}>
                                                                {isApplicantUnder16
                                                                    ? 'Automatically enabled for applicants under 16. You may upload a signed Parental / Guardian Consent form below (optional).'
                                                                    : 'Check this if you or any family member volunteering with you is under 16 to upload a Parental / Guardian Consent form (optional).'}
                                                            </div>
                                                        </div>
                                                    </label>
                                                </div>

                                                {hasUnder16Participant && (
                                                    <DocumentUploadField
                                                        id="parentalConsent"
                                                        label="Parental / Guardian Consent Form (Under 16)"
                                                        subtitle="Signed consent letter from a parent or legal guardian for participants under 16 years old. Optional — not mandatory to submit your application."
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

                                    {currentStep === 7 && (
                                        <div className="animate-fade-in vi-step-stack" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            <div className="vi-declarations-box" style={{ background: '#f8f9fa', padding: '25px', borderRadius: '15px', border: '1px solid #eee', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                                <label className="vi-decl-row" style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', cursor: 'pointer' }}>
                                                    <input type="checkbox" checked={formData.hasBackgroundCheck} onChange={(e) => setFormData({...formData, hasBackgroundCheck: e.target.checked})} style={{ width: '20px', height: '20px', flexShrink: 0, marginTop: '2px', accentColor: 'var(--primary-green)', cursor: 'pointer' }} />
                                                    <span className="vi-decl-text" style={{ fontSize: '0.9rem', fontWeight: 700 }}>I confirm that I have uploaded a valid Criminal Background Check and can present original documentation if requested.</span>
                                                </label>
                                                <label className="vi-decl-row" style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', cursor: 'pointer' }}>
                                                    <input type="checkbox" checked={formData.hasInsurance} onChange={(e) => setFormData({...formData, hasInsurance: e.target.checked})} style={{ width: '20px', height: '20px', flexShrink: 0, marginTop: '2px', accentColor: 'var(--primary-green)', cursor: 'pointer' }} />
                                                    <span className="vi-decl-text" style={{ fontSize: '0.9rem', fontWeight: 700 }}>I understand that Travel Insurance is mandatory for all volunteers.</span>
                                                </label>

                                                <hr style={{ border: '0', borderTop: '1px solid #eee', margin: '10px 0' }} />

                                                <label className="vi-decl-row" style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', cursor: 'pointer' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        checked={termsAccepted} 
                                                        onChange={(e) => setTermsAccepted(e.target.checked)} 
                                                        required 
                                                        style={{ width: '20px', height: '20px', flexShrink: 0, marginTop: '2px', accentColor: 'var(--primary-green)', cursor: 'pointer' }} 
                                                    />
                                                    <span className="vi-decl-text" style={{ fontSize: '0.9rem', fontWeight: 700 }}>I agree to the <Link to="/terms-and-conditions" target="_blank" style={{ color: 'var(--primary-green)', textDecoration: 'underline' }}>Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" style={{ color: 'var(--primary-green)', textDecoration: 'underline' }}>Privacy Policy</Link>. *</span>
                                                </label>

                                                <label className="vi-decl-row" style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', cursor: 'pointer' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        checked={ndaAccepted} 
                                                        onChange={(e) => setNdaAccepted(e.target.checked)} 
                                                        disabled={ndaDetails.signed} 
                                                        required 
                                                        style={{ width: '20px', height: '20px', flexShrink: 0, marginTop: '2px', accentColor: 'var(--primary-green)', cursor: 'pointer' }} 
                                                    />
                                                    {ndaDetails.signed ? (
                                                        <span className="vi-decl-text" style={{ fontSize: '0.9rem', fontWeight: 700, color: '#168a45', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                                            <i className="fa-solid fa-circle-check"></i> Verified DocuSign Signature Applied <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', opacity: 0.8 }}>({ndaDetails.envelopeId.slice(0, 11)}...)</span>
                                                        </span>
                                                    ) : (
                                                        <span className="vi-decl-text" style={{ fontSize: '0.9rem', fontWeight: 700 }}>I agree to the <Link to="/nda" target="_blank" onClick={(e) => { e.preventDefault(); setIsNdaModalOpen(true); }} style={{ color: 'var(--primary-green)', textDecoration: 'underline' }}>Non-Disclosure Agreement (NDA)</Link> (DocuSign Required). *</span>
                                                    )}
                                                </label>
                                            </div>
                                            <div className="form-group">
                                                <label className="prof-label">Dietary Requirements or Allergies</label>
                                                <input type="text" placeholder="Vegetarian, Nut Allergy, etc" value={formData.dietary} onChange={(e) => setFormData({...formData, dietary: e.target.value})} className="prof-input" />
                                            </div>
                                            <div className="form-group">
                                                <label className="prof-label">Medical Notes or Physical Requirements</label>
                                                <textarea placeholder="Any health conditions or physical considerations we should be aware of?" value={formData.medicalNotes} onChange={(e) => setFormData({...formData, medicalNotes: e.target.value})} className="prof-textarea" style={{ minHeight: '80px' }} />
                                            </div>
                                        </div>
                                    )}

                                </div>

                                <div className="vi-form-actions" style={{ display: 'flex', gap: '20px', marginTop: '50px' }}>
                                    {currentStep > 1 && (
                                        <button type="button" className="vi-btn-back" onClick={prevStep} style={{ flex: 1, padding: '18px', borderRadius: '100px', border: '2px solid #111', background: 'transparent', fontWeight: 800, cursor: 'pointer', transition: '0.3s' }}>
                                            Back
                                        </button>
                                    )}
                                    <button type="submit" className="vi-btn-next" disabled={loading} style={{ 
                                        flex: 2, 
                                        padding: '18px', 
                                        borderRadius: '100px', 
                                        border: 'none', 
                                        background: '#111', 
                                        color: 'white', 
                                        fontWeight: 800, 
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        {loading ? 'Processing...' : (currentStep === totalSteps ? 'Finalize My Application' : 'Continue to Next Step')}
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
                
                {!submitted && (
                    <div className="summary-card">
                        <h3 className="summary-title">Application Summary</h3>
                        
                        <div className="summary-content">
                            <div className="summary-section">
                                <div className="summary-section-title"><i className="fa-solid fa-earth-asia"></i> Program</div>
                                <div className="summary-item">
                                    <span className="summary-label">Project:</span>
                                    <span className="summary-value highlight">{formData.volunteerProject || '—'}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Duration:</span>
                                    <span className="summary-value">{formData.duration || '—'}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Arrival Date:</span>
                                    <span className="summary-value">
                                        {formData.startDate ? (() => {
                                            const date = new Date(formData.startDate + 'T00:00:00');
                                            return date.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
                                        })() : 'Not selected'}
                                    </span>
                                </div>
                                {formData.startDate && (
                                    <>
                                        <div className="summary-item">
                                            <span className="summary-label">Arrival Method:</span>
                                            <span className="summary-value">{formData.arrivalMethod}</span>
                                        </div>
                                        <div className="summary-item">
                                            <span className="summary-label">Arrival Time:</span>
                                            <span className="summary-value">{formData.arrivalTime || '—'}</span>
                                        </div>
                                        {formData.arrivalMethod === 'Flight' && (
                                            <>
                                                {formData.airline && (
                                                    <div className="summary-item">
                                                        <span className="summary-label">Airline:</span>
                                                        <span className="summary-value">{formData.airline}</span>
                                                    </div>
                                                )}
                                                {formData.flightNumber && (
                                                    <div className="summary-item">
                                                        <span className="summary-label">Flight Number:</span>
                                                        <span className="summary-value">{formData.flightNumber}</span>
                                                    </div>
                                                )}
                                                {formData.flightNotes && (
                                                    <div className="summary-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                                                        <span className="summary-label">Flight Details:</span>
                                                        <span className="summary-value" style={{ textAlign: 'left', maxWidth: '100%', fontSize: '0.82rem', color: '#4B5563', fontStyle: 'italic' }}>
                                                            {formData.flightNotes}
                                                        </span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        {formData.arrivalMethod === 'Overland' && formData.overlandNotes && (
                                            <div className="summary-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                                                <span className="summary-label">Overland Notes:</span>
                                                <span className="summary-value" style={{ textAlign: 'left', maxWidth: '100%', fontSize: '0.82rem', color: '#4B5563', fontStyle: 'italic' }}>
                                                    {formData.overlandNotes}
                                                </span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            {priceDetails && (
                                <div className="vi-price-box" style={{ 
                                    background: '#FFFFFF', 
                                    borderRadius: '16px', 
                                    padding: '24px', 
                                    border: '1px solid #E5E7EB',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                                    marginBottom: '25px',
                                    marginTop: '25px'
                                }}>
                                    <h4 className="vi-price-title" style={{ 
                                        fontSize: '1.1rem', 
                                        fontWeight: 700, 
                                        color: '#333', 
                                        margin: '0 0 20px 0' 
                                    }}>Price Breakdown</h4>
                                    
                                    <div className="vi-price-rows" style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563', alignItems: 'flex-start' }}>
                                            <div>
                                                <div style={{ color: '#4B5563', marginBottom: '6px' }}>Program Fee</div>
                                                <div className="vi-price-sub" style={{ fontSize: '0.85rem', color: '#6B7280' }}>
                                                    {weeks} {weeks === 1 ? 'Week' : 'Weeks'} {priceDetails.isFixed ? '' : `x ${formatPrice(priceDetails.average)}`}
                                                </div>
                                            </div>
                                            <span style={{ color: '#4B5563' }}>{formatPrice(priceDetails.total)}</span>
                                        </div>
                                        
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#328b61', marginTop: '8px' }}>
                                            <span>Volunteer Grant (20%)</span>
                                            <span>- {formatPrice(priceDetails.total * 0.2)}</span>
                                        </div>
                                        
                                        <div style={{ 
                                            margin: '12px 0 16px 0', 
                                            borderTop: '1px solid #E5E7EB' 
                                        }}></div>
                                        
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                            <span className="vi-price-strike" style={{ 
                                                color: '#d32f2f', 
                                                textDecoration: 'line-through',
                                                fontSize: '0.95rem'
                                            }}>US{formatPrice(priceDetails.total)}</span>
                                            
                                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                                <span className="vi-price-total-lbl" style={{ fontWeight: 700, color: '#333', fontSize: '1.05rem' }}>Total due</span>
                                                <span className="vi-price-total-val" style={{ 
                                                    fontWeight: 800, 
                                                    color: '#222', 
                                                    fontSize: '1.4rem'
                                                }}>US{formatPrice(priceDetails.total * 0.8)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {priceDetails.isMinLimit && (
                                        <div style={{ fontSize: '0.75rem', color: '#b45309', background: '#fef3c7', padding: '10px 12px', borderRadius: '10px', marginTop: '16px', fontWeight: 600, border: '1px solid #fde68a' }}>
                                            <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '6px' }}></i>
                                            {priceDetails.minWeeks} Week Minimum Required
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="summary-section">
                                <div className="summary-section-title"><i className="fa-solid fa-user"></i> Personal</div>
                                <div className="summary-item">
                                    <span className="summary-label">Name:</span>
                                    <span className="summary-value">{formData.userName || '—'}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Country:</span>
                                    <span className="summary-value">{formData.userCountry || '—'}</span>
                                </div>
                            </div>

                            <div className="summary-section">
                                <div className="summary-section-title"><i className="fa-solid fa-clipboard-check"></i> Checklist</div>
                                <div className="summary-item">
                                    <span className="summary-label">Emergency Contact:</span>
                                    <span className="summary-value">
                                        {formData.emergencyName && formData.emergencyPhone ? 
                                            <i className="fa-solid fa-check" style={{color: '#1ba352'}}></i> : 
                                            <span style={{opacity: 0.5}}>Pending</span>}
                                    </span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Documents (3):</span>
                                    <span className="summary-value">
                                        {documents.passport.status === 'success' && documents.visa.status === 'success' && documents.policeClearance.status === 'success' ? (
                                            <span style={{
                                                color: '#2d6ca4',
                                                fontWeight: 800,
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px'
                                            }}>
                                                <i className="fa-solid fa-circle-check" style={{ color: '#3b7fba' }}></i> 3/3 Verified
                                            </span>
                                        ) : (
                                            <span style={{ color: '#d97706', fontWeight: 600 }}>
                                                {[documents.passport.status, documents.visa.status, documents.policeClearance.status].filter(s => s === 'success').length}/3 Uploaded
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Declarations:</span>
                                    <span className="summary-value">
                                        {formData.hasBackgroundCheck && formData.hasInsurance ? 
                                            <i className="fa-solid fa-check" style={{color: '#1ba352'}}></i> : 
                                            <span style={{opacity: 0.5}}>Pending</span>}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                </div>
                
                {!submitted && (
                    <div className="vi-trust-badges" style={{ marginTop: '40px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '30px', opacity: 0.6 }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700 }}><i className="bi bi-shield-check" style={{ marginRight: '5px' }}></i> SSL Encrypted</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700 }}><i className="bi bi-lock" style={{ marginRight: '5px' }}></i> Secure Data</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700 }}><i className="bi bi-people" style={{ marginRight: '5px' }}></i> Global Standards</div>
                    </div>
                )}
            </div>

            <DocuSignModal 
                isOpen={isNdaModalOpen} 
                onClose={() => setIsNdaModalOpen(false)} 
                onSignComplete={handleNdaSignComplete} 
                defaultName={formData.userName}
                defaultEmail={formData.userEmail}
            />

            <style dangerouslySetInnerHTML={{ __html: `
                .prof-label {
                    display: block;
                    font-size: 0.85rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 10px;
                    color: #444;
                }
                .prof-input, .prof-textarea {
                    width: 100%;
                    padding: 18px 24px;
                    border-radius: 16px;
                    border: 2px solid #eee;
                    font-size: 1rem;
                    color: #111;
                    transition: all 0.3s ease;
                    font-family: inherit;
                }
                .prof-input:focus, .prof-textarea:focus {
                    outline: none;
                    border-color: var(--primary-green);
                    background: #fdfdfd;
                    box-shadow: 0 10px 30px rgba(27, 163, 82, 0.05);
                }
                .prof-select {
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='currentColor' class='bi bi-chevron-down' viewBox='0 0 16 16'%3E%3Cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 24px center;
                }
                .animate-fade-in {
                    animation: profFadeIn 0.5s ease forwards;
                }
                @keyframes profFadeIn {
                    from { opacity: 0; transform: translateY(15px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .form-layout-grid {
                    display: grid;
                    grid-template-columns: 1fr 380px;
                    gap: 40px;
                    align-items: start;
                }
                
                .arrival-card {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                }
                .arrival-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 15px 35px rgba(0,0,0,0.06);
                    border-color: #ccc !important;
                }
                
                .summary-card {
                    background: linear-gradient(135deg, #ffffff 0%, #f4fbf7 100%);
                    border-radius: 24px;
                    padding: 40px 35px;
                    color: #111827;
                    position: sticky;
                    top: 120px;
                    border: 1px solid rgba(27, 163, 82, 0.15);
                    box-shadow: 0 20px 40px rgba(27, 163, 82, 0.08);
                }

                .summary-title {
                    font-size: 1.6rem;
                    font-weight: 900;
                    margin-bottom: 30px;
                    padding-bottom: 25px;
                    border-bottom: 1px solid #E5E7EB;
                    color: #111827;
                }

                .summary-section {
                    margin-bottom: 30px;
                }

                .summary-section-title {
                    font-size: 0.85rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    color: #6B7280;
                    margin-bottom: 18px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .summary-item {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 12px;
                    font-size: 0.95rem;
                    line-height: 1.4;
                }

                .summary-label {
                    color: #4B5563;
                    font-weight: 600;
                }

                .summary-value {
                    font-weight: 800;
                    text-align: right;
                    max-width: 60%;
                    color: #111827;
                }

                .summary-value.highlight {
                    color: #1ba352;
                }

                .doc-upload-card {
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .doc-upload-card:hover {
                    box-shadow: 0 10px 25px rgba(0,0,0,0.04);
                }
                .doc-action-btn {
                    transition: all 0.2s ease;
                }
                .doc-action-btn:hover {
                    transform: translateY(-1px);
                    box-shadow: 0 2px 6px rgba(0,0,0,0.08);
                }

                .mobile-progress-bar {
                    display: none;
                }

                @media (max-width: 1024px) {
                    .form-layout-grid {
                        grid-template-columns: 1fr;
                        gap: 24px;
                    }
                    .summary-card {
                        position: static;
                    }
                }

                @media (max-width: 768px) {
                    .volunteer-inquiry-page {
                        padding: 12px 12px 48px !important;
                        background: #f8fafc !important;
                    }
                    .volunteer-inquiry-page .container {
                        padding: 0 !important;
                    }
                    .vi-page-header {
                        margin-bottom: 18px !important;
                    }
                    .vi-eyebrow {
                        font-size: 0.66rem !important;
                        letter-spacing: 1.5px !important;
                        margin-bottom: 5px !important;
                    }
                    .volunteer-inquiry-page h1.vi-main-title {
                        font-size: 1.45rem !important;
                        line-height: 1.2 !important;
                        margin: 0 !important;
                    }
                    .form-layout-grid {
                        gap: 16px !important;
                    }
                    .vi-form-card {
                        padding: 18px 14px !important;
                        border-radius: 18px !important;
                        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05) !important;
                    }
                    .vi-main-form {
                        min-height: 0 !important;
                    }

                    /* Compact Modern Mobile Step Progress */
                    .desktop-progress-bar {
                        display: none !important;
                    }
                    .mobile-progress-bar {
                        display: block;
                        margin-bottom: 18px;
                        padding-bottom: 14px;
                        border-bottom: 1px solid #f1f5f9;
                    }
                    .mobile-progress-top {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        margin-bottom: 10px;
                        gap: 8px;
                    }
                    .mobile-progress-left {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        min-width: 0;
                    }
                    .mobile-step-pill {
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
                    .mobile-step-name {
                        font-size: 0.78rem;
                        font-weight: 700;
                        color: #475569;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .mobile-step-percent {
                        font-size: 0.74rem;
                        font-weight: 800;
                        color: #3b7fba;
                        white-space: nowrap;
                    }
                    .mobile-progress-segments {
                        display: grid;
                        grid-template-columns: repeat(7, 1fr);
                        gap: 5px;
                    }
                    .mobile-progress-seg {
                        height: 5px;
                        border-radius: 999px;
                        background: #e2e8f0;
                        transition: all 0.3s ease;
                    }
                    .mobile-progress-seg.past {
                        background: #1ba352;
                    }
                    .mobile-progress-seg.active {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        box-shadow: 0 2px 6px rgba(59, 127, 186, 0.3);
                    }

                    /* Step Title & Fields */
                    .volunteer-inquiry-page h3.vi-step-title {
                        font-size: 1.12rem !important;
                        line-height: 1.25 !important;
                        margin-bottom: 16px !important;
                    }
                    .vi-step-stack {
                        gap: 14px !important;
                    }
                    .vi-grid-2 {
                        grid-template-columns: 1fr !important;
                        gap: 14px !important;
                    }
                    .vi-grid-3-smart {
                        grid-template-columns: 1fr 1fr !important;
                        gap: 10px 12px !important;
                    }
                    .vi-span-full-mobile {
                        grid-column: 1 / -1;
                    }
                    .prof-label {
                        font-size: 0.7rem !important;
                        letter-spacing: 0.6px !important;
                        margin-bottom: 6px !important;
                    }
                    .prof-input, .prof-textarea {
                        padding: 11px 13px !important;
                        border-radius: 12px !important;
                        border-width: 1.5px !important;
                        font-size: 0.88rem !important;
                        box-sizing: border-box !important;
                    }
                    .prof-select {
                        padding-right: 34px !important;
                        background-position: right 12px center !important;
                        background-size: 13px !important;
                    }
                    .prof-textarea {
                        min-height: 88px !important;
                    }

                    /* Step 2: Project Selector Bento Grid */
                    .vi-project-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                        gap: 9px !important;
                    }
                    .vi-project-card {
                        padding: 12px 11px !important;
                        border-radius: 14px !important;
                        gap: 5px !important;
                    }
                    .vi-project-card.vi-project-featured {
                        grid-column: 1 / -1;
                        padding: 13px 14px !important;
                    }
                    .vi-project-badge {
                        top: 8px !important;
                        right: 8px !important;
                        font-size: 0.56rem !important;
                        padding: 2px 7px !important;
                    }
                    .vi-project-icon {
                        font-size: 1.05rem !important;
                    }
                    .vi-project-title {
                        font-size: 0.8rem !important;
                        padding-right: 14px;
                    }
                    .vi-project-desc {
                        font-size: 0.7rem !important;
                        line-height: 1.35 !important;
                    }
                    .vi-project-check {
                        bottom: 9px !important;
                        right: 10px !important;
                        font-size: 0.88rem !important;
                    }
                    .vi-duration-cats {
                        gap: 7px !important;
                    }
                    .vi-duration-cat-btn {
                        flex: 1 1 calc(50% - 7px) !important;
                        padding: 9px 10px !important;
                        font-size: 0.76rem !important;
                        border-radius: 10px !important;
                    }

                    /* Step 3: Arrival Cards & Notice */
                    .vi-arrival-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                        gap: 10px !important;
                    }
                    .arrival-card {
                        padding: 14px 12px !important;
                        border-radius: 14px !important;
                        gap: 6px !important;
                    }
                    .arrival-card > i:first-child {
                        font-size: 1.2rem !important;
                    }
                    .arrival-card > span:nth-of-type(1) {
                        font-size: 0.84rem !important;
                    }
                    .arrival-card > span:nth-of-type(2) {
                        font-size: 0.71rem !important;
                        line-height: 1.35 !important;
                    }
                    .vi-notice-box {
                        padding: 12px 13px !important;
                        margin-top: 6px !important;
                        border-radius: 12px !important;
                        font-size: 0.78rem !important;
                        gap: 9px !important;
                    }

                    /* Step 6: Vetting Banner & Upload Cards */
                    .vi-vetting-banner {
                        padding: 12px 13px !important;
                        border-radius: 14px !important;
                        gap: 10px !important;
                        align-items: flex-start !important;
                    }
                    .vi-vetting-icon {
                        width: 34px !important;
                        height: 34px !important;
                        border-radius: 10px !important;
                        font-size: 0.95rem !important;
                    }
                    .vi-vetting-text {
                        font-size: 0.78rem !important;
                        line-height: 1.45 !important;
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

                    /* Step 7: Declarations */
                    .vi-declarations-box {
                        padding: 14px 12px !important;
                        border-radius: 14px !important;
                        gap: 12px !important;
                    }
                    .vi-decl-row {
                        gap: 10px !important;
                    }
                    .vi-decl-text {
                        font-size: 0.8rem !important;
                        line-height: 1.45 !important;
                    }

                    /* Form Navigation Buttons */
                    .vi-form-actions {
                        margin-top: 22px !important;
                        gap: 10px !important;
                    }
                    .vi-btn-back, .vi-btn-next {
                        padding: 12px 16px !important;
                        font-size: 0.86rem !important;
                    }
                    .vi-btn-next {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%) !important;
                        box-shadow: 0 6px 16px rgba(59, 127, 186, 0.28) !important;
                    }

                    /* Submitted Screen */
                    .vi-submitted-icon {
                        width: 60px !important;
                        height: 60px !important;
                        font-size: 1.7rem !important;
                        margin-bottom: 16px !important;
                    }
                    .volunteer-inquiry-page h2.vi-submitted-title {
                        font-size: 1.25rem !important;
                        margin-bottom: 10px !important;
                    }
                    .vi-submitted-desc {
                        font-size: 0.82rem !important;
                        line-height: 1.55 !important;
                    }
                    .vi-submitted-btn {
                        margin-top: 22px !important;
                        padding: 12px 26px !important;
                        font-size: 0.85rem !important;
                    }

                    /* Summary Card */
                    .summary-card {
                        padding: 18px 16px !important;
                        border-radius: 18px !important;
                        box-shadow: 0 10px 24px rgba(27, 163, 82, 0.06) !important;
                    }
                    .volunteer-inquiry-page h3.summary-title {
                        font-size: 1.08rem !important;
                        margin-bottom: 14px !important;
                        padding-bottom: 12px !important;
                    }
                    .summary-section {
                        margin-bottom: 16px !important;
                    }
                    .summary-section:last-child {
                        margin-bottom: 0 !important;
                    }
                    .summary-section-title {
                        font-size: 0.72rem !important;
                        margin-bottom: 10px !important;
                        gap: 7px !important;
                    }
                    .summary-item {
                        font-size: 0.82rem !important;
                        margin-bottom: 8px !important;
                        gap: 8px;
                    }
                    .vi-price-box {
                        padding: 14px !important;
                        border-radius: 14px !important;
                        margin: 14px 0 !important;
                    }
                    .vi-price-title {
                        font-size: 0.92rem !important;
                        margin-bottom: 12px !important;
                    }
                    .vi-price-rows {
                        font-size: 0.84rem !important;
                        gap: 8px !important;
                    }
                    .vi-price-sub {
                        font-size: 0.74rem !important;
                    }
                    .vi-price-strike {
                        font-size: 0.8rem !important;
                    }
                    .vi-price-total-lbl {
                        font-size: 0.9rem !important;
                    }
                    .vi-price-total-val {
                        font-size: 1.15rem !important;
                    }

                    /* Trust Badges */
                    .vi-trust-badges {
                        margin-top: 20px !important;
                        gap: 10px 18px !important;
                        flex-wrap: wrap !important;
                    }
                    .vi-trust-badges > div {
                        font-size: 0.72rem !important;
                    }
                }
            `}} />
        </div>
    );
};

export default VolunteerInquiryPage;
