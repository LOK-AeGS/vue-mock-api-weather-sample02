import { initialPosts, initialProducts } from '../mock/initialData.js'

const storageKey = 'vue-mock-api-weather-sample:v2'
const defaultLatitude = 35.158582
const defaultLongitude = 126.804975

let memoryState = createInitialState()

function clone(value) {
  return structuredClone(value)
}

function createInitialState() {
  return {
    version: 2,
    products: clone(initialProducts),
    posts: clone(initialPosts),
  }
}

function getStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function isValidState(value) {
  return (
    value &&
    value.version === 2 &&
    Array.isArray(value.products) &&
    Array.isArray(value.posts)
  )
}

function readState() {
  const storage = getStorage()
  if (!storage) return clone(memoryState)

  try {
    const saved = JSON.parse(storage.getItem(storageKey))
    if (isValidState(saved)) {
      memoryState = clone(saved)
      return saved
    }
  } catch {
    // 손상된 저장 데이터는 아래 초기 상태로 교체합니다.
  }

  const initialState = createInitialState()
  writeState(initialState)
  return initialState
}

function writeState(state) {
  memoryState = clone(state)
  const storage = getStorage()

  if (storage) {
    try {
      storage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // 저장 공간을 사용할 수 없어도 현재 탭의 메모리 상태로 계속 동작합니다.
    }
  }
}

function statusText(status) {
  return (
    {
      200: 'OK',
      201: 'Created',
      204: 'No Content',
      400: 'Bad Request',
      404: 'Not Found',
      500: 'Internal Server Error',
    }[status] ?? 'OK'
  )
}

function response(config, status, data) {
  return {
    data,
    status,
    statusText: statusText(status),
    headers: {
      'content-type': 'application/json',
      'x-mock-runtime': 'browser',
    },
    config,
    request: null,
  }
}

function reject(config, status, message) {
  const error = new Error(message)
  error.config = config
  error.response = response(config, status, { message })
  return Promise.reject(error)
}

function parseBody(config) {
  if (config.data == null || config.data === '') return {}
  if (typeof config.data === 'object') return config.data

  try {
    return JSON.parse(config.data)
  } catch {
    return null
  }
}

function createRequestUrl(config) {
  const url = new URL(config.url ?? '/', 'https://browser-mock.invalid')
  const params = config.params

  if (params instanceof URLSearchParams) {
    for (const [key, value] of params.entries()) {
      url.searchParams.set(key, value)
    }
  } else if (params && typeof params === 'object') {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url
}

async function waitForDelay(url) {
  const requested = Number(url.searchParams.get('delay') ?? 0)
  const delay = Number.isFinite(requested)
    ? Math.min(Math.max(requested, 0), 3000)
    : 0

  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay))
  }
}

function nextId(items) {
  return items.length === 0
    ? 1
    : Math.max(...items.map((item) => Number(item.id) || 0)) + 1
}

function validateProduct(input, partial = false) {
  const errors = []

  if (!partial || Object.hasOwn(input, 'name')) {
    if (typeof input.name !== 'string' || !input.name.trim()) {
      errors.push('상품명은 필수입니다.')
    }
  }

  if (!partial || Object.hasOwn(input, 'price')) {
    if (
      input.price === '' ||
      !Number.isFinite(Number(input.price)) ||
      Number(input.price) < 0
    ) {
      errors.push('가격은 0 이상의 숫자여야 합니다.')
    }
  }

  if (!partial || Object.hasOwn(input, 'stock')) {
    if (
      input.stock === '' ||
      !Number.isInteger(Number(input.stock)) ||
      Number(input.stock) < 0
    ) {
      errors.push('재고는 0 이상의 정수여야 합니다.')
    }
  }

  if (Object.hasOwn(input, 'category') && typeof input.category !== 'string') {
    errors.push('카테고리는 문자열이어야 합니다.')
  }

  if (
    Object.hasOwn(input, 'description') &&
    typeof input.description !== 'string'
  ) {
    errors.push('상품 설명은 문자열이어야 합니다.')
  }

  return errors
}

function normalizeProduct(input, partial = false) {
  const normalized = {}
  const fields = ['name', 'category', 'price', 'stock', 'description']

  for (const field of fields) {
    if (!Object.hasOwn(input, field)) continue

    if (field === 'price' || field === 'stock') {
      normalized[field] = Number(input[field])
    } else if (field === 'name') {
      normalized[field] = input[field].trim()
    } else {
      normalized[field] = input[field]
    }
  }

  if (!partial) {
    normalized.category = normalized.category?.trim() || '기타'
    normalized.description = normalized.description ?? ''
  }

  return normalized
}

function validatePost(input, partial = false) {
  const errors = []

  if (!partial || Object.hasOwn(input, 'title')) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      errors.push('게시글 제목은 필수입니다.')
    }
  }

  for (const field of ['content', 'author']) {
    if (Object.hasOwn(input, field) && typeof input[field] !== 'string') {
      errors.push(`${field === 'content' ? '내용' : '작성자'}은 문자열이어야 합니다.`)
    }
  }

  return errors
}

