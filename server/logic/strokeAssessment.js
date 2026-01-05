/**
 * Rule-based stroke assessment logic
 * Based on FAST assessment and clinical guidelines
 * NO machine learning - purely deterministic rules
 */

/**
 * Assesses stroke likelihood based on FAST components
 * @param {Object} assessment - FAST assessment data
 * @returns {Object} Stroke assessment result
 */
function assessStroke(assessment) {
  const {
    facialDroop,
    armWeakness,
    speechDifficulty,
    lastKnownWell,
    knownAtrialFibrillation,
    anticoagulantUse,
    severeNeurologicalDeficit
  } = assessment;
  
  // Count positive FAST components
  const fastPositiveCount = [
    facialDroop,
    armWeakness,
    speechDifficulty
  ].filter(Boolean).length;
  
  // Calculate time since last known well (in hours)
  const timeSinceLKW = lastKnownWell 
    ? (Date.now() - new Date(lastKnownWell).getTime()) / (1000 * 60 * 60)
    : null;
  
  // Rule 1: Stroke Suspected
  // Stroke is suspected if at least one FAST component is positive
  const strokeSuspected = fastPositiveCount > 0;
  
  // Rule 2: Stroke Likelihood Category
  let strokeLikelihood = 'Low';
  let likelihoodRationale = '';
  
  if (fastPositiveCount === 0) {
    strokeLikelihood = 'Low';
    likelihoodRationale = 'No FAST components positive';
  } else if (fastPositiveCount === 1) {
    strokeLikelihood = 'Moderate';
    likelihoodRationale = 'One FAST component positive';
  } else if (fastPositiveCount >= 2) {
    strokeLikelihood = 'High';
    likelihoodRationale = 'Two or more FAST components positive';
  }
  
  // Additional factors that increase likelihood
  if (strokeLikelihood === 'Moderate' && (knownAtrialFibrillation || anticoagulantUse)) {
    strokeLikelihood = 'High';
    likelihoodRationale += '; Elevated by cardiac/anticoagulant factors';
  }
  
  // Rule 3: Time-based considerations
  if (timeSinceLKW !== null) {
    if (timeSinceLKW > 24) {
      // Beyond 24 hours - still assess but note time window
      likelihoodRationale += `; Last known well >24h ago (${timeSinceLKW.toFixed(1)}h)`;
    } else if (timeSinceLKW <= 4.5) {
      // Within thrombolysis window
      likelihoodRationale += `; Within acute treatment window (${timeSinceLKW.toFixed(1)}h)`;
    }
  }
  
  return {
    strokeSuspected,
    strokeLikelihood,
    likelihoodRationale,
    fastPositiveCount,
    timeSinceLastKnownWell: timeSinceLKW
  };
}

/**
 * Determines Large Vessel Occlusion (LVO) suspicion
 * Based on clinical indicators of severe stroke
 * @param {Object} assessment - FAST assessment data
 * @param {Object} strokeAssessment - Results from assessStroke()
 * @returns {Object} LVO suspicion result
 */
function determineLVOSuspicion(assessment, strokeAssessment) {
  const {
    facialDroop,
    armWeakness,
    speechDifficulty,
    severeNeurologicalDeficit
  } = assessment;
  
  const { fastPositiveCount, strokeLikelihood } = strokeAssessment;
  
  // LVO suspicion rules (based on clinical indicators)
  let lvoSuspected = false;
  let lvoRationale = '';
  
  // Rule 1: Multiple FAST components + severe deficit
  if (fastPositiveCount >= 2 && severeNeurologicalDeficit) {
    lvoSuspected = true;
    lvoRationale = 'Multiple FAST components positive with severe neurological deficit';
  }
  
  // Rule 2: All three FAST components positive
  if (facialDroop && armWeakness && speechDifficulty) {
    lvoSuspected = true;
    lvoRationale = 'All three FAST components positive (high LVO suspicion)';
  }
  
  // Rule 3: High stroke likelihood + severe deficit
  if (strokeLikelihood === 'High' && severeNeurologicalDeficit) {
    lvoSuspected = true;
    lvoRationale = 'High stroke likelihood with severe neurological deficit';
  }
  
  // Rule 4: Severe speech difficulty + arm weakness (common LVO pattern)
  if (speechDifficulty && armWeakness && !facialDroop) {
    lvoSuspected = true;
    lvoRationale = 'Speech difficulty with arm weakness (possible LVO pattern)';
  }
  
  if (!lvoSuspected) {
    lvoRationale = 'LVO suspicion low based on assessment findings';
  }
  
  return {
    lvoSuspected,
    lvoRationale
  };
}

/**
 * Get explainable rationale for assessment
 * @param {Object} assessment - Full assessment data
 * @returns {string} Human-readable explanation
 */
function getAssessmentRationale(assessment) {
  const strokeResult = assessStroke(assessment);
  const lvoResult = determineLVOSuspicion(assessment, strokeResult);
  
  let rationale = `Assessment Results:\n`;
  rationale += `- Stroke Suspected: ${strokeResult.strokeSuspected ? 'Yes' : 'No'}\n`;
  rationale += `- Stroke Likelihood: ${strokeResult.strokeLikelihood}\n`;
  rationale += `- Rationale: ${strokeResult.likelihoodRationale}\n`;
  rationale += `- LVO Suspected: ${lvoResult.lvoSuspected ? 'Yes' : 'No'}\n`;
  rationale += `- LVO Rationale: ${lvoResult.lvoRationale}`;
  
  return rationale;
}

module.exports = {
  assessStroke,
  determineLVOSuspicion,
  getAssessmentRationale
};

