# ============================================================================
# FRONTEND DOCKERFILE - KoTA108 TTS
# ============================================================================
# Node.js 20 Alpine - Image kecil, performa cepat
# ============================================================================

FROM node:20-alpine

# Install dependencies sistem yang diperlukan (untuk Alpine)
RUN apk add --no-cache libc6-compat

WORKDIR /app

# ============================================================================
# OPTIMIZED CACHING - Install dependencies dulu
# ============================================================================
# Copy package files dulu agar npm install di-cache
# Jika package tidak berubah, layer ini tidak akan di-rebuild
COPY package*.json ./

# Install dependencies (legacy-peer-deps untuk kompatibilitas Next.js 14)
RUN npm install --legacy-peer-deps

# ============================================================================
# COPY SOURCE CODE
# ============================================================================
COPY . .

# Expose port Next.js default
EXPOSE 3000

# Jalankan Next.js development server
CMD ["npm", "run", "dev"]