function normalizePost(input, partial = false) {
  const normalized = {}

  for (const field of ['title', 'content', 'author']) {
    if (Object.hasOwn(input, field)) {
      normalized[field] = input[field].trim()
    }
  }

  if (!partial) {
    normalized.content = normalized.content ?? ''
    normalized.author = normalized.author || '익명'
  }

  return normalized
}

function parseCoordinate(value, defaultValue, minimum, maximum, fieldName) {
  const coordinate = value === null ? defaultValue : Number(value)

  if (
    !Number.isFinite(coordinate) ||
    coordinate < minimum ||
    coordinate > maximum
  ) {
    throw new Error(
      `${fieldName} 값은 ${minimum}부터 ${maximum} 사이의 숫자여야 합니다.`,
    )
  }

  return coordinate
}

const weatherDescriptions = {
  0: '맑음',
  1: '대체로 맑음',
  2: '부분적으로 흐림',
  3: '흐림',
  45: '안개',
  48: '서리 안개',
  51: '약한 이슬비',
  53: '이슬비',
  55: '강한 이슬비',
  61: '약한 비',
  63: '비',
  65: '강한 비',
  71: '약한 눈',
  73: '눈',
  75: '강한 눈',
  80: '약한 소나기',
  81: '소나기',
  82: '강한 소나기',
  95: '뇌우',
  96: '우박을 동반한 뇌우',
  99: '강한 우박을 동반한 뇌우',
}

function mapWeather(latitude, longitude, data) {
  const current = data.current
  const code = Number(current.weather_code)

  return {
    coord: { lat: latitude, lon: longitude },
    weather: [
      {
        id: code,
        main: weatherDescriptions[code] ?? '날씨 정보',
        description: weatherDescriptions[code] ?? `날씨 코드 ${code}`,
      },
    ],
    main: {
      temp: current.temperature_2m,
      feels_like: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      pressure: current.surface_pressure,
    },
    wind: { speed: current.wind_speed_10m },
    dt: Math.floor(new Date(current.time).getTime() / 1000),
    name: `위도 ${latitude.toFixed(3)} · 경도 ${longitude.toFixed(3)}`,
    timezone: data.timezone,
    source: 'Open-Meteo',
    mocked: false,
  }
}

function createFallbackWeather(latitude, longitude) {
  return {
    coord: { lat: latitude, lon: longitude },
    weather: [
      {
        id: 0,
        main: '데모 날씨',
        description: '외부 통신 실패용 정적 데모 데이터',
      },
    ],
    main: {
      temp: 21.5,
      feels_like: 20.9,
      humidity: 55,
      pressure: 1013,
    },
    wind: { speed: 2.1 },
    dt: Math.floor(Date.now() / 1000),
    name: `위도 ${latitude.toFixed(3)} · 경도 ${longitude.toFixed(3)}`,
    timezone: 'Asia/Seoul',
    source: '정적 데모 데이터',
    mocked: true,
  }
}

async function getWeather(latitude, longitude) {
  const apiUrl = new URL('https://api.open-meteo.com/v1/forecast')
  apiUrl.searchParams.set('latitude', String(latitude))
  apiUrl.searchParams.set('longitude', String(longitude))
  apiUrl.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'weather_code',
      'surface_pressure',
      'wind_speed_10m',
    ].join(','),
  )
  apiUrl.searchParams.set('temperature_unit', 'celsius')
  apiUrl.searchParams.set('wind_speed_unit', 'ms')
  apiUrl.searchParams.set('timezone', 'auto')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4500)

  try {
    const result = await fetch(apiUrl, { signal: controller.signal })
    if (!result.ok) return createFallbackWeather(latitude, longitude)

    const data = await result.json()
    if (!data.current) return createFallbackWeather(latitude, longitude)

    return mapWeather(latitude, longitude, data)
  } catch {
    return createFallbackWeather(latitude, longitude)
  } finally {
    clearTimeout(timer)
  }
}

async function handleSystem(config, method, pathname) {
  if (method === 'GET' && pathname === '/health') {
    const state = readState()
    return response(config, 200, {
      status: 'ok',
      productCount: state.products.length,
      postCount: state.posts.length,
      weatherConfigured: true,
      runtime: 'browser',
      storage: getStorage() ? 'localStorage' : 'memory',
      weatherProvider: 'Open-Meteo',
    })
  }

  if (method === 'POST' && pathname === '/reset') {
    const state = createInitialState()
    writeState(state)
    return response(config, 200, {
      message: '브라우저 Mock 데이터가 초기화되었습니다.',
      productCount: state.products.length,
      postCount: state.posts.length,
    })
  }

  return null
}

