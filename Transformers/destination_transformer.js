// 1. READ CHANNEL MAP

var patientId = channelMap.get("patientId");
var patientName = channelMap.get("patientName");
var dob = channelMap.get("dob");
var sex = channelMap.get("sex");
var isValid = String(channelMap.get("isValid"));

// ======================================
// 2. DEFINE VALIDATION CONDITIONS
// ======================================

var hasPatientId = patientId != null && String(patientId).trim() != "";

var hasPatientName = patientName != null && String(patientName).trim() != "";

var hasDOB = dob != null && String(dob).trim() != "";

var hasSex = sex != null && String(sex).trim() != "";

var validMessage = isValid === "true";

// ======================================
// 3. CHECK VALIDATION CONDITIONS
// ======================================

if (!validMessage) {
  throw "DESTINATION ERROR: HL7 validation failed";
}

if (!hasPatientId) {
  throw "DESTINATION ERROR: Missing Patient ID";
}

if (!hasPatientName) {
  throw "DESTINATION ERROR: Missing Patient Name";
}

if (!hasDOB) {
  throw "DESTINATION ERROR: Missing DOB";
}

if (!hasSex) {
  throw "DESTINATION ERROR: Missing Sex";
}

// ======================================
// 4. SUCCESS LOG
// ======================================

logger.info("Destination validation successful");
