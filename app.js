/**
 * STOKE NAV ❤️ - Standalone Client-Side Application
 * No server required - runs entirely in the browser
 * Developed by MENCHA TEMBONG ❤️
 */

// Stroke Centers Data (embedded)
const STROKE_CENTERS = [
  {
    "id": "CSC-001",
    "name": "Metro General Hospital",
    "capabilityLevel": "Comprehensive",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "address": "123 Medical Center Drive, Metro City",
    "phone": "555-0100",
    "available": true,
    "thrombectomyCapable": true,
    "neurosurgeryAvailable": true
  },
  {
    "id": "PSC-001",
    "name": "Community Regional Hospital",
    "capabilityLevel": "Primary",
    "latitude": 40.7580,
    "longitude": -73.9855,
    "address": "456 Health Parkway, Community Town",
    "phone": "555-0200",
    "available": true,
    "thrombectomyCapable": false,
    "neurosurgeryAvailable": false
  },
  {
    "id": "CSC-002",
    "name": "University Medical Center",
    "capabilityLevel": "Comprehensive",
    "latitude": 40.7505,
    "longitude": -73.9934,
    "address": "789 Academic Avenue, University District",
    "phone": "555-0300",
    "available": true,
    "thrombectomyCapable": true,
    "neurosurgeryAvailable": true
  },
  {
    "id": "PSC-002",
    "name": "Riverside Hospital",
    "capabilityLevel": "Primary",
    "latitude": 40.7282,
    "longitude": -73.9942,
    "address": "321 Riverside Drive, Riverside",
    "phone": "555-0400",
    "available": true,
    "thrombectomyCapable": false,
    "neurosurgeryAvailable": false
  }
];

// Application State
let appState = {
    currentStep: 'initiate',
    caseId: null,
    caseData: null,
    assessment: {},
    assessmentResult: null,
    destinationRecommendation: null,
    notificationResult: null,
    fhirBundle: null
};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    getCurrentLocation();
});

function initializeApp() {
    updateProgress(1);
    showStep('initiate');
}

function setupEventListeners() {
    // Case initiation
    document.getElementById('btnInitiate').addEventListener('click', initiateCase);
    
    // Assessment submission
    document.getElementById('btnSubmitAssessment').addEventListener('click', submitAssessment);
    
    // Option buttons (Yes/No)
    document.querySelectorAll('.btn-option').forEach(btn => {
        btn.addEventListener('click', handleOptionClick);
    });
    
    // Navigation buttons
    document.getElementById('btnContinueToDestination').addEventListener('click', () => {
        showStep('destination');
        loadDestinationRecommendation();
    });
    
    // Navigation action buttons (set up in loadDestinationRecommendation)
    // btnOpenNavigation and btnCallHospital are set up dynamically
    
    document.getElementById('btnConfirmDestination').addEventListener('click', confirmDestination);
    document.getElementById('btnContinueToFHIR').addEventListener('click', () => {
        showStep('fhir');
        generateFHIRBundle();
    });
    
    document.getElementById('btnComplete').addEventListener('click', completeCase);
    document.getElementById('btnNewCase').addEventListener('click', resetApp);
    
    // Enable submit button when required fields are filled
    document.getElementById('lastKnownWell').addEventListener('change', checkAssessmentComplete);
}

// Get current GPS location
function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                appState.currentLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
            },
            (error) => {
                console.warn('GPS not available:', error);
                // Use default location for demo
                appState.currentLocation = {
                    latitude: 40.7128,
                    longitude: -74.0060
                };
            }
        );
    } else {
        // Fallback for demo
        appState.currentLocation = {
            latitude: 40.7128,
            longitude: -74.0060
        };
    }
}

// Step 1: Initiate Case
function initiateCase() {
    const emsUnitId = document.getElementById('emsUnitId').value || 'DEMO-UNIT-001';
    const statusDiv = document.getElementById('initiateStatus');
    
    try {
        statusDiv.textContent = 'Initiating case...';
        statusDiv.className = 'status-message info';
        
        // Create case data locally
        const caseData = {
            caseId: `CASE-${Date.now()}`,
            initiatedAt: new Date().toISOString(),
            emsUnitId: emsUnitId || 'UNKNOWN',
            gpsLocation: appState.currentLocation,
            status: 'initiated'
        };
        
        appState.caseId = caseData.caseId;
        appState.caseData = caseData;
        
        statusDiv.textContent = `Case initiated: ${caseData.caseId}`;
        statusDiv.className = 'status-message success';
        
        setTimeout(() => {
            showStep('assessment');
            updateProgress(2);
        }, 1000);
        
    } catch (error) {
        statusDiv.textContent = `Error: ${error.message}`;
        statusDiv.className = 'status-message error';
    }
}

