import { http } from './http.js'

// 실제 axios.get() 호출은 공통 Axios 인스턴스인 http를 통해 실행됩니다.
export const weatherApi = {
  async getCurrentWeather(latitude, longitude) {
    const response = await http.get('/weather', {
      params: {
        lat: latitude,
        lon: longitude,
      },
    })

    // Axios는 fetch와 달리 별도의 response.json() 호출이 필요 없습니다.
    return response.data
  },
}

