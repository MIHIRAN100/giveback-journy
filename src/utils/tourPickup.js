/**
 * Shared pickup & duration rules for tour bookings.
 * Day trips (1 Day) and 2-day trips (2 Days) do not support Katunayake Airport pickup
 * or flight number entry — travelers must be picked up from a hotel or accommodation
 * in or near the tour's starting point.
 */

export const isShortTripTour = (tour, fallbackName = '') => {
    const daysStr = String(tour?.days || '').trim();
    const dayMatch = daysStr.match(/(\d+)\s*day/i);
    if (dayMatch) {
        const count = parseInt(dayMatch[1], 10);
        return count === 1 || count === 2;
    }

    const combinedName = `${tour?.name || ''} ${fallbackName || ''}`.trim();
    if (/\b(day\s*trip|full[- ]?day|1[- ]?day|2[- ]?days?)\b/i.test(combinedName)) {
        return true;
    }

    return false;
};

export const getTourStartCity = (tour) => {
    if (!tour) return 'Kandy';

    if (tour.startLocation) {
        const cleaned = String(tour.startLocation)
            .replace(/\s*\([^)]*\)\s*/g, '')
            .trim();
        if (cleaned && !/airport|katunayake|cmb/i.test(cleaned)) {
            return cleaned;
        }
    }

    const tourId = tour.id;
    if ([4, 8, 9, 10, 11, 12, 13].includes(tourId)) return 'Kandy';
    if (tourId === 6) return 'Galle Fort';
    if (tourId === 2) return 'Hikkaduwa or Galle';
    if (tourId === 3) return 'Kitulgala';

    if (tour.location) {
        const cleanedLoc = String(tour.location).split('&')[0].trim();
        if (cleanedLoc) return cleanedLoc;
    }

    return 'Kandy';
};

export const getDefaultJoiningPoint = (tour, fallbackName = '') => {
    if (isShortTripTour(tour, fallbackName)) {
        return '';
    }
    if (!tour) return 'Katunayake Airport (CMB)';
    const tourId = tour.id;
    if (tourId === 1) return 'Katunayake Airport (CMB)';
    if (tourId === 2) return 'Katunayake Airport, Hikkaduwa or Galle';
    if (tourId === 3) return 'Katunayake Airport (CMB) or Kitulgala';
    if (tourId === 4) return 'Kandy';
    if (tourId === 6) return 'Galle Fort';
    if (tourId === 14) return 'Katunayake Airport (CMB)';
    return 'Katunayake Airport (CMB)';
};

export const containsAirportPickup = (value) => {
    if (!value) return false;
    return /\b(katunayake|bandaranaike|cmb|bia|airport|air\s*port|terminal)\b/i.test(String(value));
};

export const validateShortTripPickup = (value, startCity) => {
    const city = startCity || 'the tour starting point';
    const trimmed = String(value || '').trim();
    if (!trimmed) {
        return `Please enter your hotel or accommodation name in or near ${city}.`;
    }
    if (containsAirportPickup(trimmed)) {
        return `Katunayake Airport (CMB) / airport pickup is not available for day trips or 2-day trips. Please enter a hotel or accommodation in or near ${city}.`;
    }
    if (trimmed.toLowerCase() === String(startCity || '').trim().toLowerCase()) {
        return `Please mention your specific hotel or accommodation name in or near ${city} for pickup.`;
    }
    return '';
};
