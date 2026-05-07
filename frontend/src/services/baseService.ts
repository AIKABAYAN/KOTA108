/**
 * Base Axios Service
 * Centralized axios instance with interceptors for all API calls
 */

import axios, { AxiosError } from 'axios'

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'

const baseService = axios.create({
   baseURL: BASE_URL,
   headers: { accept: 'application/json' }
})

// Request interceptor
baseService.interceptors.request.use(
   (config) => {
      return config
   },
   (error: unknown) => {
      if (error instanceof Error) {
         return Promise.reject(new Error(`Request error: ${error.message}`))
      }
      return Promise.reject(new Error('An unknown request error occurred.'))
   }
)

// Response interceptor
baseService.interceptors.response.use(
   (response) => response,
   (error: unknown) => {
      if (error instanceof AxiosError) {
         const status = error.response?.status || 500;
         const data = error.response?.data;
         
         if (data && Object.keys(data).length > 0) {
            return Promise.reject(data);
         }
         
         return Promise.reject({
            status,
            message: error.message || `Server error (${status})`
         });
      }
      return Promise.reject(new Error('An unexpected error occurred.'));
   }
)

export default baseService
