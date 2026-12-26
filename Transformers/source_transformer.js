// 1. INITIALIZE VALIDATION STATUS

channelMap.put("isValid", false);
channelMap.put("ValidationStatus", "INVALID");

// ======================================
// 2. VALIDATE HL7 SEGMENTS
// ======================================

var hasMSH = msg["MSH"].length() > 0;
var hasPID = msg["PID"].length() > 0;

if (!hasMSH) {
  throw "HL7 ERROR: Missing MSH Segment";
}

if (!hasPID) {
  throw "HL7 ERROR: Missing PID Segment";
}

// ======================================
// 3. EXTRACT HL7 FIELDS
// ======================================

var patientId = msg["PID"]["PID.3"]["PID.3.1"].toString().trim();

var lastName = msg["PID"]["PID.5"]["PID.5.1"].toString().trim();

var firstName = msg["PID"]["PID.5"]["PID.5.2"].toString().trim();

var dob = msg["PID"]["PID.7"]["PID.7.1"].toString().trim();

var sex = msg["PID"]["PID.8"]["PID.8.1"].toString().trim();

// ======================================
// 4. DEFINE VALIDATION CONDITIONS
// ======================================

var hasPatientId = patientId != "";

var hasPatientName = lastName != "" && firstName != "";

var hasDOB = dob != "";

var validDOBFormat = /^\d{8}$/.test(dob);

var hasSex = sex != "";

// ======================================
// 5. CHECK VALIDATION CONDITIONS
// ======================================

if (!hasPatientId) {
  throw "HL7 ERROR: Missing Patient ID (PID.3)";
}

if (!hasPatientName) {
  throw "HL7 ERROR: Missing Patient Name (PID.5)";
}

if (!hasDOB) {
  throw "HL7 ERROR: Missing DOB (PID.7)";
}

if (!validDOBFormat) {
  throw "HL7 ERROR: Invalid DOB Format (PID.7)";
}

// Validate actual calendar date
var dateFormat = new java.text.SimpleDateFormat("yyyyMMdd");

dateFormat.setLenient(false);

var validDOBDate = true;

try {
  dateFormat.parse(dob);
} catch (e) {
  validDOBDate = false;
}

if (!validDOBDate) {
  throw "HL7 ERROR: Invalid DOB Date (PID.7)";
}

if (!hasSex) {
  throw "HL7 ERROR: Missing Sex (PID.8)";
}

// ======================================
// 6. STORE VALUES IN CHANNEL MAP
// ======================================

var patientName = lastName + " " + firstName;

channelMap.put("patientId", patientId);
channelMap.put("patientName", patientName);
channelMap.put("dob", dob);
channelMap.put("sex", sex);

// ======================================
// 7. SET VALIDATION SUCCESS
// ======================================

channelMap.put("isValid", true);
channelMap.put("ValidationStatus", "VALID");

logger.info("HL7 validation successful");
