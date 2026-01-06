/**
 * STOKE NAV ❤️ - Client-Side Logic
 * All assessment and recommendation logic runs in the browser
 * Developed by MENCHA TEMBONG ❤️
 */

// Stroke Assessment Logic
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
      likelihoodRationale += `; Last known well >24h ago (${timeSinceLKW.toFixed(1)}h)`;
    } else if (timeSinceLKW <= 4.5) {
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

function determineLVOSuspicion(assessment, strokeAssessment) {
  const {
    facialDroop,
    armWeakness,
    speechDifficulty,
    severeNeurologicalDeficit
  } = assessment;
  
  const { fastPositiveCount, strokeLikelihood } = strokeAssessment;
  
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
  
  // Rule 4: Severe speech difficulty + arm weakness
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

// Distance calculation (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function estimateTravelTime(distanceKm) {
  const averageSpeedKmh = 60;
  return Math.round((distanceKm / averageSpeedKmh) * 60);
}

function getRequiredCapability(assessment) {
  const { lvoSuspicion, strokeLikelihood, timeSinceLastKnownWell } = assessment;
  
  if (lvoSuspicion && lvoSuspicion.lvoSuspected) {
    return 'Comprehensive';
  }
  
  if (strokeLikelihood === 'High' && timeSinceLastKnownWell <= 6) {
    return 'Comprehensive';
  }
  
  return 'Primary';
}

function recommendDestination({ assessment, currentLocation, strokeCenters }) {
  if (!currentLocation || !currentLocation.latitude || !currentLocation.longitude) {
    throw new Error('Valid GPS location required');
  }
  
  if (!strokeCenters || strokeCenters.length === 0) {
    throw new Error('Stroke center data required');
  }
  
  const requiredCapability = getRequiredCapability(assessment);
  const { latitude: currentLat, longitude: currentLon } = currentLocation;
  
  const scoredCenters = strokeCenters.map(center => {
    const distance = calculateDistance(
      currentLat,
      currentLon,
      center.latitude,
      center.longitude
    );
    
    const travelTime = estimateTravelTime(distance);
    
    let capabilityScore = 0;
    if (center.capabilityLevel === requiredCapability) {
      capabilityScore = 100;
    } else if (requiredCapability === 'Primary' && center.capabilityLevel === 'Comprehensive') {
      capabilityScore = 80;
    } else if (requiredCapability === 'Comprehensive' && center.capabilityLevel === 'Primary') {
      capabilityScore = 0;
    }
    
    const distanceScore = Math.max(0, 50 * (1 - distance / 100));
    const timeScore = Math.max(0, 30 * (1 - travelTime / 60));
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
  
  const eligibleCenters = scoredCenters.filter(c => c.meetsCapabilityRequirement);
  
  if (eligibleCenters.length === 0) {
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
  
  eligibleCenters.sort((a, b) => {
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }
    return a.distance - b.distance;
  });
  
  const recommended = eligibleCenters[0];
  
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

// FHIR Generation
function createPatientResource(patientData) {
  return {
    resourceType: 'Patient',
    id: patientData.patientId || `patient-${Date.now()}`,
    identifier: patientData.identifier ? [{
      system: patientData.identifier.system || 'http://hospital.example.org/patients',
      value: patientData.identifier.value
    }] : [],
    gender: patientData.sex?.toLowerCase() || 'unknown',
    birthDate: patientData.birthDate || undefined,
    extension: patientData.approximateAge ? [{
      url: 'http://hl7.org/fhir/StructureDefinition/patient-age',
      valueAge: {
        value: patientData.approximateAge,
        unit: 'years'
      }
    }] : []
  };
}

function createEncounterResource(caseData, destination) {
  return {
    resourceType: 'Encounter',
    id: `encounter-${caseData.caseId}`,
    status: 'in-progress',
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: 'AMB',
      display: 'ambulatory'
    },
    type: [{
      coding: [{
        system: 'http://snomed.info/sct',
        code: '308335008',
        display: 'Patient encounter procedure'
      }]
    }],
    serviceType: {
      coding: [{
        system: 'http://snomed.info/sct',
        code: '225746001',
        display: 'Emergency medical service'
      }]
    },
    subject: {
      reference: `Patient/${caseData.patientId || 'patient-unknown'}`
    },
    period: {
      start: caseData.initiatedAt || new Date().toISOString()
    },
    location: [{
      location: {
        reference: `Location/${destination.id || 'location-unknown'}`,
        display: destination.name || destination
      }
    }]
  };
}

function createFASTObservations(assessment, caseId) {
  const observations = [];
  
  observations.push({
    resourceType: 'Observation',
    id: `fast-facial-${caseId}`,
    status: 'final',
    category: [{
      coding: [{
        system: 'http://terminology.hl7.org/CodeSystem/observation-category',
        code: 'exam',
        display: 'Exam'
      }]
    }],
    code: {
      coding: [{
        system: 'http://snomed.info/sct',
        code: '442083009',
        display: 'Facial droop'
      }],
      text: 'Facial droop'
    },
    subject: {
      reference: `Patient/${assessment.patientId || 'patient-unknown'}`
    },
    valueBoolean: assessment.facialDroop || false,
    effectiveDateTime: new Date().toISOString()
  });
  
  observations.push({
    resourceType: 'Observation',
    id: `fast-arm-${caseId}`,
    status: 'final',
    category: [{
      coding: [{
        system: 'http://terminology.hl7.org/CodeSystem/observation-category',
        code: 'exam',
        display: 'Exam'
      }]
    }],
    code: {
      coding: [{
        system: 'http://snomed.info/sct',
        code: '442085002',
        display: 'Arm weakness'
      }],
      text: 'Arm weakness'
    },
    subject: {
      reference: `Patient/${assessment.patientId || 'patient-unknown'}`
    },
    valueBoolean: assessment.armWeakness || false,
    effectiveDateTime: new Date().toISOString()
  });
  
  observations.push({
    resourceType: 'Observation',
    id: `fast-speech-${caseId}`,
    status: 'final',
    category: [{
      coding: [{
        system: 'http://terminology.hl7.org/CodeSystem/observation-category',
        code: 'exam',
        display: 'Exam'
      }]
    }],
    code: {
      coding: [{
        system: 'http://snomed.info/sct',
        code: '442084003',
        display: 'Speech difficulty'
      }],
      text: 'Speech difficulty'
    },
    subject: {
      reference: `Patient/${assessment.patientId || 'patient-unknown'}`
    },
    valueBoolean: assessment.speechDifficulty || false,
    effectiveDateTime: new Date().toISOString()
  });
  
  if (assessment.lastKnownWell) {
    observations.push({
      resourceType: 'Observation',
      id: `fast-lkw-${caseId}`,
      status: 'final',
      category: [{
        coding: [{
          system: 'http://terminology.hl7.org/CodeSystem/observation-category',
          code: 'exam',
          display: 'Exam'
        }]
      }],
      code: {
        coding: [{
          system: 'http://snomed.info/sct',
          code: '423493009',
          display: 'Last known well time'
        }],
        text: 'Last known well'
      },
      subject: {
        reference: `Patient/${assessment.patientId || 'patient-unknown'}`
      },
      valueDateTime: assessment.lastKnownWell,
      effectiveDateTime: new Date().toISOString()
    });
  }
  
  if (assessment.strokeLikelihood) {
    observations.push({
      resourceType: 'Observation',
      id: `stroke-likelihood-${caseId}`,
      status: 'final',
      category: [{
        coding: [{
          system: 'http://terminology.hl7.org/CodeSystem/observation-category',
          code: 'exam',
          display: 'Exam'
        }]
      }],
      code: {
        coding: [{
          system: 'http://snomed.info/sct',
          code: '422504002',
          display: 'Stroke likelihood'
        }],
        text: 'Stroke likelihood'
      },
      subject: {
        reference: `Patient/${assessment.patientId || 'patient-unknown'}`
      },
      valueString: assessment.strokeLikelihood,
      effectiveDateTime: new Date().toISOString()
    });
  }
  
  return observations;
}

function createFHIRBundle({ caseId, patientData, assessment, encounter }) {
  const bundle = {
    resourceType: 'Bundle',
    id: `bundle-${caseId}`,
    type: 'transaction',
    timestamp: new Date().toISOString(),
    entry: []
  };
  
  if (patientData) {
    const patient = createPatientResource(patientData);
    bundle.entry.push({
      fullUrl: `urn:uuid:${patient.id}`,
      resource: patient,
      request: {
        method: 'POST',
        url: 'Patient'
      }
    });
  }
  
  if (encounter) {
    const encounterResource = createEncounterResource(encounter, encounter.destination);
    bundle.entry.push({
      fullUrl: `urn:uuid:${encounterResource.id}`,
      resource: encounterResource,
      request: {
        method: 'POST',
        url: 'Encounter'
      }
    });
  }
  
  if (assessment) {
    const observations = createFASTObservations(assessment, caseId);
    observations.forEach(obs => {
      bundle.entry.push({
        fullUrl: `urn:uuid:${obs.id}`,
        resource: obs,
        request: {
          method: 'POST',
          url: 'Observation'
        }
      });
    });
  }
  
  return bundle;
}

