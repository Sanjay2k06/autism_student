# 🎥 Webcam Emotion Detection - Visual Architecture

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     BROWSER (localhost:8080)                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              EmotionCamera Component                      │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │  1. REQUEST CAMERA ACCESS                                │  │
│  │     ├─ navigator.mediaDevices.getUserMedia()            │  │
│  │     ├─> Browser shows permission dialog                 │  │
│  │     └─> User grants or denies access                    │  │
│  │                                                            │  │
│  │  2. ATTACH STREAM TO VIDEO                              │  │
│  │     ├─ stream → videoRef.current.srcObject             │  │
│  │     ├─> Video element displays live feed               │  │
│  │     └─> Tag: <video autoPlay playsInline muted />      │  │
│  │                                                            │  │
│  │  3. START DETECTION (User clicks button)                │  │
│  │     ├─ setIsDetecting(true)                             │  │
│  │     └─ Start 500ms interval loop                        │  │
│  │                                                            │  │
│  │  4. CAPTURE FRAMES (Every 500ms)                        │  │
│  │     ├─ canvas.getContext('2d')                          │  │
│  │     ├─ ctx.drawImage(video, 0, 0, w, h)               │  │
│  │     ├─ canvas.toDataURL('image/jpeg', 0.8)            │  │
│  │     └─ Extract base64 from split(',')[1]              │  │
│  │                                                            │  │
│  │  5. SEND TO BACKEND                                      │  │
│  │     ├─ fetch('/api/emotion/detect', {                   │  │
│  │     │   method: 'POST',                                 │  │
│  │     │   body: {frame_data, session_id}                  │  │
│  │     │ })                                                 │  │
│  │     └─> Network request sent                            │  │
│  │                                                            │  │
│  │  6. RECEIVE RESPONSE                                     │  │
│  │     ├─ Backend returns {emotion, confidence}           │  │
│  │     ├─ Copy response data                               │  │
│  │     └─ Map emotions to UI display names                │  │
│  │                                                            │  │
│  │  7. UPDATE UI                                            │  │
│  │     ├─ setCurrentEmotion(mapped_emotion)               │  │
│  │     ├─ setConfidence(response.confidence)              │  │
│  │     └─> Component re-renders with new data             │  │
│  │                                                            │  │
│  │  8. DISPLAY RESULT                                       │  │
│  │     ├─ Show emotion with emoji                          │  │
│  │     ├─ Show confidence percentage                       │  │
│  │     ├─ Animate confidence bar                           │  │
│  │     └─> Repeat from Step 4                              │  │
│  │                                                            │  │
│  │  9. STOP DETECTION (User clicks button)                 │  │
│  │     ├─ clearInterval(captureIntervalRef.current)       │  │
│  │     ├─ setIsDetecting(false)                            │  │
│  │     └─ Reset emotion to neutral                         │  │
│  │                                                            │  │
│  │ 10. COMPONENT UNMOUNT                                    │  │
│  │     ├─ streamRef.getTracks().forEach(track.stop())     │  │
│  │     ├─ clearInterval(captureIntervalRef)               │  │
│  │     └─> Clean up all resources                          │  │
│  │                                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTP
                   (Network Request/Response)
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND (localhost:8000)                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │             POST /api/emotion/detect                      │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │  1. RECEIVE REQUEST                                       │  │
│  │     └─ Extract frame_data (base64) from body            │  │
│  │                                                            │  │
│  │  2. DECODE IMAGE                                         │  │
│  │     ├─ base64_decode(frame_data)                        │  │
│  │     └─ Convert to PIL/OpenCV format                     │  │
│  │                                                            │  │
│  │  3. DETECT FACES                                         │  │
│  │     ├─ Use OpenCV haarcascade                           │  │
│  │     └─> Find face regions in image                      │  │
│  │                                                            │  │
│  │  4. ANALYZE EMOTION (DeepFace)                          │  │
│  │     ├─ DeepFace.analyze(frame, actions=['emotion'])     │  │
│  │     ├─ Returns: {emotion, scores}                       │  │
│  │     └─> angry, fear, sad, neutral, surprise, happy     │  │
│  │                                                            │  │
│  │  5. GET DOMINANT EMOTION                                │  │
│  │     ├─ Find emotion with highest score                  │  │
│  │     ├─ Normalize confidence to 0.0-1.0                  │  │
│  │     └─> e.g., {emotion: "happy", confidence: 0.92}     │  │
│  │                                                            │  │
│  │  6. LOG (Optional)                                       │  │
│  │     └─ Store in database if available                   │  │
│  │                                                            │  │
│  │  7. SEND RESPONSE                                        │  │
│  │     ├─ Return JSON:                                      │  │
│  │     │ {                                                  │  │
│  │     │   "emotion": "happy",                             │  │
│  │     │   "confidence": 0.92,                             │  │
│  │     │   "timestamp": "2026-03-04T10:30:45Z"            │  │
│  │     │ }                                                  │  │
│  │     └─> Status 200 OK                                   │  │
│  │                                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component State Machine

