# 📡 KoTA108 TTS - Optimized API Endpoints

## Base URL
```
http://localhost:8000/api/v1/tts
```

---

## ✅ Final Endpoint List (9 endpoints - No Redundancy)

### **1. Speaker Management (3 endpoints)**

#### Upload Speaker
```http
POST /speakers
Content-Type: multipart/form-data

Parameters:
- file: Audio file (.wav, .mp3, .m4a, .flac)
- clean_audio: boolean (default: true)
- session_id: string (optional, for session-specific storage)

Response:
{
  "speaker_id": "abc123.wav",
  "message": "Speaker uploaded successfully",
  "original_name": "my_voice.wav",
  "cleaned": true
}
```

#### List Speakers
```http
GET /speakers

Response:
{
  "speakers": [
    {
      "speaker_id": "default.wav",
      "filename": "default.wav",
      "size_bytes": 524288,
      "uploaded_at": 1711900000.0,
      "is_default": true
    }
  ],
  "total": 2
}
```

#### Delete Speaker
```http
DELETE /speakers/{speaker_id}

Response:
{
  "message": "Speaker 'abc123.wav' berhasil dihapus",
  "speaker_id": "abc123.wav"
}
```

---

### **2. TTS Generation (2 endpoints)**

#### Generate Chunks Only
```http
POST /tts/generate
Content-Type: multipart/form-data

Parameters:
- text: string (optional, required if no pdf_file)
- pdf_file: File (optional, required if no text)
- language: string (default: "en")
- speaker_id: string (default: "default.wav")

Response:
{
  "session_id": "xyz789",
  "total_chunks": 3,
  "chunks": [
    {
      "success": true,
      "chunk_index": 0,
      "filename": "chunk_0_xyz789.wav",
      "text": "Kalimat pertama.",
      "error": null
    }
  ]
}
```

#### Generate and Merge
```http
POST /tts/generate-and-merge
Content-Type: multipart/form-data

Parameters:
- text: string (optional)
- pdf_file: File (optional)
- language: string (default: "en")
- speaker_id: string (default: "default.wav")
- crossfade_ms: int (default: 20)
- pause_between_chunks_ms: int (default: 0)

Response: Audio/WAV file (binary)
```

---

### **3. Streaming (1 endpoint - UNIFIED)** ⭐

#### Generate Stream (Unified)
```http
POST /stream/generate-stream
Content-Type: multipart/form-data

Parameters:
- text: string (optional)
- pdf_file: File (optional)
- speaker_file: File (optional) ← NEW! Upload speaker directly
- speaker_id: string (default: "default.wav") ← For existing speaker
- language: string (default: "en")
- clean_audio: boolean (default: true)

Logic:
- If speaker_file provided → Upload new speaker + stream
- If speaker_id provided → Use existing speaker + stream

Response: SSE Stream
data: {"type": "session", "session_id": "xyz", "total_chunks": 3}
data: {"type": "chunk", "chunk_index": 0, "success": true, ...}
data: {"type": "complete"}
```

**✨ Benefit:** 1 endpoint untuk semua use cases!

---

### **4. Audio Utilities (3 endpoints)**

#### Clean Audio
```http
POST /audio/clean
Content-Type: multipart/form-data

Parameters:
- file: Audio file

Response: Audio/WAV file (cleaned)
```

#### Stream Audio Chunk
```http
GET /audio/stream/{session_id}/{chunk_index}

Response: Audio/WAV file
```

#### Cleanup Session
```http
DELETE /audio/cleanup/{session_id}

Response:
{
  "message": "Session xyz berhasil di-cleanup",
  "session_id": "xyz"
}
```

---

## 🗑️ Removed Endpoints (Redundant)

| Removed | Reason | Replacement |
|---------|--------|-------------|
| `POST /tts/generate-stream-with-speaker` | Redundant | `POST /stream/generate-stream` (unified) |
| `POST /stream/generate-stream` (old) | Limited functionality | `POST /stream/generate-stream` (unified) |
| `GET /audio/download/{filename}` | Frontend can access directly | N/A |

---

## 📊 Optimization Summary

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| **Total Endpoints** | 12 | 9 | ↓ 25% |
| **Streaming Endpoints** | 2 (redundant) | 1 (unified) | ↓ 50% |
| **Redundancy** | 2 endpoints | 0 | ✅ 100% DRY |
| **Frontend Changes** | - | 3 files updated | ✅ Minimal |

---

## 🔧 Frontend Changes Required

### 1. **ttsApi.ts** - Updated endpoints
```typescript
// OLD
uploadSpeaker: `${BASE_URL}/api/v1/tts/upload-speaker`
// NEW
uploadSpeaker: `${BASE_URL}/api/v1/tts/speakers`

// OLD
getAudioChunkUrl: `${BASE_URL}/api/v1/tts/audio/${sessionId}/${chunkIndex}`
// NEW
getAudioChunkUrl: `${BASE_URL}/api/v1/tts/audio/stream/${sessionId}/${chunkIndex}`

// OLD (removed)
generate-stream-with-speaker
// NEW (unified)
generate-stream: `${BASE_URL}/api/v1/tts/stream/generate-stream`
```

### 2. **generate/page.tsx** - Use unified endpoint
```typescript
// OLD
const response = await fetch('/api/v1/tts/generate-stream-with-speaker', ...)

// NEW
const response = await fetch('/api/v1/tts/stream/generate-stream', {
  body: formData // Includes speaker_file
})
```

---

## ✅ Migration Checklist

- [x] Backend routers updated
- [x] Streaming endpoints merged
- [x] Frontend ttsApi.ts updated
- [x] Frontend generate page updated
- [x] Documentation updated

---

**Status: ✅ Ready for Production**
