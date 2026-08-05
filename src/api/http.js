import axios from 'axios'
import { staticMockAdapter } from './staticMockAdapter.js'

// Pages 빌드에서는 서버 대신 브라우저용 Axios Adapter를 사용합니다.
// 로컬 개발 환경은 기존 Node.js Mock API를 그대로 사용할 수 있습니다.
export const isStaticMockMode =
  import.meta.env.VITE_API_MODE === 'static' ||
  (import.meta.env.PROD && import.meta.env.VITE_API_MODE !== 'server')

const baseURL = isStaticMockMode
  ? '/api'
  : import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

export const http = axios.create({
  baseURL,
  timeout: isStaticMockMode ? 6000 : 5000,
  ...(isStaticMockMode ? { adapter: staticMockAdapter } : {}),
  headers: {
    'Content-Type': 'application/json',
    'X-Lab-Client': 'vue-mock-api-sample',
  },
})

// 모든 API 오류를 화면에서 사용하기 쉬운 Error 객체로 통일합니다.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'API 응답 시간이 초과되었습니다.'
        : isStaticMockMode
          ? '브라우저 Mock API를 초기화할 수 없습니다.'
          : 'API 서버에 연결할 수 없습니다. npm run dev:all 실행 여부를 확인하세요.')

    return Promise.reject(new Error(message))
  },
)