// Handle option button clicks (Yes/No)
function handleOptionClick(event) {
    const button = event.target;
    const field = button.dataset.field;
    const value = button.dataset.value === 'true';
    
    // Update state
    appState.assessment[field] = value;
    
    // Update UI - remove selected from siblings, add to clicked
    const siblings = button.parentElement.querySelectorAll('.btn-option');
    siblings.forEach(btn => {
        btn.classList.remove('selected', 'yes', 'no');
    });
    
    button.classList.add('selected');
    if (value) {
        button.classList.add('yes');
    } else {
        button.classList.add('no');
    }
    
    checkAssessmentComplete();
}

// Check if assessment is complete
function checkAssessmentComplete() {
    const requiredFields = ['facialDroop', 'armWeakness', 'speechDifficulty'];
    const hasAllRequired = requiredFields.every(field => 
        appState.assessment[field] !== undefined
    );
    const hasLastKnownWell = document.getElementById('lastKnownWell').value !== '';
    
    const submitBtn = document.getElementById('btnSubmitAssessment');
    submitBtn.disabled = !(hasAllRequired && hasLastKnownWell);
}

// Step 2: Submit Assessment
function submitAssessment() {
    const statusDiv = document.getElementById('assessmentStatus');
    const lastKnownWell = document.getElementById('lastKnownWell').value;
    const approximateAge = document.getElementById('approximateAge').value;
    const sex = document.getElementById('sex').value;
    
    // Prepare assessment data
    const assessmentData = {
        ...appState.assessment,
        lastKnownWell: lastKnownWell ? new Date(lastKnownWell).toISOString() : null,
        approximateAge: approximateAge ? parseInt(approximateAge) : null,
        sex: sex || null
    };
    
    try {
        statusDiv.textContent = 'Processing assessment...';
        statusDiv.className = 'status-message info';
        
        // Perform rule-based stroke assessment (client-side)
        const strokeAssessment = assessStroke(assessmentData);
        const lvoSuspicion = determineLVOSuspicion(assessmentData, strokeAssessment);
        
        const result = {
            caseId: appState.caseId,
            assessment: {
                ...assessmentData,
                ...strokeAssessment,
                lvoSuspicion
            },
            timestamp: new Date().toISOString()
        };
        
        appState.assessmentResult = result.assessment;
        appState.assessment = { ...assessmentData, ...result.assessment };
        
        // Display results
        displayAssessmentResults(result.assessment);
        
        statusDiv.textContent = 'Assessment complete';
        statusDiv.className = 'status-message success';
        
        setTimeout(() => {
            showStep('results');
            updateProgress(3);
        }, 1500);
        
    } catch (error) {
        statusDiv.textContent = `Error: ${error.message}`;
        statusDiv.className = 'status-message error';
    }
}

// Display assessment results
function displayAssessmentResults(assessment) {
    const resultsDiv = document.getElementById('assessmentResults');
    
    const fastCount = [
        assessment.facialDroop,
        assessment.armWeakness,
        assessment.speechDifficulty
    ].filter(Boolean).length;
    
    let html = `
        <h3>Assessment Summary</h3>
        <div class="result-item">
            <div class="result-label">Stroke Suspected</div>
            <div class="result-value">${assessment.strokeSuspected ? '✓ Yes' : '✗ No'}</div>
        </div>
        <div class="result-item">
            <div class="result-label">Stroke Likelihood</div>
            <div class="result-value" style="font-weight: 700; color: ${
                assessment.strokeLikelihood === 'High' ? 'var(--danger-color)' :
                assessment.strokeLikelihood === 'Moderate' ? 'var(--warning-color)' :
                'var(--text-secondary)'
            }">${assessment.strokeLikelihood}</div>
        </div>
        <div class="result-item">
            <div class="result-label">FAST Components Positive</div>
            <div class="result-value">${fastCount} of 3</div>
        </div>
        <div class="result-item">
            <div class="result-label">LVO Suspected</div>
            <div class="result-value">${assessment.lvoSuspicion?.lvoSuspected ? '✓ Yes' : '✗ No'}</div>
        </div>
        ${assessment.likelihoodRationale ? `
            <div class="rationale">
                <strong>Rationale:</strong><br>
                ${assessment.likelihoodRationale}
            </div>
        ` : ''}
        ${assessment.lvoSuspicion?.lvoRationale ? `
            <div class="rationale">
                <strong>LVO Assessment:</strong><br>
                ${assessment.lvoSuspicion.lvoRationale}
            </div>
        ` : ''}
    `;
    
    resultsDiv.innerHTML = html;
}

