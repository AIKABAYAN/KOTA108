# 🎙️ KoTA108 TTS - Frontend

Frontend application untuk Text-to-Speech (TTS) generator berbasis Next.js, yang mengintegrasikan voice cloning untuk menghasilkan audio dari teks atau PDF dengan custom speaker.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Integration Guide](#api-integration-guide)
- [Development Workflow](#development-workflow)
- [Architecture & Design Patterns](#architecture--design-patterns)
- [Code Organization](#code-organization)
- [State Management](#state-management)
- [Type System](#type-system)
- [Error Handling](#error-handling)
- [Testing Guide](#testing-guide)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing Guidelines](#contributing-guidelines)

---

## Overview

KoTA108 TTS Frontend adalah aplikasi web yang memungkinkan pengguna untuk:
- **Upload speaker reference** (file audio) untuk voice cloning
- **Input teks manual** atau **upload PDF** sebagai sumber teks
- **Generate TTS audio** dengan streaming real-time
- **Play & manage audio chunks** yang di-generate
- **Download hasil audio** dalam format merged

### Key Features
- ✅ Real-time streaming TTS generation
- ✅ Voice cloning dengan custom speaker
- ✅ PDF text extraction
- ✅ Audio chunk player dengan progress tracking
- ✅ Dark/Light theme support
- ✅ Responsive design (mobile & desktop)
- ✅ Accessibility compliant (WCAG 2.1)

---

## Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| **Framework** | Next.js (App Router) | 14+ |
| **Language** | TypeScript | 5.x |
| **Styling** | Tailwind CSS | 3.x |
| **State Management** | React Hooks + Context API | Built-in |
| **HTTP Client** | Fetch API (native) | - |
| **Icons** | FontAwesome | 6.x |
| **Linting** | ESLint | Latest |
| **Package Manager** | npm/pnpm | 10+/8+ |

---

## Project Structure

```
frontend/
├── public/                      # Static assets
│   ├── icons/                  # SVG icons & images
│   └── fonts/                  # Local fonts (if any)
│
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout with providers
│   │   ├── page.tsx            # Landing page
│   │   └── generate/           # TTS generation page
│   │       └── page.tsx
│   │
│   ├── components/             # React components
│   │   ├── atoms/              # Smallest UI units
│   │   │   └── ThemeToggle.tsx
│   │   ├── molecules/          # Composite components
│   │   │   ├── ErrorModal.tsx
│   │   │   └── BackgroundDecoration.tsx
│   │   ├── organisms/          # Complex sections
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   ├── HowItWorksSection.tsx
│   │   │   ├── providers/
│   │   │   │   ├── ReactQueryProvider.tsx
│   │   │   │   └── ThemeProviderWrapper.tsx
│   │   │   └── generateaudio/
│   │   │       ├── AudioUploadSection.tsx
│   │   │       ├── TextInputSection.tsx
│   │   │       ├── AudioChunkList.tsx
│   │   │       ├── AudioChunkPlayer.tsx
│   │   │       └── AudioResultSection.tsx
│   │
│   ├── contexts/               # React contexts
│   │   └── ThemeContext.tsx
│   │
│   ├── plugins/                # ⭐ Core business logic
│   │   ├── hooks/              # Custom React hooks
│   │   │   ├── useTTS.ts
│   │   │   ├── useAudioPlayer.ts
│   │   │   └── useTTSStreaming.ts
│   │   ├── interface/          # TypeScript types
│   │   │   ├── api.types.ts
│   │   │   ├── domain.types.ts
│   │   │   └── index.ts        # Barrel export
│   │   └── utils/              # Utility functions
│   │       ├── format.ts
│   │       ├── constants.ts
│   │       └── logger.ts
│   │
│   └── services/               # API service layer
│       └── ttsApi.ts
│
├── .env.local                  # Environment variables (gitignored)
├── .env.example                # Environment template
├── next.config.ts              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
├── package.json                # Dependencies & scripts
└── README.md                   # This file
```

### Architecture Rationale

**Why `plugins/` folder?**
- Centralized business logic terpisah dari UI components
- Reusable hooks across multiple features
- Clean separation: UI vs Logic vs Types
- Easy to test and maintain

**Why Atomic Design?**
- Consistent component hierarchy
- Predictable file locations
- Scalable for future growth

---

## Getting Started

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0 or **pnpm** >= 8.0.0
- **Backend API** running (see [Backend Setup](#backend-dependency))

### Installation

1. **Clone repository**
```bash
git clone <repository-url>
cd KoTA108-TTS/frontend
```

2. **Install dependencies**
```bash
npm install
# or
pnpm install
```

3. **Setup environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```bash
# Backend API URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

# Optional: Development mode logging
NODE_ENV=development
```

4. **Run development server**
```bash
npm run dev
```

5. **Open browser**
```
http://localhost:3000
```

### Available Scripts

```bash
# Development
npm run dev              # Start dev server with hot reload

# Production
npm run build            # Build optimized production bundle
npm start                # Start production server
npm run lint             # Run ESLint checks

# Clean
rm -rf .next             # Clear Next.js cache
rm -rf node_modules      # Clear dependencies
```

---

## API Integration Guide

### Backend Dependency

Frontend ini terintegrasi dengan backend TTS API. Pastikan backend sudah running sebelum develop frontend.

**Backend Repository:** `../backend/`

**Backend Quick Start:**
```bash
cd ../backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### API Endpoints Used

#### 1. **Speaker Management**

**Upload Speaker:**
```typescript
POST /api/v1/tts/speakers
Content-Type: multipart/form-data

Body:
  - file: File (audio/*)
  - clean_audio: boolean

Response:
{
  "speaker_id": "uuid.wav",
  "message": "Speaker uploaded",
  "original_name": "sample.wav",
  "cleaned": true
}
```

**List Speakers:**
```typescript
GET /api/v1/tts/speakers

Response:
{
  "speakers": [...],
  "total": 5
}
```

**Delete Speaker:**
```typescript
DELETE /api/v1/tts/speakers/{speaker_id}

Response:
{
  "message": "Speaker deleted",
  "speaker_id": "uuid.wav"
}
```

#### 2. **TTS Generation (Streaming)**

**Generate with SSE Streaming:**
```typescript
POST /api/v1/tts/stream/generate-stream
Content-Type: multipart/form-data

Body:
  - speaker_file: File
  - text: string (optional)
  - pdf_file: File (optional)
  - language: string (default: "en")

Response: Server-Sent Events stream
Event types:
  - session: { session_id, total_chunks }
  - chunk: { chunk_index, success, filename, text, error }
  - complete: { message }
```

**Get Audio Chunk:**
```typescript
GET /api/v1/tts/audio/stream/{session_id}/{chunk_index}

Response: Audio stream (audio/mpeg)
```

**Cleanup Session:**
```typescript
DELETE /api/v1/tts/audio/cleanup/{session_id}

Response:
{
  "message": "Cleaned up",
  "session_id": "abc123"
}
```

### Integration Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERACTION FLOW                     │
└─────────────────────────────────────────────────────────────┘

1. Upload Speaker
   User uploads audio file
        ↓
   Frontend validates file (size, type)
        ↓
   POST /api/v1/tts/speakers
        ↓
   Backend returns speaker_id
        ↓
   Frontend stores speaker_id in state

2. Generate TTS
   User inputs text or uploads PDF + clicks "Generate"
        ↓
   Frontend validates input
        ↓
   POST /api/v1/tts/stream/generate-stream
        ↓
   Backend streams SSE events
        ↓
   Frontend parses events in real-time:
     - session event → show progress bar
     - chunk event → add to chunks list
     - complete event → show final result
        ↓
   User can play individual chunks

3. Cleanup
   User clicks "Reset" or leaves page
        ↓
   DELETE /api/v1/tts/audio/cleanup/{session_id}
        ↓
   Backend removes temporary files
```

### Code Example: API Integration

```typescript
// Using useTTSStreaming hook
import { useTTSStreaming } from '@/plugins/hooks/useTTSStreaming';

const MyComponent = () => {
  const {
    isProcessing,
    sessionId,
    chunks,
    streamingProgress,
    handleGenerateStreaming,
  } = useTTSStreaming();

  const handleGenerate = async () => {
    await handleGenerateStreaming({
      speakerFile: audioFile,
      text: userInput,
      language: 'en',
    });
  };

  return (
    <div>
      {streamingProgress && (
        <ProgressBar 
          current={streamingProgress.current}
          total={streamingProgress.total}
        />
      )}
      
      {chunks.map(chunk => (
        <AudioChunkPlayer
          key={chunk.chunk_index}
          sessionId={sessionId!}
          {...chunk}
        />
      ))}
    </div>
  );
};
```

---

## Development Workflow

### 1. **Understanding the Architecture**

Before making changes, understand the layer you're working with:

| Layer | Location | Purpose |
|-------|----------|---------|
| **UI Components** | `src/components/` | Presentation only |
| **Business Logic** | `src/plugins/hooks/` | State & API calls |
| **Type Definitions** | `src/plugins/interface/` | TypeScript types |
| **API Service** | `src/services/ttsApi.ts` | HTTP client |
| **Utilities** | `src/plugins/utils/` | Helper functions |

### 2. **Making Changes**

#### Scenario A: Adding New API Endpoint

1. **Add type definition** in `src/plugins/interface/api.types.ts`:
```typescript
export interface NewEndpointResponse {
  result: string;
  status: number;
}
```

2. **Add API method** in `src/services/ttsApi.ts`:
```typescript
newEndpoint: async (param: string): Promise<NewEndpointResponse> => {
  const response = await fetch(`${BASE_URL}/api/v1/new-endpoint`, {
    method: 'POST',
    body: JSON.stringify({ param }),
  });
  return response.json();
}
```

3. **Create custom hook** in `src/plugins/hooks/`:
```typescript
export const useNewEndpoint = () => {
  return useMutation({
    mutationFn: (param: string) => ttsApi.newEndpoint(param),
  });
};
```

4. **Use in component**:
```typescript
import { useNewEndpoint } from '@/plugins/hooks/useNewEndpoint';
```

#### Scenario B: Modifying UI Component

1. **Update component** in `src/components/`
2. **Define props locally** (best practice)
3. **Use shared types** from `@/plugins/interface` for API types
4. **Test with mock data** before integrating

#### Scenario C: Adding Utility Function

1. **Create function** in appropriate utils file:
   - `format.ts` - formatting functions
   - `constants.ts` - constant values
   - `logger.ts` - logging utilities
   - Create new file if category doesn't exist

2. **Export function**:
```typescript
export const myUtility = () => { ... }
```

3. **Import where needed**:
```typescript
import { myUtility } from '@/plugins/utils/myUtility';
```

### 3. **Testing Changes**

```bash
# 1. Run linter
npm run lint

# 2. Build check
npm run build

# 3. Test in browser
npm run dev
```

### 4. **Code Review Checklist**

- [ ] TypeScript types defined for all new data structures
- [ ] No `any` types used
- [ ] Component props defined locally (not in shared types)
- [ ] API calls use custom hooks (not direct fetch)
- [ ] Error handling implemented
- [ ] Accessibility attributes added (aria-labels, roles)
- [ ] No console.log in production code (use logger)
- [ ] Responsive design tested (mobile & desktop)

---

## Architecture & Design Patterns

### 1. **Separation of Concerns**

```
UI Components (Presentational)
    ↓
Custom Hooks (Business Logic)
    ↓
API Service (Data Fetching)
    ↓
Backend API
```

**Example:**
```typescript
// ❌ BAD: Mixed concerns
const MyComponent = () => {
  const [data, setData] = useState();
  
  const fetchData = async () => {
    const response = await fetch('/api/endpoint');
    const json = await response.json();
    setData(json);
  };
  
  return <div>{/* UI */}</div>;
};

// ✅ GOOD: Separated
const useMyFeature = () => {
  const [data, setData] = useState();
  // Business logic here
  return { data, fetchData };
};

const MyComponent = () => {
  const { data, fetchData } = useMyFeature();
  return <div>{/* UI only */}</div>;
};
```

### 2. **Custom Hooks Pattern**

All business logic extracted into custom hooks:

| Hook | Purpose | Used In |
|------|---------|---------|
| `useTTS` | Speaker management mutations | AudioUploadSection |
| `useAudioPlayer` | Audio playback logic | AudioUploadSection, AudioResultSection |
| `useTTSStreaming` | SSE streaming logic | generate/page.tsx |

### 3. **Barrel Export Pattern**

Centralized type exports for clean imports:

```typescript
// ✅ Clean import
import type { ChunkInfo, SpeakerInfo } from '@/plugins/interface';

// Instead of
import type { ChunkInfo } from '@/plugins/interface/domain.types';
import type { SpeakerInfo } from '@/plugins/interface/api.types';
```

### 4. **Logger Pattern**

Environment-aware logging:

```typescript
import { logger } from '@/plugins/utils/logger';

// Auto-disabled in production
logger.info('Debug info');      // Dev only
logger.warn('Warning');         // Always shown
logger.error('Error occurred'); // Always shown
```

---

## Code Organization

### File Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| **Components** | PascalCase | `AudioChunkPlayer.tsx` |
| **Hooks** | camelCase with `use` prefix | `useAudioPlayer.ts` |
| **Types** | kebab-case with `.types.ts` | `api.types.ts` |
| **Utils** | camelCase | `format.ts`, `constants.ts` |
| **Services** | camelCase with `Api` suffix | `ttsApi.ts` |

### Import Order

```typescript
// 1. External libraries
import React from 'react';
import { useRouter } from 'next/navigation';

// 2. Internal components
import ErrorModal from '@/components/molecules/ErrorModal';

// 3. Hooks
import { useTTSStreaming } from '@/plugins/hooks/useTTSStreaming';

// 4. Types
import type { ChunkInfo } from '@/plugins/interface';

// 5. Utils
import { formatFileName } from '@/plugins/utils/format';
import { logger } from '@/plugins/utils/logger';
```

---

## State Management

### State Flow

```
Component State (useState)
    ↓
Custom Hooks (useQuery/useMutation)
    ↓
API Service (ttsApi)
    ↓
Backend
```

### State Categories

| Type | Storage | Example |
|------|---------|---------|
| **UI State** | `useState` | `isPlaying`, `showModal` |
| **Form State** | `useState` | `text`, `pdfFile` |
| **API State** | Custom hooks | `chunks`, `sessionId` |
| **Theme State** | Context API | `theme`, `toggleTheme` |

### State Example

```typescript
// generate/page.tsx
const {
  isProcessing,        // API state
  sessionId,           // API state
  chunks,              // API state
  errorMessage,        // Error state
  streamingProgress,   // Progress state
} = useTTSStreaming();

const [uploadedAudioFile, setUploadedAudioFile] = useState<File | null>(null); // Form state
```

---

## Type System

### Type Hierarchy

```
Domain Types (entities)
    ↓
API Types (request/response)
    ↓
Component Props (local)
```

### Key Types

```typescript
// Domain entities
export interface ChunkInfo {
  success: boolean;
  chunk_index: number;
  filename: string;
  text: string;
  error?: string | null;
}

export interface SpeakerInfo {
  speaker_id: string;
  filename: string;
  size_bytes: number;
  uploaded_at: number;
  is_default: boolean;
}

// API responses
export interface GenerateChunksResponse {
  session_id: string;
  total_chunks: number;
  chunks: ChunkInfo[];
}

// Component props (defined locally)
interface AudioChunkPlayerProps {
  sessionId: string;
  chunkIndex: number;
  totalChunks: number;
  text: string;
}
```

### Best Practices

✅ **DO:**
- Define component props locally
- Use barrel exports for shared types
- Import types with `import type`
- Keep types specific and focused

❌ **DON'T:**
- Share component props across files
- Use `any` type
- Create massive type files
- Export types that are only used locally

---

## Error Handling

### Layers of Error Handling

1. **Validation (Client-side)**
```typescript
if (file.size > MAX_FILE_SIZE) {
  setErrorMessage('File too large');
  return;
}
```

2. **API Errors (HTTP)**
```typescript
if (!response.ok) {
  const error = await response.json();
  throw new Error(error.detail || 'Request failed');
}
```

3. **Parsing Errors (Streaming)**
```typescript
try {
  const data = JSON.parse(line.slice(6));
} catch (parseError) {
  logger.warn('Failed to parse streaming data:', parseError);
}
```

4. **User-Facing Errors**
```typescript
<ErrorModal
  title="Error"
  message={errorMessage}
  onClose={clearError}
/>
```

### Error Boundaries

Currently using try-catch in components. Future improvement: Add React Error Boundary.

---

## Testing Guide

### Manual Testing Checklist

#### 1. **Speaker Upload**
- [ ] Upload valid audio file (.wav, .mp3)
- [ ] Verify file size validation (>10MB rejected)
- [ ] Verify backend upload success
- [ ] Check speaker_id stored in state

#### 2. **TTS Generation**
- [ ] Input text and click generate
- [ ] Upload PDF and click generate
- [ ] Verify SSE streaming works
- [ ] Check progress bar updates
- [ ] Verify chunks appear in list

#### 3. **Audio Playback**
- [ ] Play individual chunks
- [ ] Verify progress bar works
- [ ] Test play/pause toggle
- [ ] Check time display accurate

#### 4. **Error Scenarios**
- [ ] Upload invalid file type
- [ ] Upload oversized file
- [ ] Generate without speaker
- [ ] Generate without input
- [ ] Backend offline scenario

### Browser DevTools Tips

**Network Tab:**
- Check SSE stream events
- Verify chunk downloads
- Monitor API response times

**Console Tab:**
- Watch for logger warnings
- Check for uncaught errors

**Application Tab:**
- Inspect state values
- Check localStorage for theme

---

## Deployment

### Production Build

```bash
# 1. Set production environment
NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com

# 2. Build
npm run build

# 3. Test production build
npm start
```

### Docker Deployment

```bash
# Build image
docker build -t kota108-tts-frontend .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com \
  kota108-tts-frontend
```

### Environment Variables (Production)

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_BACKEND_URL` | Backend API URL | ✅ Yes |
| `NODE_ENV` | Environment mode | No (auto) |

### Performance Optimizations

- ✅ Code splitting (Next.js automatic)
- ✅ Tree shaking (unused code removed)
- ✅ Image optimization (Next.js Image)
- ✅ CSS purging (Tailwind)
- ✅ Minification (production build)

---

## Troubleshooting

### Common Issues

#### "Backend connection refused"
**Problem:** Cannot reach backend API

**Solution:**
```bash
# Check .env.local
cat .env.local

# Should show:
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

# Verify backend is running
curl http://localhost:8000/api/v1/health
```

#### "SSE stream not working"
**Problem:** Progress bar stuck at 0%

**Causes:**
- Backend not sending SSE events
- CORS not configured
- Network timeout

**Debug:**
```typescript
// Add logging in useTTSStreaming.ts
logger.info('SSE event received:', data);
```

#### "Audio chunks not playing"
**Problem:** Click play but no sound

**Check:**
1. Backend URL correct in browser
2. Chunk files exist on backend
3. Browser console for 404 errors

**Fix:**
```bash
# Verify chunk exists
curl http://localhost:8000/api/v1/tts/audio/stream/{session_id}/0
```

#### "Build fails with TypeScript errors"
**Solution:**
```bash
# Check for type errors
npm run build

# Common fixes:
# 1. Update type definitions
# 2. Fix import paths
# 3. Remove unused imports
```

### Debug Mode

Enable verbose logging:
```bash
# .env.local
NODE_ENV=development
```

This enables `logger.info()` and `logger.debug()` output.

---

## Contributing Guidelines

### Branch Naming

```
feature/<feature-name>
fix/<bug-description>
refactor/<what-being-refactored>
```

Examples:
- `feature/pdf-support`
- `fix/audio-playback-issue`
- `refactor/state-management`

### Commit Message Format

```
<type>: <description>

[optional body]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `docs`: Documentation
- `style`: Formatting
- `test`: Testing

Examples:
```
feat: add PDF upload support
fix: resolve audio playback timing issue
refactor: extract streaming logic to custom hook
docs: update API integration guide
```

### Pull Request Checklist

- [ ] Code follows project conventions
- [ ] TypeScript types defined for new data
- [ ] No console.log (use logger)
- [ ] Accessibility attributes added
- [ ] Manual testing completed
- [ ] Documentation updated
- [ ] No merge conflicts

### Code Review Focus Areas

1. **Type Safety**: All data properly typed?
2. **Error Handling**: Errors caught and displayed?
3. **Performance**: Unnecessary re-renders?
4. **Accessibility**: Screen reader support?
5. **Security**: No exposed secrets?

---

## Resources

- **Next.js Documentation:** https://nextjs.org/docs
- **TypeScript Handbook:** https://www.typescriptlang.org/docs
- **Tailwind CSS:** https://tailwindcss.com/docs
- **React Patterns:** https://reactpatterns.com

---

**Version:** 2.0
**Last Updated:** 2026-04-04
**Maintained By:** KoTA108 Team
