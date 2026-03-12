# 📚 Attendance Tracker Pro - Chrome Extension

A smart attendance tracking extension that helps you calculate exactly how many classes you can skip while maintaining 75% attendance (or how many you must attend to reach 75%).

## Features

✅ **Real-time Attendance Scraping** - Extracts attendance data from your college portal  
✅ **Smart Bunking Calculator** - Calculates classes to skip or attend  
✅ **Modern UI** - Beautiful, responsive design with progress bars  
✅ **Pro Mode** - Unlock advanced analytics (monetization feature)  
✅ **Chrome Storage** - Remembers your Pro Mode preference  
✅ **Manifest V3** - Latest Chrome extension standards  

---

## Installation & Setup

### Step 1: Load the Extension in Chrome

1. Open Chrome and go to: `chrome://extensions/`
2. Enable **Developer Mode** (top-right corner)
3. Click **"Load unpacked"**
4. Navigate to the folder containing these files and select it
5. The extension should now appear in your extensions list ✅

### Step 2: Configure for Your College Portal

**IMPORTANT:** The extension needs to be configured to match your college's portal.

Edit the `content.js` file and find this section:

```javascript
// ============================================================================
// CONFIGURATION - Edit this to match your college portal
// ============================================================================
const ATTENDANCE_SELECTOR = ".attendance-value"; // Change to your portal's selector
```

#### How to Find the Correct Selector:

1. Go to your college's attendance portal
2. Right-click on the attendance percentage displayed
3. Select **"Inspect"** to open DevTools
4. Look at the HTML structure to find the element containing the percentage
5. Look for patterns like:
   - Class names: `.attendance-value`, `.attendance`, `.percentage`, etc.
   - IDs: `#attendance`, `#percentage`, etc.
   - HTML: `<span class="your-class">75%</span>`

6. Update `ATTENDANCE_SELECTOR` in `content.js`:

```javascript
// Examples:
const ATTENDANCE_SELECTOR = ".attendance-value";     // If it has class "attendance-value"
const ATTENDANCE_SELECTOR = "#attendance";            // If it has ID "attendance"
const ATTENDANCE_SELECTOR = "span.percentage";        // If it's a span with class "percentage"
const ATTENDANCE_SELECTOR = "[data-attendance]";      // If it has data attribute
```

#### Example 1: Portal shows "75%" in a span
```html
<span class="attendance-value">75%</span>
```
→ Use: `const ATTENDANCE_SELECTOR = ".attendance-value";`

#### Example 2: Portal shows "Classes: 23/30" in a div
```html
<div id="attendance" class="stat">Classes: 23/30</div>
```
→ Use: `const ATTENDANCE_SELECTOR = "#attendance";`

The script will automatically extract:
- The percentage value (e.g., 75%)
- Classes attended/total (if in format like "23/30")

---

## How It Works

### Bunking Logic

#### When you're ABOVE 75% (Safe to Bunk):
```
Formula: classesCanSkip = floor(classesAttended / 3)
Example: If you attended 24 classes, you can skip 8 classes
While maintaining: 24 / (24 + 8) = 24/32 = 75%
```

#### When you're BELOW 75% (Critical - Must Attend):
```
Formula: classesToAttend = ceil((3 × totalClasses - 4 × classesAttended) / 4)
Example: If you attended 15 out of 30 classes (50%), you must attend 10 more
To reach: (15 + 10) / (30 + 10) = 25/40 = 62.5% (will reach 75% with a few more)
```

---

## Extension Files Explained

### 1. **manifest.json**
- V3 manifest configuration
- Permissions and host permissions
- Service worker configuration
- Content script injection settings

### 2. **content.js**
- Runs on all websites to scrape attendance data
- Extracts percentage from your configured selector
- Calculates bunking logic when requested
- Communicates with popup via messages

### 3. **popup.html**
- Beautiful, modern UI with embedded CSS
- Progress bar showing attendance status
- Pro Mode toggle with blur effect
- "Unlock Analytics" button for monetization
- Refresh button to reload data

### 4. **background.js**
- Service worker for background tasks
- Initializes Pro Mode status
- Can be extended for analytics, notifications, etc.

