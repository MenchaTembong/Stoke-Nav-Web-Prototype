# Quick Start Guide - StrokeKinesis

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

## Using the Application

### Workflow Steps

1. **Case Initiation**
   - Enter EMS Unit ID (or leave blank for demo)
   - Click "Initiate Suspected Stroke Case"
   - System captures GPS location, date/time, and EMS unit

2. **FAST Assessment**
   - Complete the structured checklist:
     - Facial Droop (Yes/No)
     - Arm Weakness (Yes/No)
     - Speech Difficulty (Yes/No)
     - Last Known Well (date/time)
   - Optional: Add additional clinical information
   - Enter patient demographics (age, sex)
   - Click "Submit Assessment"

3. **Assessment Results**
   - Review stroke likelihood classification
   - Review LVO suspicion assessment
   - View explainable rationale
   - Click "Continue to Destination Selection"

4. **Destination Recommendation**
   - System calculates optimal stroke center based on:
     - Clinical needs (capability level required)
     - GPS distance and travel time
     - Stroke center availability
   - Review recommendation and rationale
   - Click "Confirm Destination"

5. **Pre-Arrival Notification**
   - System sends assessment data to receiving hospital
   - Review notification confirmation
   - Click "Continue to EHR Integration"

6. **EHR Integration (FHIR)**
   - System generates FHIR-compliant bundle
   - Bundle includes:
     - Patient resource
     - Encounter resource
     - FAST Observation resources
   - Click "Complete Case"

7. **Case Complete**
   - All data transmitted to hospital
   - Ready for new case

## Configuration

### Stroke Centers

Edit `data/strokeCenters.json` to configure available stroke centers in your region:

```json
{
  "id": "CSC-001",
  "name": "Hospital Name",
  "capabilityLevel": "Comprehensive",  // or "Primary"
  "latitude": 40.7128,
  "longitude": -74.0060,
  "address": "Hospital Address",
  "phone": "555-0100",
  "available": true,
  "thrombectomyCapable": true,
  "neurosurgeryAvailable": true
}
```

### API Endpoints

- `POST /api/case/initiate` - Initialize new case
- `POST /api/assessment/fast` - Submit FAST assessment
- `POST /api/destination/recommend` - Get destination recommendation
- `POST /api/notification/pre-arrival` - Send pre-arrival notification
- `POST /api/fhir/generate` - Generate FHIR bundle

## Clinical Decision Rules

### Stroke Likelihood
- **Low**: 0 FAST components positive
- **Moderate**: 1 FAST component positive
- **High**: 2+ FAST components positive

### LVO Suspicion
- Multiple FAST components + severe deficit
- All three FAST components positive
- High stroke likelihood + severe deficit
- Speech difficulty + arm weakness pattern

### Destination Capability
- **Primary Stroke Center**: Sufficient for most strokes
- **Comprehensive Stroke Center**: Required for LVO suspicion, high likelihood within treatment window

## Notes

- System is **rule-based** (no machine learning)
- Designed for mobile/tablet use by paramedics
- FHIR integration ready for EHR systems
- Works offline (data queued for transmission when connectivity restored)

## Support

For clinical questions or system issues, refer to the PRD document (prompt.txt) for detailed requirements and specifications.