// Step 4: Load Destination Recommendation
function loadDestinationRecommendation() {
    const routingInfo = document.getElementById('routingInfo');
    const routingCriteria = document.getElementById('routingCriteria');
    const resultsDiv = document.getElementById('destinationResults');
    
    routingInfo.innerHTML = '<p>Calculating optimal route...</p>';
    resultsDiv.innerHTML = '';
    
    try {
        // Use local stroke centers and client-side recommendation logic
        const recommendation = recommendDestination({
            assessment: appState.assessmentResult,
            currentLocation: appState.currentLocation,
            strokeCenters: STROKE_CENTERS
        });
        
        appState.destinationRecommendation = recommendation;
        
        // Display routing information
        displayRoutingInfo(recommendation);
        displayRoutingCriteria(recommendation);
        displayDestinationRecommendation(recommendation);
        setupNavigationButtons(recommendation.center);
        
        document.getElementById('btnConfirmDestination').disabled = false;
        
    } catch (error) {
        routingInfo.innerHTML = `<div class="status-message error">Error: ${error.message}</div>`;
    }
}

// Display routing information prominently
function displayRoutingInfo(recommendation) {
    const routingDiv = document.getElementById('routingInfo');
    const center = recommendation.center;
    
    const html = `
        <div class="routing-card">
            <div class="routing-header">
                <h3>📍 ${recommendation.recommendedDestination}</h3>
                <span class="capability-badge ${center.capabilityLevel.toLowerCase()}">${center.capabilityLevel} Stroke Center</span>
            </div>
            <div class="routing-metrics">
                <div class="metric-item">
                    <div class="metric-icon">📏</div>
                    <div class="metric-content">
                        <div class="metric-label">Distance</div>
                        <div class="metric-value">${center.distance.toFixed(1)} km</div>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-icon">⏱️</div>
                    <div class="metric-content">
                        <div class="metric-label">Travel Time</div>
                        <div class="metric-value">~${center.travelTime} min</div>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-icon">📞</div>
                    <div class="metric-content">
                        <div class="metric-label">Phone</div>
                        <div class="metric-value">${center.phone}</div>
                    </div>
                </div>
            </div>
            <div class="routing-address">
                <strong>Address:</strong><br>
                ${center.address}
            </div>
        </div>
    `;
    
    routingDiv.innerHTML = html;
}

// Display routing criteria breakdown
function displayRoutingCriteria(recommendation) {
    const criteriaDiv = document.getElementById('routingCriteria');
    const center = recommendation.center;
    
    const availabilityText = center.available ? 
        '<span style="color: var(--success-color);">✓ Available</span>' : 
        '<span style="color: var(--danger-color);">✗ Unavailable</span>';
    
    const html = `
        <div class="criteria-card">
            <h4>Routing Criteria</h4>
            <div class="criteria-list">
                <div class="criterion-item">
                    <span class="criterion-label">📍 Proximity:</span>
                    <span class="criterion-value">${center.distance.toFixed(1)} km (nearest suitable center)</span>
                </div>
                <div class="criterion-item">
                    <span class="criterion-label">🏥 Level of Care:</span>
                    <span class="criterion-value">${center.capabilityLevel} Stroke Center (matches patient needs)</span>
                </div>
                <div class="criterion-item">
                    <span class="criterion-label">✓ Availability:</span>
                    <span class="criterion-value">${availabilityText}</span>
                </div>
                ${center.thrombectomyCapable ? `
                <div class="criterion-item">
                    <span class="criterion-label">⚕️ Capabilities:</span>
                    <span class="criterion-value">Thrombectomy capable${center.neurosurgeryAvailable ? ', Neurosurgery available' : ''}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
    
    criteriaDiv.innerHTML = html;
}