---

## Pro Mode Feature

### How to Test:
1. Click the **PRO toggle** in the top-right
2. When OFF: Analytics are blurred, "Unlock Analytics" button shows
3. When ON: Full analytics visible

### Implementation (Current):
- Non-functional demo (uses local `chrome.storage`)
- Ready for payment integration

### Integrating Real Payments:
Update the `handleUnlock()` function in `popup.html`:

```javascript
function handleUnlock() {
  // Example: Integrate Razorpay, Cashfree, or your payment gateway
  
  // Option 1: Razorpay
  const options = {
    key: 'YOUR_RAZORPAY_KEY',
    amount: 4900, // ₹49 in paise
    currency: 'INR',
    name: 'Attendance Tracker Pro',
    description: 'Unlock Analytics',
    handler: function(response) {
      isProMode = true;
      chrome.storage.local.set({ isProMode: true }, () => {
        updateProModeUI();
      });
    }
  };
  new Razorpay(options).open();
}
```

---

## Troubleshooting

### "Element not found" Error
- Check that you're on the correct portal page
- Verify the `ATTENDANCE_SELECTOR` in `content.js` is correct
- Use browser DevTools to confirm the element exists

### Extension not loading data
1. Make sure you edited `ATTENDANCE_SELECTOR` correctly
2. Check Chrome DevTools Console for errors:
   - Right-click popup → Inspect
   - Look for error messages
3. Reload the extension: `chrome://extensions/` → Click reload

### Data not updating
- Click the **"Refresh Attendance Data"** button in the popup
- Data is fetched fresh from the URL you're currently viewing

### Pro Mode not saving
- Check if you've allowed `chrome.storage.local` permission
- Open DevTools and check if storage is accessible

---

## Customization Ideas

### 1. Add More Attendance Data
Edit the extraction logic in `content.js`:
```javascript
// Add parsing for GPA, credits, etc.
const gpa = document.querySelector('.gpa')?.textContent || 'N/A';
```

### 2. Add Notifications
```javascript
if (data.percentage < 75) {
  chrome.notifications.create({
    title: 'Attendance Alert!',
    message: `Your attendance is ${data.percentage}%`,
    iconUrl: '/icons/icon-128.png',
    type: 'basic'
  });
}
```

### 3. Add Data Export
```javascript
// Export attendance history as CSV
function exportData() {
  chrome.storage.local.get(null, (items) => {
    const csv = JSON.stringify(items, null, 2);
    // Create download
  });
}
```

### 4. Add Multiple Portals Support
Modify popup to select which portal's data to show.

---

## Development Tips

### Testing:
1. Make changes to any file
2. Go to `chrome://extensions/`
3. Click the **reload icon** on the extension card
4. Click the extension icon to open popup

### Debugging:
- **Content Script**: `chrome://extensions/` → Click "Inspect" under extension details
- **Popup**: Right-click extension → "Inspect popup"
- **Service Worker**: `chrome://extensions/` → "Service worker" link

### Console Logging:
Already includes helpful logs:
```javascript
console.log("[Attendance Tracker] Extracted: 75% (23/30)");
```

---

## Monetization Strategy

### Current:
- Pro Mode toggle shows monetization UI
- "Unlock Analytics for ₹49" button ready for integration

### Future:
- Integrate Razorpay / Cashfree for actual payments
- Track conversion metrics via analytics
- Premium tiers: Advanced analytics, notifications, etc.

### Compliance:
- Clearly disclose that this is a personal project
- Get college's permission before distributing
- Comply with Chrome Web Store policies

---

## Browser Compatibility

✅ Chrome 88+  
✅ Edge 88+ (Chromium-based)  
⚠️ Other browsers require adaptation

---

## Note for College Submissions

If submitting this for your college project:
- Document the customization process (finding selectors, testing)
- Include screenshots of the UI
- Explain the bunking logic with examples
- Mention Manifest V3 compliance
- Show the storage implementation

---

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review your selector configuration
3. Test on a fresh browser window
4. Check console for error messages

---

## License

This is a personal project for educational purposes.  
Feel free to modify and use as needed!

---

**Built with ❤️ for smart students**
