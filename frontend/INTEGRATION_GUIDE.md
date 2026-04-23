# 🎨 Frontend Integration - TTS Generator

## 📋 Overview

Frontend ini terintegrasi dengan backend TTS API untuk menghasilkan audio chunks dari teks atau PDF menggunakan speaker reference yang diupload user.

## 🏗️ Arsitektur

### Tech Stack
- **Next.js 16** - React Framework
- **TypeScript** - Type safety
- **TanStack Query** - State management & API caching
- **Tailwind CSS** - Styling

### Struktur Folder
```
frontend/src/
├── app/
│   ├── layout.tsx              # Root layout + QueryClientProvider
│   └── generate/
│       └── page.tsx            # Main TTS generation page
├── components/
│   ├── organisms/
│   │   └── generateaudio/
│   │       ├── AudioUploadSection.tsx   # Upload speaker audio
│   │       ├── TextInputSection.tsx     # Input text / upload PDF
│   │       ├── AudioChunkList.tsx       # List of generated chunks
│   │       └── AudioChunkPlayer.tsx     # Player per chunk
├── hooks/
│   └── useTTS.ts               # Custom hooks for API calls
└── services/
    └── ttsApi.ts               # API service layer
```

## 🔄 Flow Integrasi

### 1. Upload Speaker Reference
```
User upload audio (.wav/.mp3) 
    ↓
Frontend upload ke /api/v1/tts/upload-speaker
    ↓
Backend return speaker_id (UUID.wav)
    ↓
Frontend simpan speaker_id di state
```

### 2. Generate TTS Chunks
```
User input text / upload PDF + klik "Buat Suara"
    ↓
Frontend POST ke /api/v1/tts/generate dengan:
  - text atau pdf_file
  - speaker_id
  - language
    ↓
Backend return session_id + chunks[]
    ↓
Frontend tampilkan AudioChunkList
```

### 3. Play Audio Chunks
```
User klik play pada chunk
    ↓
Audio player stream dari:
  /api/v1/tts/audio/{session_id}/{chunk_index}
    ↓
Audio dimainkan di browser
```

## 🛠️ Setup & Configuration

### 1. Environment Variables

Buat file `.env.local` di root frontend:

```bash
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

Frontend akan running di: `http://localhost:3000`

## 📦 Komponen Utama

### `AudioUploadSection`
- Upload file audio (.wav, .mp3, .m4a, .flac)
- Preview audio player
- Upload ke backend untuk dapat speaker_id
- Show upload status

**Props:**
```typescript
interface AudioUploadSectionProps {
  onFileUpload?: (file: File, speakerId?: string) => void;
  onUploadComplete?: (speakerId: string) => void;
}
```

### `TextInputSection`
- Input teks manual atau upload PDF
- Preview PDF
- Show speaker status
- Trigger generate

**Props:**
```typescript
interface TextInputSectionProps {
  onGenerateClick: () => void;
  uploadedAudioFile: File | null;
  speakerId?: string;
  onTextChange?: (text: string) => void;
  onPdfChange?: (file: File | null) => void;
  isProcessing?: boolean;
}
```

### `AudioChunkList`
- Display list of chunks
- Show success/failed chunks
- Summary statistics

**Props:**
```typescript
interface AudioChunkListProps {
  sessionId: string;
  chunks: ChunkInfo[];
  onCleanup: () => void;
}
```

### `AudioChunkPlayer`
- Player per chunk
- Stream audio dari backend
- Show text preview

**Props:**
```typescript
interface AudioChunkPlayerProps {
  sessionId: string;
  chunkIndex: number;
  totalChunks: number;
  text: string;
}
```

## 🎯 Custom Hooks

### `useUploadSpeaker`
```typescript
const uploadMutation = useUploadSpeaker();

await uploadMutation.mutateAsync({ 
  file: audioFile, 
  cleanAudio: true 
});
```

### `useGenerateChunks`
```typescript
const generateMutation = useGenerateChunks();

const result = await generateMutation.mutateAsync({
  text: "Hello world",
  speaker_id: "abc123.wav",
  language: "en"
});
```

### `useListSpeakers`
```typescript
const listMutation = useListSpeakers();
const speakers = await listMutation.mutateAsync();
```

### `useDeleteSpeaker`
```typescript
const deleteMutation = useDeleteSpeaker();
await deleteMutation.mutateAsync("abc123.wav");
```

## 🔌 API Integration

### Service Layer (`services/ttsApi.ts`)

```typescript
// Upload speaker
const { speaker_id } = await ttsApi.uploadSpeaker(file, true);

// Generate chunks
const { session_id, chunks } = await ttsApi.generateChunks({
  text: "Hello",
  speaker_id: "abc123.wav",
  language: "en"
});

// Get audio URL
const audioUrl = ttsApi.getAudioChunkUrl(sessionId, 0);
```

## 🎨 State Management

State dikelola di component `page.tsx` dengan useState:

```typescript
const [speakerId, setSpeakerId] = useState<string | undefined>();
const [sessionId, setSessionId] = useState<string | null>(null);
const [chunks, setChunks] = useState<ChunkInfo[]>([]);
const [isProcessing, setIsProcessing] = useState(false);
const [errorMessage, setErrorMessage] = useState<string>('');
```

## ⚠️ Error Handling

### Upload Errors
- File too large (>10MB)
- Unsupported format
- Network error

### Generate Errors
- Speaker not uploaded
- No text/PDF input
- Backend processing error

### Playback Errors
- Audio chunk not found
- Network error

## 🧪 Testing

### Manual Testing Flow

1. **Upload Speaker**
   - Upload file audio (.wav)
   - Klik "Upload ke Backend"
   - Pastikan muncul "✓ Speaker uploaded: xxx.wav"

2. **Input Text**
   - Masukkan teks di textarea
   - Atau upload PDF
   - Pastikan tombol "Buat Suara" enabled

3. **Generate**
   - Klik "Buat Suara"
   - Tunggu proses selesai
   - Pastikan chunks muncul

4. **Play Audio**
   - Klik play pada setiap chunk
   - Pastikan audio terdengar
   - Cek progress bar berjalan

## 🚀 Deployment

### Build Production

```bash
npm run build
npm start
```

### Environment Variables (Production)

```bash
NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com
```

## 📝 Notes

1. **CORS**: Pastikan backend allow CORS dari frontend domain
2. **File Size**: Max 10MB untuk audio dan PDF
3. **Session Cleanup**: Chunks disimpan di backend temp folder
4. **Speaker Persistence**: Speaker disimpan permanen di backend

## 🐛 Troubleshooting

### "Speaker belum diupload"
- Pastikan upload speaker selesai
- Cek speaker_id di state

### "Generate failed"
- Cek backend running
- Cek CORS configuration
- Verify speaker_id valid

### Audio tidak play
- Cek backend URL di .env.local
- Verify chunk file ada di backend
- Cek browser console untuk errors

---

**Version:** 1.0  
**Last Updated:** 2026-04-01