// Setup navigation buttons
function setupNavigationButtons(center) {
    const openNavBtn = document.getElementById('btnOpenNavigation');
    const callBtn = document.getElementById('btnCallHospital');
    
    // Open in navigation apps
    openNavBtn.onclick = () => {
        // Create URLs for different map services
        const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${center.latitude},${center.longitude}`;
        const appleMapsUrl = `http://maps.apple.com/?daddr=${center.latitude},${center.longitude}`;
        
        // Detect device and open appropriate maps
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        const mapsUrl = isIOS ? appleMapsUrl : googleMapsUrl;
        
        window.open(mapsUrl, '_blank');
    };
    
    // Call hospital
    callBtn.onclick = () => {
        window.location.href = `tel:${center.phone}`;
    };
}

// Display destination recommendation (detailed view)
function displayDestinationRecommendation(recommendation) {
    const resultsDiv = document.getElementById('destinationResults');
    const center = recommendation.center;
    
    let html = `
        <div class="rationale" style="margin-top: 1rem;">
            <strong>Recommendation Rationale:</strong><br>
            ${recommendation.rationale}
        </div>
    `;
    
    if (recommendation.alternativeCenters && recommendation.alternativeCenters.length > 0) {
        html += '<h4 style="margin-top: 1.5rem; color: var(--text-secondary);">Alternative Stroke Centers</h4>';
        recommendation.alternativeCenters.forEach(alt => {
            html += `
                <div class="destination-card">
                    <h4>${alt.name}</h4>
                    <div class="destination-info">
                        <div class="info-item">
                            <span class="info-label">Capability:</span>
                            <span class="info-value">${alt.capabilityLevel}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Distance:</span>
                            <span class="info-value">${alt.distance.toFixed(1)} km</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Travel Time:</span>
                            <span class="info-value">~${alt.travelTime} min</span>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    resultsDiv.innerHTML = html;
}

// Confirm destination and send notification
function confirmDestination() {
    const statusDiv = document.getElementById('destinationStatus');
    
    try {
        statusDiv.textContent = 'Preparing pre-arrival notification...';
        statusDiv.className = 'status-message info';
        
        const center = appState.destinationRecommendation.center;
        const travelTime = center.travelTime;
        
        // Create notification locally (in real app, this would be sent to hospital)
        const notificationResult = {
            success: true,
            notificationId: `NOTIF-${Date.now()}`,
            sentTo: center.name,
            sentAt: new Date().toISOString(),
            data: {
                caseId: appState.caseId,
                timestamp: new Date().toISOString(),
                destination: center.name,
                eta: `${travelTime} minutes`,
                assessment: {
                    fastResults: {
                        facialDroop: appState.assessmentResult.facialDroop || false,
                        armWeakness: appState.assessmentResult.armWeakness || false,
                        speechDifficulty: appState.assessmentResult.speechDifficulty || false
                    },
                    lastKnownWell: appState.assessmentResult.lastKnownWell,
                    strokeLikelihood: appState.assessmentResult.strokeLikelihood,
                    strokeSuspected: appState.assessmentResult.strokeSuspected,
                    lvoSuspicion: appState.assessmentResult.lvoSuspicion
                },
                patientInfo: {
                    approximateAge: appState.assessment.approximateAge,
                    sex: appState.assessment.sex
                }
            }
        };
        
        appState.notificationResult = notificationResult;
        
        displayNotificationResult(notificationResult);
        
        statusDiv.textContent = 'Notification prepared (ready for transmission)';
        statusDiv.className = 'status-message success';
        
        setTimeout(() => {
            showStep('notification');
            updateProgress(5);
        }, 1000);
        
    } catch (error) {
        statusDiv.textContent = `Error: ${error.message}`;
        statusDiv.className = 'status-message error';
    }
}

// Display notification result
function displayNotificationResult(result) {
    const resultsDiv = document.getElementById('notificationResults');
    
    resultsDiv.innerHTML = `
        <h3>Pre-Arrival Notification</h3>
        <div class="result-item">
            <div class="result-label">Status</div>
            <div class="result-value">✓ Ready for Transmission</div>
        </div>
        <div class="result-item">
            <div class="result-label">Notification ID</div>
            <div class="result-value">${result.notificationId}</div>
        </div>
        <div class="result-item">
            <div class="result-label">Destination</div>
            <div class="result-value">${result.sentTo}</div>
        </div>
        <div class="result-item">
            <div class="result-label">Prepared At</div>
            <div class="result-value">${new Date(result.sentAt).toLocaleString()}</div>
        </div>
        <div class="rationale" style="margin-top: 1rem;">
            <strong>Note:</strong> In a production system, this notification would be automatically transmitted to the receiving hospital's system.
        </div>
    `;
}

// Generate FHIR bundle
function generateFHIRBundle() {
    const resultsDiv = document.getElementById('fhirResults');
    const statusDiv = document.getElementById('fhirStatus');
    
    resultsDiv.innerHTML = '<p>Generating FHIR bundle...</p>';
    
    try {
        // Generate FHIR bundle client-side
        const fhirBundle = createFHIRBundle({
            caseId: appState.caseId,
            patientData: {
                approximateAge: appState.assessment.approximateAge,
                sex: appState.assessment.sex
            },
            assessment: appState.assessmentResult,
            encounter: {
                ...appState.caseData,
                destination: appState.destinationRecommendation.center
            }
        });
        
        appState.fhirBundle = fhirBundle;
        
        displayFHIRBundle(fhirBundle);
        
        statusDiv.textContent = 'FHIR bundle generated successfully';
        statusDiv.className = 'status-message success';
        
    } catch (error) {
        resultsDiv.innerHTML = `<div class="status-message error">Error: ${error.message}</div>`;
        statusDiv.textContent = `Error: ${error.message}`;
        statusDiv.className = 'status-message error';
    }
}

// Display FHIR bundle
function displayFHIRBundle(bundle) {
    const resultsDiv = document.getElementById('fhirResults');
    
    resultsDiv.innerHTML = `
        <h3>FHIR Bundle Generated</h3>
        <p>This bundle is ready for transmission to the receiving hospital EHR.</p>
        <div class="result-item">
            <div class="result-label">Bundle ID</div>
            <div class="result-value">${bundle.id}</div>
        </div>
        <div class="result-item">
            <div class="result-label">Resources</div>
            <div class="result-value">${bundle.entry.length} resources</div>
        </div>
        <details style="margin-top: 1rem;">
            <summary style="cursor: pointer; font-weight: 600; padding: 0.5rem; background: var(--bg-color); border-radius: 4px;">
                View FHIR Bundle (JSON)
            </summary>
            <div class="fhir-display">
                <pre>${JSON.stringify(bundle, null, 2)}</pre>
            </div>
        </details>
        <div class="rationale" style="margin-top: 1rem;">
            <strong>Note:</strong> In a production system, this FHIR bundle would be automatically transmitted to the hospital's EHR system via FHIR API.
        </div>
    `;
}

// Complete case
function completeCase() {
    showStep('complete');
    updateProgress(6);
}

// Reset application for new case
function resetApp() {
    appState = {
        currentStep: 'initiate',
        caseId: null,
        caseData: null,
        assessment: {},
        assessmentResult: null,
        destinationRecommendation: null,
        notificationResult: null,
        fhirBundle: null
    };
    
    // Reset form
    document.getElementById('emsUnitId').value = '';
    document.querySelectorAll('.btn-option').forEach(btn => {
        btn.classList.remove('selected', 'yes', 'no');
    });
    document.getElementById('lastKnownWell').value = '';
    document.getElementById('approximateAge').value = '';
    document.getElementById('sex').value = '';
    
    initializeApp();
}

// Show specific step
function showStep(stepName) {
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    
    const stepMap = {
        'initiate': 'stepInitiate',
        'assessment': 'stepAssessment',
        'results': 'stepResults',
        'destination': 'stepDestination',
        'notification': 'stepNotification',
        'fhir': 'stepFHIR',
        'complete': 'stepComplete'
    };
    
    const stepId = stepMap[stepName];
    if (stepId) {
        document.getElementById(stepId).classList.add('active');
        appState.currentStep = stepName;
    }
}

// Update progress bar
function updateProgress(step) {
    const totalSteps = 6;
    const percentage = (step / totalSteps) * 100;
    document.getElementById('progressBar').style.width = `${percentage}%`;
}
