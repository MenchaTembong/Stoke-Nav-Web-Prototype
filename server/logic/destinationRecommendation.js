const { getDistance, getCenter } = require('geolib');

/**
 * Recommends optimal stroke center destination
 * Based on clinical needs, GPS location, and stroke center capabilities
 */

/**
 * Calculate distance between two GPS coordinates (in km)
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  return getDistance(
    { latitude: lat1, longitude: lon1 },
    { latitude: lat2, longitude: lon2 }
  ) / 1000; // Convert meters to kilometers
}

/**
 * Estimate travel time based on distance (assuming average EMS speed)
 * @param {number} distanceKm - Distance in kilometers
 * @returns {number} Estimated travel time in minutes
 */
function estimateTravelTime(distanceKm) {
  // Average EMS speed: ~60 km/h in urban, ~80 km/h in rural
  // Using conservative 60 km/h average
  const averageSpeedKmh = 60;
  return Math.round((distanceKm / averageSpeedKmh) * 60);
}

/**
 * Determine required stroke center capability level
 * @param {Object} assessment - Stroke assessment data
 * @returns {string} Required capability: 'Primary' or 'Comprehensive'
 */
function getRequiredCapability(assessment) {
  const { lvoSuspicion, strokeLikelihood, timeSinceLastKnownWell } = assessment;
  
  // LVO suspicion requires Comprehensive Stroke Center (CSC)
  if (lvoSuspicion && lvoSuspicion.lvoSuspected) {
    return 'Comprehensive';
  }
  
  // High likelihood within treatment window may benefit from CSC
  if (strokeLikelihood === 'High' && timeSinceLastKnownWell <= 6) {
    return 'Comprehensive';
  }
  
  // Otherwise, Primary Stroke Center (PSC) is sufficient
  return 'Primary';
}

/**
 * Score stroke centers based on multiple factors
 * @param {Object} params - Recommendation parameters
 * @returns {Object} Recommended destination with rationale
 */
function recommendDestination({ assessment, currentLocation, strokeCenters }) {
  if (!currentLocation || !currentLocation.latitude || !currentLocation.longitude) {
    throw new Error('Valid GPS location required');
  }
  
  if (!strokeCenters || strokeCenters.length === 0) {
    throw new Error('Stroke center data required');
  }
  
  const requiredCapability = getRequiredCapability(assessment);
  const { latitude: currentLat, longitude: currentLon } = currentLocation;
  
  // Filter and score stroke centers
  const scoredCenters = strokeCenters.map(center => {
    const distance = calculateDistance(
      currentLat,
      currentLon,
      center.latitude,
      center.longitude
    );
    
    const travelTime = estimateTravelTime(distance);
    
    // Capability match score (higher is better)
    let capabilityScore = 0;
    if (center.capabilityLevel === requiredCapability) {
      capabilityScore = 100;
    } else if (requiredCapability === 'Primary' && center.capabilityLevel === 'Comprehensive') {
      // Comprehensive can handle Primary needs (over-qualified but acceptable)
      capabilityScore = 80;
    } else if (requiredCapability === 'Comprehensive' && center.capabilityLevel === 'Primary') {
      // Primary cannot handle Comprehensive needs
      capabilityScore = 0;
    }
    
    // Distance score (closer is better, max 50 points)
    // Score decreases linearly: 50 points at 0km, 0 points at 100km+
    const distanceScore = Math.max(0, 50 * (1 - distance / 100));
    
    // Time score (faster is better, max 30 points)
    // Score decreases: 30 points at 0min, 0 points at 60min+
    const timeScore = Math.max(0, 30 * (1 - travelTime / 60));
    
    // Availability score (if center has capacity info)
    const availabilityScore = center.available !== false ? 20 : 0;
    
    const totalScore = capabilityScore + distanceScore + timeScore + availabilityScore;
    
    return {
      ...center,
      distance,
      travelTime,
      capabilityScore,
      distanceScore,
      timeScore,
      availabilityScore,
      totalScore,
      meetsCapabilityRequirement: capabilityScore > 0
    };
  });
  
  // Filter to only centers that meet capability requirements
  const eligibleCenters = scoredCenters.filter(c => c.meetsCapabilityRequirement);
  
  if (eligibleCenters.length === 0) {
    // Fallback: if no center meets capability, use closest comprehensive
    const comprehensiveCenters = scoredCenters.filter(c => c.capabilityLevel === 'Comprehensive');
    if (comprehensiveCenters.length > 0) {
      comprehensiveCenters.sort((a, b) => a.distance - b.distance);
      const fallback = comprehensiveCenters[0];
      return {
        recommendedDestination: fallback.name,
        center: fallback,
        rationale: `No ${requiredCapability} Stroke Center available. Recommending closest Comprehensive Stroke Center (${fallback.name}) - ${fallback.distance.toFixed(1)}km, ~${fallback.travelTime}min travel time. Note: May require secondary transfer.`,
        warning: 'Capability mismatch - secondary transfer may be needed'
      };
    }
    throw new Error('No eligible stroke centers found');
  }
  
  // Sort by total score (descending), then by distance (ascending)
  eligibleCenters.sort((a, b) => {
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }
    return a.distance - b.distance;
  });
  
  const recommended = eligibleCenters[0];
  
  // Build rationale
  let rationale = `Recommended: ${recommended.name} (${recommended.capabilityLevel} Stroke Center)\n`;
  rationale += `Rationale: `;
  rationale += `Matches required ${requiredCapability} capability level. `;
  rationale += `Distance: ${recommended.distance.toFixed(1)}km. `;
  rationale += `Estimated travel time: ~${recommended.travelTime} minutes. `;
  
  if (assessment.lvoSuspicion && assessment.lvoSuspicion.lvoSuspected) {
    rationale += `Patient has LVO suspicion - Comprehensive Stroke Center required for potential thrombectomy. `;
  }
  
  if (recommended.distance > 50) {
    rationale += `Note: Long distance may impact time-to-treatment. Consider local Primary Stroke Center if available.`;
  }
  
  return {
    recommendedDestination: recommended.name,
    center: recommended,
    rationale: rationale.trim(),
    alternativeCenters: eligibleCenters.slice(1, 3).map(c => ({
      name: c.name,
      distance: c.distance,
      travelTime: c.travelTime,
      capabilityLevel: c.capabilityLevel
    }))
  };
}

module.exports = {
  recommendDestination,
  calculateDistance,
  estimateTravelTime,
  getRequiredCapability
};

