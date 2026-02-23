/**
 * Calculate distance between two coordinates in miles using Haversine formula
 */
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 0;

    const R = 3959; // Radius of Earth in miles
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(1));
}

function toRad(value: number): number {
    return value * Math.PI / 180;
}

/**
 * Check if a location is within a provider's service radius
 */
export function isWithinRadius(
    providerLat: number,
    providerLon: number,
    targetLat: number,
    targetLon: number,
    radiusMiles: number
): boolean {
    const distance = getDistance(providerLat, providerLon, targetLat, targetLon);
    return distance <= radiusMiles;
}