async function handleProducts(config, method, pathname, url) {
  const state = readState()
  const itemMatch = pathname.match(/^\/products\/(\d+)$/)

  if (method === 'GET' && pathname === '/products') {
    const query = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const category = url.searchParams.get('category') ?? '전체'
    const onlyAvailable = url.searchParams.get('available') === 'true'
    const products = state.products.filter((product) => {
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      const matchesCategory =
        category === '전체' || product.category === category
      const matchesAvailability = !onlyAvailable || product.stock > 0
      return matchesQuery && matchesCategory && matchesAvailability
    })

    return response(config, 200, products)
  }

  if (method === 'GET' && itemMatch) {
    const product = state.products.find(
      (item) => item.id === Number(itemMatch[1]),
    )
    return product
      ? response(config, 200, product)
      : reject(config, 404, '상품을 찾을 수 없습니다.')
  }

  if (method === 'POST' && pathname === '/products') {
    const body = parseBody(config)
    if (!body) return reject(config, 400, 'JSON 요청 형식이 올바르지 않습니다.')

    const errors = validateProduct(body)
    if (errors.length > 0) return reject(config, 400, errors.join(' '))

    const product = {
      id: nextId(state.products),
      ...normalizeProduct(body),
    }
    state.products.push(product)
    writeState(state)
    return response(config, 201, product)
  }

  if (method === 'PATCH' && itemMatch) {
    const product = state.products.find(
      (item) => item.id === Number(itemMatch[1]),
    )
    if (!product) return reject(config, 404, '수정할 상품을 찾을 수 없습니다.')

    const body = parseBody(config)
    if (!body) return reject(config, 400, 'JSON 요청 형식이 올바르지 않습니다.')

    const errors = validateProduct(body, true)
    if (errors.length > 0) return reject(config, 400, errors.join(' '))

    Object.assign(product, normalizeProduct(body, true))
    writeState(state)
    return response(config, 200, product)
  }

  if (method === 'DELETE' && itemMatch) {
    const index = state.products.findIndex(
      (item) => item.id === Number(itemMatch[1]),
    )
    if (index === -1) return reject(config, 404, '삭제할 상품을 찾을 수 없습니다.')

    const [deletedProduct] = state.products.splice(index, 1)
    writeState(state)
    return response(config, 200, deletedProduct)
  }

  return null
}

async function handlePosts(config, method, pathname, url) {
  const state = readState()
  const itemMatch = pathname.match(/^\/posts\/(\d+)$/)

  if (method === 'GET' && pathname === '/posts') {
    const query = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const posts = state.posts
      .filter((post) => {
        return (
          !query ||
          post.title.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query)
        )
      })
      .toSorted((first, second) => second.id - first.id)

    return response(config, 200, posts)
  }

  if (method === 'GET' && itemMatch) {
    const post = state.posts.find((item) => item.id === Number(itemMatch[1]))
    return post
      ? response(config, 200, post)
      : reject(config, 404, '게시글을 찾을 수 없습니다.')
  }

  if (method === 'POST' && pathname === '/posts') {
    const body = parseBody(config)
    if (!body) return reject(config, 400, 'JSON 요청 형식이 올바르지 않습니다.')

    const errors = validatePost(body)
    if (errors.length > 0) return reject(config, 400, errors.join(' '))

    const now = new Date().toISOString()
    const post = {
      id: nextId(state.posts),
      ...normalizePost(body),
      createdAt: now,
      updatedAt: now,
    }
    state.posts.push(post)
    writeState(state)
    return response(config, 201, post)
  }

  if (method === 'PATCH' && itemMatch) {
    const post = state.posts.find((item) => item.id === Number(itemMatch[1]))
    if (!post) return reject(config, 404, '수정할 게시글을 찾을 수 없습니다.')

    const body = parseBody(config)
    if (!body) return reject(config, 400, 'JSON 요청 형식이 올바르지 않습니다.')

    const errors = validatePost(body, true)
    if (errors.length > 0) return reject(config, 400, errors.join(' '))

    Object.assign(post, normalizePost(body, true), {
      updatedAt: new Date().toISOString(),
    })
    writeState(state)
    return response(config, 200, post)
  }

  if (method === 'DELETE' && itemMatch) {
    const index = state.posts.findIndex(
      (item) => item.id === Number(itemMatch[1]),
    )
    if (index === -1) return reject(config, 404, '삭제할 게시글을 찾을 수 없습니다.')

    const [deletedPost] = state.posts.splice(index, 1)
    writeState(state)
    return response(config, 200, deletedPost)
  }

  return null
}

async function handleWeather(config, method, pathname, url) {
  if (method !== 'GET' || pathname !== '/weather') return null

  try {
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
    return response(config, 200, await getWeather(latitude, longitude))
  } catch (error) {
    return reject(config, 400, error.message)
  }
}

export async function staticMockAdapter(config) {
  const method = (config.method ?? 'get').toUpperCase()
  const url = createRequestUrl(config)
  const pathname = url.pathname.replace(/^\/api(?=\/|$)/, '') || '/'

  await waitForDelay(url)

  const handlers = [
    () => handleSystem(config, method, pathname),
    () => handleProducts(config, method, pathname, url),
    () => handlePosts(config, method, pathname, url),
    () => handleWeather(config, method, pathname, url),
  ]

  for (const handle of handlers) {
    const result = await handle()
    if (result) return result
  }

  return reject(config, 404, '존재하지 않는 브라우저 Mock API 경로입니다.')
}
