# STOKE NAV ❤️
## Prehospital Stroke Clinical Decision Support System
### Developed by MENCHA TEMBONG ❤️

A **standalone web application** for paramedics to assess suspected stroke cases, determine stroke likelihood, and recommend appropriate stroke center destinations. Runs entirely in your browser - **no server required!**

### Features

- **Structured FAST Assessment**: Guides paramedics through standardized stroke assessment
- **Rule-Based Classification**: Determines stroke likelihood (Low/Moderate/High) and LVO suspicion
- **GPS-Enabled Routing**: Recommends optimal stroke center based on clinical needs and geography
- **Pre-Arrival Notification**: Prepares assessment data for hospital transmission
- **FHIR Integration**: Generates FHIR-compliant bundles for EHR integration

### How to Use

**Simply open `client/index.html` in your web browser!**

1. Open the file:
   - Double-click `client/index.html`, or
   - Right-click → Open with → Your web browser
   - Or drag the file into your browser window

2. The application runs entirely in your browser - no installation or server needed!

### Clinical Workflow

1. **Case Initiation**: Auto-captures date/time, EMS unit, GPS location
2. **FAST Assessment**: Structured checklist (Facial droop, Arm weakness, Speech difficulty, Time)
3. **Stroke Classification**: Rule-based likelihood and severity determination
4. **Destination Recommendation**: Clinical needs + GPS + stroke center capability
5. **Pre-Arrival Notification**: Prepares data for hospital transmission
6. **EHR Integration**: FHIR-compliant bundle generation

### Configuration

#### Stroke Centers

Edit `client/app.js` and modify the `STROKE_CENTERS` array to configure available stroke centers in your region:

```javascript
const STROKE_CENTERS = [
  {
    "id": "CSC-001",
    "name": "Your Hospital Name",
    "capabilityLevel": "Comprehensive",  // or "Primary"
    "latitude": 40.7128,
    "longitude": -74.0060,
    "address": "Hospital Address",
    "phone": "555-0100",
    "available": true
  }
];
```

### Clinical Decision Rules

- **Stroke Likelihood**
  - **Low**: 0 FAST components positive
  - **Moderate**: 1 FAST component positive
  - **High**: 2+ FAST components positive

- **LVO Suspicion**
  - Multiple FAST components + severe deficit
  - All three FAST components positive
  - High stroke likelihood + severe deficit
  - Speech difficulty + arm weakness pattern

- **Destination Capability**
  - **Primary Stroke Center**: Sufficient for most strokes
  - **Comprehensive Stroke Center**: Required for LVO suspicion, high likelihood within treatment window

### Important Notes

- ✅ **Standalone**: Runs entirely in your browser - no server needed
- ✅ **Rule-based**: No machine learning - purely deterministic clinical rules
- ✅ **Mobile-friendly**: Designed for tablet/mobile use by paramedics
- ✅ **FHIR-ready**: Generates FHIR-compliant bundles for EHR integration
- ✅ **Offline-capable**: Works without internet connection (except GPS)

### Browser Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- GPS access (optional - uses default location if unavailable)

### Files

- `client/index.html` - Main application (open this file!)
- `client/app.js` - Application logic and workflow
- `client/strokeLogic.js` - Clinical decision rules and FHIR generation
- `client/styles.css` - Mobile-friendly styling

### Future Enhancements

For production deployment, consider:
- Server-side API for actual hospital notification transmission
- Database for case storage
- User authentication and audit logging
- Integration with hospital EHR systems via FHIR API

---

**Ready to use! Just open `client/index.html` in your browser.**
