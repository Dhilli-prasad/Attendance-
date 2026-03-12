/**
 * Attendance Tracker - Background Service Worker (Manifest V3)
 * Handles background tasks and storage management
 */

/**
 * Listen for extension installation
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Attendance Tracker] Extension installed successfully!');
  
  // Initialize storage if needed
  chrome.storage.local.get(['isProMode'], (result) => {
    if (result.isProMode === undefined) {
      chrome.storage.local.set({ isProMode: false });
    }
  });
});

/**
 * Optional: Handle any communication between content scripts and popup
 * This can be extended for future features
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // You can add background-specific logic here if needed
  // For example: analytics tracking, notifications, etc.
});

/**
 * Clean up old storage if needed (housekeeping)
 */
chrome.alarms.create('cleanupStorage', { periodInMinutes: 1440 }); // Daily

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'cleanupStorage') {
    // Cleanup logic can go here
    console.log('[Attendance Tracker] Performing cleanup...');
  }
});
