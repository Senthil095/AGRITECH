# AGRITECH AI - Quick Start Guide

## The Problem You're Having:

❌ Opening `index.html` directly with `start index.html` causes:
- Browser treats it as `file://` protocol
- CORS blocks API calls to backend
- CSS may be cached
- Form fields become unclickable

## ✅ THE SOLUTION:

### **Option 1: Use the Automatic Startup Script (EASIEST)**

Just double-click this file:
```
d:\AGRI\AGRITECH\START_AGRITECH.bat
```

It will:
1. ✅ Start backend server
2. ✅ Start frontend server  
3. ✅ Open your browser to http://localhost:3000
4. ✅ Everything works!

**Then:**
- Navigate to any page from the menu
- All form fields will be clickable
- API calls will work
- No CORS issues

---

### **Option 2: Manual Start (If you prefer)**

**Terminal 1 - Backend:**
```powershell
cd d:\AGRI\AGRITECH
.\venv\Scripts\Activate
cd backend
python main.py
```

**Terminal 2 - Frontend:**
```powershell
cd d:\AGRI\AGRITECH  
.\venv\Scripts\Activate
python serve_frontend.py
```

**Browser:**
```
http://localhost:3000/index.html
```

---

## Why This Works:

✅ **Proper HTTP Server** - No file:// protocol  
✅ **No CORS Issues** - Server allows API calls  
✅ **Fresh CSS** - No caching problems  
✅ **All Clicks Work** - No browser restrictions

---

## Quick Test After Starting:

1. Open: http://localhost:3000/pest-risk.html
2. Click **Crop** dropdown ← Should work!
3. Select **Rice**
4. Click **Growth Stage** ← Should work!
5. Select **Tillering**  
6. Enter **Chennai** in location
7. Click **Predict Pest Risk**
8. See results! 🎉

---

## Current Issue:

You're using `start index.html` which opens the file directly.  
**This will never work properly** due to browser security.

**Use the batch file instead!**
