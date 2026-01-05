# How to Use StrokeKinesis

## Quick Start

**It's simple - just open the HTML file in your browser!**

1. Navigate to the `client` folder
2. Double-click `index.html`
3. The application opens in your browser - that's it!

## No Installation Required

- ✅ No server needed
- ✅ No npm install required
- ✅ No command line needed
- ✅ Works offline (except GPS)

## Using the Application

### Step 1: Case Initiation
- Enter your EMS Unit ID (optional)
- Click "Initiate Suspected Stroke Case"
- System captures GPS location automatically

### Step 2: FAST Assessment
- Complete the checklist:
  - Facial Droop: Yes/No
  - Arm Weakness: Yes/No
  - Speech Difficulty: Yes/No
  - Last Known Well: Enter date/time
- Add optional information if available
- Enter patient demographics
- Click "Submit Assessment"

### Step 3: Review Results
- View stroke likelihood classification
- Review LVO suspicion assessment
- See explainable rationale
- Click "Continue to Destination Selection"

### Step 4: Destination Recommendation
- System calculates optimal stroke center
- Based on:
  - Clinical needs (capability level)
  - GPS distance
  - Travel time
- Review recommendation and alternatives
- Click "Confirm Destination"

### Step 5: Pre-Arrival Notification
- Notification data prepared
- Ready for transmission to hospital
- Click "Continue to EHR Integration"

### Step 6: FHIR Bundle
- FHIR-compliant bundle generated
- Ready for EHR transmission
- Click "Complete Case"

### Step 7: Case Complete
- All data prepared
- Ready for hospital handover
- Click "Start New Case" for next patient

## Customizing Stroke Centers

To add or modify stroke centers in your region:

1. Open `client/app.js` in a text editor
2. Find the `STROKE_CENTERS` array (near the top)
3. Edit the center data:
   - Change coordinates (latitude/longitude)
   - Update names and addresses
   - Set capability levels (Primary or Comprehensive)
4. Save the file
5. Refresh your browser

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge
- Firefox
- Safari
- Opera

## GPS Location

The app will request GPS permission when you start a case. If denied or unavailable:
- Uses a default location for demonstration
- You can still use all features
- Distance calculations will be based on the default location

## Offline Use

The application works completely offline except for:
- Initial GPS location (if you want real location)
- After that, everything works without internet

## Tips

- **Mobile/Tablet**: Works great on tablets and phones - designed for paramedics in the field
- **Large Buttons**: Easy to use with gloves
- **High Contrast**: Visible in various lighting conditions
- **Simple Workflow**: Step-by-step guidance

---

**That's it! Just open `client/index.html` and start using it.**

