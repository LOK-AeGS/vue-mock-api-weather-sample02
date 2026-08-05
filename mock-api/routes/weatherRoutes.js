import {
  createHttpError,
  sendJson,
} from '../utils/httpUtils.js'

// 사용자가 전달한 실습 좌표를 기본값으로 사용합니다.
const defaultLatitude = 35.158582
const defaultLongitude = 126.804975

function parseCoordinate(value, defaultValue, minimum, maximum, fieldName) {
  const coordinate = value === null ? defaultValue : Number(value)

  if (!Number.isFinite(coordinate) || coordinate < minimum || coordinate > maximum) {
    throw createHttpError(
      400,
      `${fieldName} 값은 ${minimum}부터 ${maximum} 사이의 숫자여야 합니다.`,
    )
  }

  return coordinate
}

/**
 * GET /api/weather
 *
 * Vue가 OpenWeather를 직접 호출하지 않고 이 라우터를 거치게 합니다.
 * 따라서 OPENWEATHER_API_KEY가 브라우저 소스에 포함되지 않습니다.
 */
export async function handleWeatherRoutes(request, response, url) {
  if (request.method !== 'GET' || url.pathname !== '/api/weather') {
    return false
  }

  const apiKey = process.env.OPENWEATHER_API_KEY

  if (!apiKey) {
    throw createHttpError(
      503,
      '.env 파일에 OPENWEATHER_API_KEY를 설정한 뒤 API 서버를 다시 실행해주세요.',
    )
  }

  const latitude = parseCoordinate(
    url.searchParams.get('lat'),
    defaultLatitude,
    -90,
    90,
    '위도',
  )
  const longitude = parseCoordinate(
    url.searchParams.get('lon'),
    defaultLongitude,
    -180,
    180,
    '경도',
  )

  const openWeatherUrl = new URL(
    'https://api.openweathermap.org/data/2.5/weather',
  )
  openWeatherUrl.searchParams.set('lat', String(latitude))
  openWeatherUrl.searchParams.set('lon', String(longitude))
  openWeatherUrl.searchParams.set('appid', apiKey)
  openWeatherUrl.searchParams.set('units', 'metric')
  openWeatherUrl.searchParams.set('lang', 'kr')

  let openWeatherResponse

  try {
    // Node.js 서버가 외부 OpenWeather API를 대신 호출합니다.
    openWeatherResponse = await fetch(openWeatherUrl)
  } catch {
    throw createHttpError(502, '외부 날씨 API 서버에 연결할 수 없습니다.')
  }

  if (!openWeatherResponse.ok) {
    if (openWeatherResponse.status === 401) {
      throw createHttpError(
        502,
        'OpenWeather API 키가 유효하지 않거나 아직 활성화되지 않았습니다.',
      )
    }

    if (openWeatherResponse.status === 429) {
      throw createHttpError(502, 'OpenWeather API 호출 한도를 초과했습니다.')
    }

    throw createHttpError(
      502,
      `OpenWeather API 요청에 실패했습니다. 상태 코드: ${openWeatherResponse.status}`,
    )
  }

  const weatherData = await openWeatherResponse.json()
  sendJson(response, 200, weatherData)
  return true
}

