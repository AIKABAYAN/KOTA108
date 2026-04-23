# 🎤 Backend API Documentation - Dynamic Speaker Support

## Base URL
```
Development: http://localhost:8000
Production: [SESUAIKAN]
```

---

## 📋 Daftar Endpoint

### 1. Upload Speaker Reference
Upload file audio untuk dijadikan speaker reference (voice cloning).

**Endpoint:** `POST /api/v1/tts/upload-speaker`

**Request:**
- Content-Type: `multipart/form-data`
- Parameters:
  - `file` (File, required): Audio file (.wav, .mp3, .m4a, .flac)
  - `clean_audio` (Boolean, optional): Clean noise dengan DeepFilterNet (default: `true`)

**Response:** `200 OK`
```json
{
  "speaker_id": "abc123-def456.wav",
  "message": "Speaker uploaded successfully",
  "original_name": "my_voice.wav",
  "cleaned": true
}
```

**Error Response:**
```json
{
  "detail": "Format file tidak didukung. Gunakan WAV, MP3, FLAC, atau M4A."
}
```

---

### 2. List All Speakers
Daftar semua speaker reference yang tersedia.

**Endpoint:** `GET /api/v1/tts/list-speakers`

**Response:** `200 OK`
```json
{
  "speakers": [
    {
      "speaker_id": "default.wav",
      "filename": "default.wav",
      "size_bytes": 524288,
      "uploaded_at": 1711900000.0,
      "is_default": true
    },
    {
      "speaker_id": "abc123-def456.wav",
      "filename": "abc123-def456.wav",
      "size_bytes": 262144,
      "uploaded_at": 1711950000.0,
      "is_default": false
    }
  ],
  "total": 2
}
```

---

### 3. Delete Speaker
Hapus speaker reference (tidak bisa hapus default.wav).

**Endpoint:** `DELETE /api/v1/tts/delete-speaker/{speaker_id}`

**Path Parameter:**
- `speaker_id` (string): Filename speaker (contoh: `abc123-def456.wav`)

**Response:** `200 OK`
```json
{
  "message": "Speaker 'abc123-def456.wav' berhasil dihapus",
  "speaker_id": "abc123-def456.wav"
}
```

**Error Response:**
```json
{
  "detail": "Tidak dapat menghapus speaker default (default.wav)"
}
```

---

### 4. Generate TTS Chunks
Generate audio chunks dari teks atau PDF **tanpa merge**.

**Endpoint:** `POST /api/v1/tts/generate`

**Request:**
- Content-Type: `multipart/form-data`
- Parameters:
  - `text` (String, optional): Teks yang akan diubah (required jika tidak upload PDF)
  - `pdf_file` (File, optional): PDF file (required jika tidak ada text)
  - `language` (String, optional): Kode bahasa (default: `"en"`)
  - `speaker_id` (String, optional): Speaker reference filename (default: `"default.wav"`)

**Response:** `200 OK`
```json
{
  "session_id": "xyz789-session",
  "total_chunks": 3,
  "chunks": [
    {
      "success": true,
      "chunk_index": 0,
      "filename": "chunk_0_xyz789.wav",
      "text": "Kalimat pertama.",
      "error": null
    },
    {
      "success": true,
      "chunk_index": 1,
      "filename": "chunk_1_xyz789.wav",
      "text": "Kalimat kedua.",
      "error": null
    }
  ]
}
```

**Error Response:**
```json
{
  "detail": "Speaker reference 'abc123.wav' tidak ditemukan. Upload speaker terlebih dahulu."
}
```

---

### 5. Stream Audio Chunk
Stream/play audio chunk per bagian untuk frontend player.

**Endpoint:** `GET /api/v1/tts/audio/{session_id}/{chunk_index}`

**Path Parameters:**
- `session_id` (string): Session ID dari response generate
- `chunk_index` (integer): Index chunk (0-based)

**Response:** `200 OK` (Audio/WAV binary)

**Example URL:**
```
http://localhost:8000/api/v1/tts/audio/xyz789-session/0
```

