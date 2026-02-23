export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3958.8; // Radius of the Earth in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

export function calculateQuestionnaireMatch(providerAnswers: any[], requestAnswers: any[]): number {
    if (!providerAnswers || !requestAnswers || requestAnswers.length === 0) return 0;

    let matchScore = 0;
    let totalQuestions = 0;

    requestAnswers.forEach(reqAns => {
        totalQuestions++;
        const provAns = providerAnswers.find(pa => pa.questionId === reqAns.questionId);

        if (provAns) {
            let reqVal, provVal;
            try {
                reqVal = typeof reqAns.answerValue === 'string' ? JSON.parse(reqAns.answerValue) : reqAns.answerValue;
                provVal = typeof provAns.answerValue === 'string' ? JSON.parse(provAns.answerValue) : provAns.answerValue;
            } catch (e) {
                reqVal = reqAns.answerValue;
                provVal = provAns.answerValue;
            }

            if (Array.isArray(reqVal) && Array.isArray(provVal)) {
                // Multi-select overlap
                const overlap = reqVal.filter((v: any) => provVal.includes(v)).length;
                matchScore += overlap / reqVal.length;
            } else if (reqVal === provVal) {
                matchScore += 1;
            }
        }
    });

    return totalQuestions > 0 ? matchScore / totalQuestions : 0;
}

export function calculateProfileCompleteness(provider: any): number {
    const fields = [
        'businessName', 'headline', 'bio', 'profilePhoto',
        'yearsExperience', 'availability'
    ];
    const completedFields = fields.filter(field => !!provider[field]);
    return (completedFields.length / fields.length) * 100;
}

export function calculateResponseRate(quotesCount: number, leadsCount: number): number {
    if (leadsCount === 0) return 1; // Default to 100% if no leads yet
    return Math.min(quotesCount / leadsCount, 1);
}

export function calculateScore(provider: any, request: any) {
    let score = 0;

    // 1. Distance (40%) - Closer = higher
    const distance = calculateDistance(
        provider.latitude, provider.longitude,
        request.latitude, request.longitude
    );

    if (distance > provider.serviceRadiusMiles) return 0;

    score += (1 - distance / provider.serviceRadiusMiles) * 40;

    // 2. Rating (20%) - avgRating * 4 (since max rating is 5)
    score += (provider.avgRating || 0) * 4;

    // 3. Response Rate (15%)
    const responseRate = calculateResponseRate(
        provider._count?.quotes || 0,
        provider._count?.leadMatches || 0
    );
    score += responseRate * 15;

    // 4. Tier (15%)
    if (provider.tier === 'TIER_2_PRO' || provider.tier === 'PRO' || provider.tier === 'TIER_1_PREMIUM') {
        score += 15;
    }

    // 5. Questionnaire Match (10%)
    const match = calculateQuestionnaireMatch(provider.answers, request.answers);
    score += match * 10;

    // 6. Completeness (10%)
    const completeness = calculateProfileCompleteness(provider);
    score += (completeness / 100) * 10;

    // 7. Budget match (bonus 10% if within range) - New requirement from Phase 10 request
    if (request.budgetMin && request.budgetMax && provider.hourlyRate) {
        // Simple heuristic: if provider's hourly rate * 4h is within budget
        const estMinPrice = provider.hourlyRate * 2;
        if (estMinPrice >= request.budgetMin && estMinPrice <= request.budgetMax) {
            score += 10;
        }
    }

    return Math.min(Math.round(score), 100);
}
