# 🎥 QUICK START - WEBCAM EMOTION DETECTION

## TL;DR - Get Running in 5 Minutes

### **Step 1: Open 2 Terminals**

**Terminal 1 - Backend:**
```bash
cd c:\Users\sanjay\OneDrive\Desktop\New\ folder\autism_student\backend
python -m uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd c:\Users\sanjay\OneDrive\Desktop\New\ folder\autism_student\auramind-connect
npm run dev
```

### **Step 2: Open Browser**

Go to: **http://localhost:8080**

### **Step 3: Enable Webcam**

1. Click menu → **Emotion Detection**
2. Click button: **▶️ Start Detection**
3. **Allow camera** when permission popup appears
4. 🎥 **See your webcam preview!**
5. Watch emotions update in real-time

Done! ✨

---

## What Changed?

The file `auramind-connect/src/components/EmotionCamera.tsx` was completely rebuilt with:

- ✅ **Real webcam access** using `navigator.mediaDevices.getUserMedia()`
- ✅ **Live video streaming** to the UI
- ✅ **Continuous frame capture** sent to backend
- ✅ **Emotion detection** with confidence scores
- ✅ **Error handling** for permission denied
- ✅ **Auto cleanup** when component unmounts

---

## Key Features

| Feature | Status |
|---------|--------|
| Webcam access | ✅ Real-time |
| Video display | ✅ Live feed |
| Emotion detection | ✅ 2 FPS |
| Error messages | ✅ User-friendly |
| Memory cleanup | ✅ On unmount |
| Works offline | ✅ Placeholder mode |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No camera permission popup | Check Chrome Settings → Privacy → Site Settings → Camera |
| Black video | Another app using camera, restart browser |
| No emotion updates | Check if backend is running on port 8000 |
| CPU usage high | Stop detection when not using |
| Webcam stuck | Reload the page |

---

## Code Structure

```
EmotionCamera.tsx
├── useEffect #1: Initialize webcam on mount
│   └── getUserMedia() → attach to videoRef
│
├── useEffect #2: Capture frames (500ms loop)
│   ├── Draw video to canvas
│   ├── Convert to base64 JPEG
│   └── Send to /api/emotion/detect
│
└── Cleanup: Stop camera tracks on unmount
```

---

## API Flow

```
Browser                          Backend
   │                               │
   ├─ Request permission           │
   │◄────────────────────────────┤
   │ Allow camera                  │
   ├─────────────────────────────►│
   │                         Attach stream
   │
   ├─ Every 500ms:                │
   │  Capture frame                │
   │  Convert to base64            │
   │  POST /emotion/detect         │
   ├─────────────────────────────►│
   │                              Analyze emotion
   │◄─────────────────────────────┤
   │  {"emotion": "happy", ...}    │
   │
   ├─ Update UI display            │
   │  Show: "Happy 92%"             │
```

---

## Console Logs to Watch For

```javascript
// ✅ SUCCESS
"✅ Webcam initialized successfully"
"✅ Video metadata loaded"
"🎭 Detected: Happy (92.0%)"

// ⚠️ ERROR
"❌ Camera error: NotAllowedError"
"Backend API not available, showing placeholder emotion"

// 🛑 CLEANUP
"✅ Webcam stopped"
```

---

## Files to Know

| File | Purpose |
|------|---------|
| `auramind-connect/src/components/EmotionCamera.tsx` | Main camera component |
| `backend/app/routers/emotion.py` | API endpoint |
| `backend/app/ai_modules.py` | DeepFace integration |

---

## Full Setup Guide

For complete details, see: **WEBCAM_FIX_GUIDE.md**

---

**Questions?** Check the browser console (F12 → Console tab) for detailed error messages.

**Last Updated:** March 4, 2026 ✨