**Usage di Frontend:**
```javascript
const audioUrl = `http://localhost:8000/api/v1/tts/audio/${sessionId}/${chunkIndex}`;
const audio = new Audio(audioUrl);
audio.play();
```

---

### 6. Generate and Merge (Full Audio)
Generate TTS dan langsung merge jadi 1 file audio utuh.

**Endpoint:** `POST /api/v1/tts/generate-and-merge`

**Request:**
- Content-Type: `multipart/form-data`
- Parameters:
  - `text` (String, optional): Teks yang akan diubah
  - `pdf_file` (File, optional): PDF file
  - `language` (String, optional): Kode bahasa (default: `"en"`)
  - `crossfade_ms` (Integer, optional): Crossfade duration ms (default: `20`)
  - `pause_between_chunks_ms` (Integer, optional): Pause antar chunk (default: `0`)
  - `speaker_id` (String, optional): Speaker reference filename (default: `"default.wav"`)

**Response:** `200 OK` (Audio/WAV binary file)

---

## 🔄 Flow Lengkap: Upload Speaker + Generate TTS

### Step-by-Step:

```
1. Upload Speaker
   POST /api/v1/tts/upload-speaker
   Body: FormData { file: audio.wav, clean_audio: true }
   Response: { speaker_id: "abc123.wav", ... }

2. Generate Chunks
   POST /api/v1/tts/generate
   Body: FormData { 
     text: "Hello world", 
     speaker_id: "abc123.wav",
     language: "en"
   }
   Response: { session_id: "xyz789", chunks: [...] }

3. Play Each Chunk
   GET /api/v1/tts/audio/{session_id}/{chunk_index}
   Example: GET /api/v1/tts/audio/xyz789/0
   Response: Audio/WAV binary
```

---

## 📝 Contoh Implementasi (Frontend)

### TypeScript/JavaScript:

```typescript
// 1. Upload Speaker
const uploadSpeaker = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('clean_audio', 'true');
  
  const response = await fetch('http://localhost:8000/api/v1/tts/upload-speaker', {
    method: 'POST',
    body: formData,
  });
  
  const data = await response.json();
  return data.speaker_id; // "abc123.wav"
};

// 2. Generate Chunks
const generateChunks = async (speakerId: string, text: string) => {
  const formData = new FormData();
  formData.append('text', text);
  formData.append('speaker_id', speakerId);
  formData.append('language', 'en');
  
  const response = await fetch('http://localhost:8000/api/v1/tts/generate', {
    method: 'POST',
    body: formData,
  });
  
  return await response.json();
  // { session_id: "xyz789", chunks: [...] }
};

// 3. Play Audio Chunk
const playChunk = (sessionId: string, chunkIndex: number) => {
  const audioUrl = `http://localhost:8000/api/v1/tts/audio/${sessionId}/${chunkIndex}`;
  const audio = new Audio(audioUrl);
  audio.play();
};
```

---

## ⚠️ Catatan Penting

1. **Speaker Persistence**: Speaker disimpan di folder `backend/data/references/`
2. **File Format**: Semua speaker otomatis dikonversi ke `.wav` untuk kompatibilitas XTTS
3. **Clean Audio**: Default `clean_audio=true` akan membersihkan noise dengan DeepFilterNet
4. **Default Speaker**: `default.wav` tidak bisa dihapus (protected)
5. **Session-based**: Audio chunks disimpan per session di `backend/data/temp/{session_id}/`
6. **Chunk Naming**: File chunk bernama `chunk_{index}_{session_id}.wav`

---

## 🧪 Testing dengan cURL

### Upload Speaker:
```bash
curl -X POST http://localhost:8000/api/v1/tts/upload-speaker \
  -F "file=@/path/to/your/voice.wav" \
  -F "clean_audio=true"
```

### List Speakers:
```bash
curl http://localhost:8000/api/v1/tts/list-speakers
```

### Generate Chunks:
```bash
curl -X POST http://localhost:8000/api/v1/tts/generate \
  -F "text=Hello, this is a test." \
  -F "speaker_id=abc123.wav" \
  -F "language=en"
```

### Play Chunk:
```bash
curl http://localhost:8000/api/v1/tts/audio/{session_id}/0 \
  --output chunk_0.wav
```

---

**Version:** 1.0  
**Last Updated:** 2026-04-01