```
┌─────────────────────────────────────┐
│      COMPONENT MOUNTS                │
│  (useEffect empty dependencies)      │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  REQUEST CAMERA PERMISSION           │
│  getUserMedia({video: {...}})        │
└────────────┬────────────────────────┘
             │
      ┌──────┴──────┐
      │             │
      ▼             ▼
  ALLOWED      DENIED
      │             │
      ▼             ▼
┌─────────────┐  ┌────────────────┐
│ cameraReady │  │ error = "..."   │
│    = true   │  │ cameraReady=false
│             │  │                │
│ ▶️ Button   │  │ ⚠️ Error msg   │
│ Enabled     │  │ ❌ Button      │
└──────┬──────┘  │    Disabled    │
       │         └────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│  WAITING FOR USER ACTION             │
│  (Stop or Start detection button)    │
└────────────┬────────────────────────┘
             │
       ┌─────┴─────┐
       │           │
       ▼           ▼
   START       (unmount)
   BUTTON         │
       │          ▼
       │      CLEANUP
       │      └─ Stop tracks
       │      └─ Clear intervals
       │      └─ Memory freed
       │
       ▼
┌─────────────────────────────────────┐
│  DETECTION ACTIVE                    │
│  isDetecting = true                 │
│  Every 500ms: Capture & Send        │
└────────────┬────────────────────────┘
             │
       ┌─────┴─────┐
       │           │
       ▼           ▼
   REPEAT       STOP
   (500ms)      BUTTON
     │            │
     └────┬───────┘
          ▼
┌─────────────────────────────────────┐
│  STOPPED                             │
│  isDetecting = false                │
│  Clear intervals                     │
│  Reset emotion to neutral            │
└─────────────────────────────────────┘
```

---

## Data Structure Diagram

```
┌──────────────────────────────────────────────────┐
│          Component State (React Hooks)           │
├──────────────────────────────────────────────────┤
│                                                  │
│  State Variables:                               │
│  ├─ currentEmotion: "Happy" | "Sad" | ...      │
│  ├─ confidence: 0.0 - 1.0                      │
│  ├─ isDetecting: boolean                       │
│  ├─ error: string | null                       │
│  ├─ cameraReady: boolean                       │
│  └─ captureIntervalRef: NodeJS.Timeout         │
│                                                  │
│  Refs:                                          │
│  ├─ videoRef: HTMLVideoElement                 │
│  ├─ canvasRef: HTMLCanvasElement              │
│  ├─ streamRef: MediaStream                     │
│  └─ captureIntervalRef: NodeJS.Timeout         │
│                                                  │
└──────────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────────┐
│      Request to Backend API                      │
├──────────────────────────────────────────────────┤
│                                                  │
│  {                                              │
│    "frame_data": "base64_encoded_image",       │
│    "session_id": 1                             │
│  }                                              │
│                                                  │
└──────────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────────┐
│      Response from Backend API                   │
├──────────────────────────────────────────────────┤
│                                                  │
│  {                                              │
│    "emotion": "happy",                         │
│    "confidence": 0.92,                         │
│    "timestamp": "2026-03-04T10:30:45Z"        │
│  }                                              │
│                                                  │
└──────────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────────┐
│      Emotion Mapping (Frontend)                  │
├──────────────────────────────────────────────────┤
│                                                  │
│  Backend → UI Display                          │
│  ├─ happy      → Happy                         │
│  ├─ sad        → Calm                          │
│  ├─ angry      → Angry                         │
│  ├─ neutral    → Neutral                       │
│  ├─ surprised  → Curious                       │
│  ├─ confused   → Focused                       │
│  ├─ calm       → Calm                          │
│  └─ excited    → Curious                       │
│                                                  │
└──────────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────────┐
│      UI Render (React Fragment)                  │
├──────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────────────────────────┐           │
│  │  Emotion Display Card             │           │
│  ├──────────────────────────────────┤           │
│  │ 😊 Happy                          │           │
│  │ Confidence: 92.0%                │           │
│  │ ▓▓▓▓▓▓▓▓▓░ (progress bar)        │           │
│  └──────────────────────────────────┘           │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## File Processing Pipeline

```
Video Stream (from camera)
     │
     ▼
