const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { assessStroke, determineLVOSuspicion } = require('./logic/strokeAssessment');
const { recommendDestination } = require('./logic/destinationRecommendation');
const { createFHIRBundle } = require('./fhir/fhirGenerator');
const { sendPreArrivalNotification } = require('./services/notificationService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../client')));
app.use('/data', express.static(path.join(__dirname, '../data')));

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'StrokeKinesis CDSS' });
});

// Initialize case
app.post('/api/case/initiate', (req, res) => {
  const { emsUnitId, gpsLocation } = req.body;
  
  const caseData = {
    caseId: `CASE-${Date.now()}`,
    initiatedAt: new Date().toISOString(),
    emsUnitId: emsUnitId || 'UNKNOWN',
    gpsLocation: gpsLocation || null,
    status: 'initiated'
  };
  
  res.json(caseData);
});

// Submit FAST assessment
app.post('/api/assessment/fast', (req, res) => {
  const { caseId, assessment } = req.body;
  
  if (!assessment) {
    return res.status(400).json({ error: 'Assessment data required' });
  }
  
  // Perform rule-based stroke assessment
  const strokeAssessment = assessStroke(assessment);
  const lvoSuspicion = determineLVOSuspicion(assessment, strokeAssessment);
  
  const result = {
    caseId,
    assessment: {
      ...assessment,
      ...strokeAssessment,
      lvoSuspicion
    },
    timestamp: new Date().toISOString()
  };
  
  res.json(result);
});

// Get destination recommendation
app.post('/api/destination/recommend', (req, res) => {
  const { caseId, assessment, currentLocation, strokeCenters } = req.body;
  
  if (!assessment || !currentLocation) {
    return res.status(400).json({ error: 'Assessment and current location required' });
  }
  
  const recommendation = recommendDestination({
    assessment,
    currentLocation,
    strokeCenters: strokeCenters || require('../data/strokeCenters.json')
  });
  
  res.json({
    caseId,
    recommendation,
    timestamp: new Date().toISOString()
  });
});

// Send pre-arrival notification
app.post('/api/notification/pre-arrival', async (req, res) => {
  const { caseId, assessment, destination, eta } = req.body;
  
  try {
    const notificationResult = await sendPreArrivalNotification({
      caseId,
      assessment,
      destination,
      eta
    });
    
    res.json({
      success: true,
      caseId,
      notificationResult,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Generate FHIR bundle for EHR integration
app.post('/api/fhir/generate', (req, res) => {
  const { caseId, patientData, assessment, encounter } = req.body;
  
  try {
    const fhirBundle = createFHIRBundle({
      caseId,
      patientData,
      assessment,
      encounter
    });
    
    res.json({
      success: true,
      fhirBundle,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Serve main application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.listen(PORT, () => {
  console.log(`StrokeKinesis CDSS server running on port ${PORT}`);
  console.log(`Access the application at http://localhost:${PORT}`);
});

