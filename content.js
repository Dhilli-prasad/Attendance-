/**
 * Attendance Tracker - Content Script (Manifest V3)
 * This script runs on every website and extracts attendance data
 * Edit the ATTENDANCE_SELECTOR to match your college portal's element
 */

// ============================================================================
// CONFIGURATION - Edit this to match your college portal
// ============================================================================
const ATTENDANCE_SELECTOR = ".attendance-value"; // Change to your portal's selector
const ATTENDANCE_CONTAINER_SELECTOR = ".attendance-container"; // Optional: parent container

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Extract attendance percentage from the page
 * Returns: { percentage: number, classesAttended: number, totalClasses: number, found: boolean }
 */
function extractAttendanceData() {
  try {
    const attendanceElement = document.querySelector(ATTENDANCE_SELECTOR);
    
    if (!attendanceElement) {
      console.warn(`[Attendance Tracker] Element not found with selector: ${ATTENDANCE_SELECTOR}`);
      return { percentage: 0, classesAttended: 0, totalClasses: 0, found: false, error: "Element not found" };
    }

    // Get the text content and extract percentage
    let text = attendanceElement.textContent.trim();
    
    // Remove common formatting
    text = text.replace(/[%\s]/g, "");
    
    // Try to extract percentage value
    const percentMatch = text.match(/(\d+(?:\.\d{1,2})?)/);
    if (!percentMatch) {
      return { percentage: 0, classesAttended: 0, totalClasses: 0, found: false, error: "Could not parse percentage" };
    }

    const percentage = parseFloat(percentMatch[1]);
    
    // Try to find classes attended and total classes
    // Format can be like "23/30" (attended/total)
    const fractionMatch = attendanceElement.textContent.match(/(\d+)\s*\/\s*(\d+)/);
    let classesAttended = 0;
    let totalClasses = 0;
    
    if (fractionMatch) {
      classesAttended = parseInt(fractionMatch[1]);
      totalClasses = parseInt(fractionMatch[2]);
    } else {
      // Estimate from percentage if fraction not found
      // This is a fallback mechanism
      totalClasses = 30; // Default assumption
      classesAttended = Math.round((percentage / 100) * totalClasses);
    }

    console.log(`[Attendance Tracker] Extracted: ${percentage}% (${classesAttended}/${totalClasses})`);

    return {
      percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
      classesAttended,
      totalClasses,
      found: true,
      error: null
    };
  } catch (error) {
    console.error("[Attendance Tracker] Error extracting attendance:", error);
    return { percentage: 0, classesAttended: 0, totalClasses: 0, found: false, error: error.message };
  }
}

/**
 * Calculate bunking capacity and attendance requirements
 * Returns: { canSkip: number, mustAttend: number, status: string }
 */
function calculateBunkingLogic(classesAttended, totalClasses, currentPercentage) {
  const TARGET_PERCENTAGE = 75;

  if (currentPercentage >= TARGET_PERCENTAGE) {
    // Safe to bunk: Calculate maximum classes that can be skipped
    // Formula: (classesAttended / (classesAttended + classesCanSkip)) * 100 >= 75
    // Simplify: classesAttended >= 0.75 * (classesAttended + classesCanSkip)
    // classesAttended >= 0.75 * classesAttended + 0.75 * classesCanSkip
    // 0.25 * classesAttended >= 0.75 * classesCanSkip
    // classesCanSkip <= (classesAttended / 3)
    
    const classesCanSkip = Math.floor(classesAttended / 3);
    
    return {
      canSkip: classesCanSkip,
      mustAttend: 0,
      status: "safe", // Green
      message: `Safe to Bunk: You can skip ${classesCanSkip} classes`
    };
  } else {
    // Critical: Calculate classes that must be attended
    // Formula: (classesAttended + classesToAttend) / (totalClasses + classesToAttend) >= 0.75
    // Let x = classesToAttend
    // (classesAttended + x) / (totalClasses + x) >= 0.75
    // classesAttended + x >= 0.75 * (totalClasses + x)
    // classesAttended + x >= 0.75 * totalClasses + 0.75 * x
    // x - 0.75 * x >= 0.75 * totalClasses - classesAttended
    // 0.25 * x >= 0.75 * totalClasses - classesAttended
    // x >= (0.75 * totalClasses - classesAttended) / 0.25
    // x >= (3 * totalClasses - 4 * classesAttended)

    const classesToAttend = Math.ceil((3 * totalClasses - 4 * classesAttended) / 1);
    
    return {
      canSkip: 0,
      mustAttend: Math.max(classesToAttend, 0),
      status: "critical", // Red
      message: `Critical: You must attend ${Math.max(classesToAttend, 0)} classes`
    };
  }
}

// ============================================================================
// MESSAGE PASSING
// ============================================================================

/**
 * Listen for messages from popup.js
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getAttendanceData") {
    const attendanceData = extractAttendanceData();
    
    if (attendanceData.found) {
      const bunkingLogic = calculateBunkingLogic(
        attendanceData.classesAttended,
        attendanceData.totalClasses,
        attendanceData.percentage
      );
      
      sendResponse({
        success: true,
        data: {
          ...attendanceData,
          ...bunkingLogic
        }
      });
    } else {
      sendResponse({
        success: false,
        error: attendanceData.error,
        message: `Could not find attendance data. Make sure you're on the correct portal page.`
      });
    }
  }
});

/**
 * Optional: Log when script is loaded
 */
console.log("[Attendance Tracker] Content script loaded. Waiting for popup requests...");