┌─────────────────────────────┐
│  Canvas Element             │
│  (Invisible in DOM)         │
│  canvas.width = 640         │
│  canvas.height = 480        │
└──────────┬──────────────────┘
           │
           ├─ ctx.drawImage(
           │    video,
           │    0, 0,
           │    640, 480
           │  )
           │
           ▼
┌─────────────────────────────┐
│  Image Pixel Data           │
│  (Raw 2D context)           │
└──────────┬──────────────────┘
           │
           ├─ canvas.toDataURL(
           │    'image/jpeg',
           │    0.8
           │  )
           │
           ▼
┌─────────────────────────────┐
│  Data URL String            │
│  "data:image/jpeg;base64,..." │
└──────────┬──────────────────┘
           │
           ├─ split(',')[1]
           │
           ▼
┌─────────────────────────────┐
│  Base64 String              │
│  (Pure base64 only)         │
│  ≈ 300KB per frame          │
└──────────┬──────────────────┘
           │
           ├─ fetch('/api/...', {
           │   body: JSON.stringify({
           │     frame_data: base64
           │   })
           │ })
           │
           ▼
┌─────────────────────────────┐
│  Network Request            │
│  HTTP POST                  │
│  (Sent to backend)          │
└─────────────────────────────┘
```

---

## Timeline: Single Capture Cycle

```
Time (ms)    Event
─────────────────────────────────────────────────
  0ms       Interval triggered
            canvas.drawImage(video, ...)
            
  2ms       Image converted to JPEG
            Split and get base64
            
  5ms       fetch() called
            HTTP request sent
            
 100ms      Network delay (avg)
            
 150ms      Backend starts processing
            DeepFace analyzes image
            
 200ms      Analysis complete
            Response returned
            
 250ms      Frontend receives response
            State updated
            UI re-renders
            
 300ms      Animation complete
            
 500ms      ← Next cycle starts
```

---

## Error Handling Flow

```
System Start
    │
    ├─ Try: getUserMedia()
    │
    ├─ Catch: NotAllowedError
    │   └─> User denied permission
    │       └─> setError("Camera access failed...")
    │           └─> Show error message to user
    │               └─> Disable Start button
    │
    ├─ Catch: NotFoundError
    │   └─> No camera device found
    │       └─> setError("No camera found...")
    │
    ├─ Catch: NotReadableError
    │   └─> Camera already in use
    │       └─> setError("Camera is in use...")
    │
    ├─ Catch: TypeError
    │   └─> Browser doesn't support API
    │       └─> setError("Browser not supported...")
    │
    └─ Success: Stream obtained
        └─> setCameraReady(true)
            └─> Enable Start button
```

---

## UI State Mapping

```
┌─────────────────┬──────────────────────────────────────────┐
│ State Combo     │ UI Display                               │
├─────────────────┼──────────────────────────────────────────┤
│ loading         │ 🎥 Loading Camera...   (button disabled) │
├─────────────────┼──────────────────────────────────────────┤
│ ready, stopped  │ ▶️ Start Detection    (button gold)     │
├─────────────────┼──────────────────────────────────────────┤
│ detecting       │ ⏹️ Stop Detection     (button red)      │
│                 │ Live video feed displayed               │
│                 │ Scan line animation                     │
├─────────────────┼──────────────────────────────────────────┤
│ error           │ ⚠️ Error message      (red background)  │
│                 │ ❌ Button disabled                       │
│                 │ "Camera access failed..."               │
├─────────────────┼──────────────────────────────────────────┤
│ no permission   │ Camera placeholder    (face animation)  │
│                 │ "Click Start to begin detection"        │
└─────────────────┴──────────────────────────────────────────┘
```

---

## Browser Permissions Flow

```
User Navigates to Page
    │
    ▼
component mounts
    │
    ├─> getUserMedia({video: {}, audio: false})
    │
    ├─> Browser Security Check
    │   ├─ Is localhost allowed?
    │   ├─ Has permission been asked before?
    │   └─ Show permission prompt to user
    │
    ▼
User sees "Allow" and "Block" buttons
    │
    ├─ User clicks "Allow"
    │   └─> streamRef.current = stream
    │       └─> videoRef.current.srcObject = stream
    │           └─> ✅ Camera ready
    │               └─> ▶️ Start button enabled
    │
    └─ User clicks "Block"
        └─> NotAllowedError caught
            └─> ⚠️ Error message shown
                └─> ❌ Start button disabled
```

---

This visual guide shows how all the pieces fit together to create a functional webcam emotion detection system!
