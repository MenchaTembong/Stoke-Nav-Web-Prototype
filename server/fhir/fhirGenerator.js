/**
 * FHIR resource generator for EHR integration
 * Creates FHIR-compliant resources from prehospital assessment data
 */

/**
 * Create FHIR Patient resource
 */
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

/**
 * Create FHIR Encounter resource for prehospital encounter
 */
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

/**
 * Create FHIR Observation resources for FAST assessment
 */
function createFASTObservations(assessment, caseId) {
  const observations = [];
  
  // Facial droop observation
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
  
  // Arm weakness observation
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
  
  // Speech difficulty observation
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
  
  // Last known well time observation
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
  
  // Stroke likelihood observation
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

/**
 * Create complete FHIR Bundle for EHR transmission
 */
function createFHIRBundle({ caseId, patientData, assessment, encounter }) {
  const bundle = {
    resourceType: 'Bundle',
    id: `bundle-${caseId}`,
    type: 'transaction',
    timestamp: new Date().toISOString(),
    entry: []
  };
  
  // Add Patient resource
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
  
  // Add Encounter resource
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
  
  // Add FAST Observation resources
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

module.exports = {
  createFHIRBundle,
  createPatientResource,
  createEncounterResource,
  createFASTObservations
};

