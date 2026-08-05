<script setup>
import { computed, ref } from 'vue'

import { isStaticMockMode } from '@/api/http.js'
import { weatherApi } from '@/api/weatherApi.js'

const emit = defineEmits(['notify'])

const weatherData = ref(null)
const isLoading = ref(false)
const errorMessage = ref('')
const staticMockMode = isStaticMockMode

// 전달받은 예제 코드의 좌표를 기본값으로 사용합니다.
const latitude = ref(35.158582)
const longitude = ref(126.804975)

const weatherDescription = computed(
  () => weatherData.value?.weather?.[0]?.description ?? '-',
)

const handleFetchWeather = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    // 실행 모드에 따라 Node API 또는 브라우저 Adapter가 이 요청을 처리합니다.
    const data = await weatherApi.getCurrentWeather(
      latitude.value,
      longitude.value,
    )

    console.log('Mock API가 전달한 핵심 날씨 데이터(JSON):', data)
    weatherData.value = data
    emit('notify', {
      type: 'success',
      message: data.mocked
        ? '외부 API 연결이 원활하지 않아 데모 날씨 데이터를 표시합니다.'
        : '실시간 날씨 데이터를 가져왔습니다.',
    })
  } catch (error) {
    console.error('날씨 통신 중 오류가 발생했습니다:', error)
    errorMessage.value = error.message
    emit('notify', { type: 'error', message: error.message })
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <section class="weather-layout">
    <article class="panel weather-control-panel">
      <div class="panel__heading">
        <div>
          <span class="method-badge method-badge--get">GET</span>
          <h2>실시간 날씨 조회</h2>
        </div>
      </div>

      <p class="weather-intro">
        <template v-if="staticMockMode">
          Vue의 Axios 요청을 브라우저 Adapter가 처리하고 Open-Meteo의 현재 날씨 데이터를 가져옵니다.
        </template>
        <template v-else>
          Vue의 Axios 요청이 로컬 Mock API를 거쳐 OpenWeather의 현재 날씨 데이터를 가져옵니다.
        </template>
      </p>

      <div class="coordinate-grid">
        <label class="field">
          <span>위도(latitude)</span>
          <input v-model.number="latitude" type="number" min="-90" max="90" step="0.000001" />
        </label>
        <label class="field">
          <span>경도(longitude)</span>
          <input v-model.number="longitude" type="number" min="-180" max="180" step="0.000001" />
        </label>
      </div>

      <button
        class="button button--primary button--wide"
        :disabled="isLoading"
        @click="handleFetchWeather"
      >
        <span v-if="isLoading" class="spinner spinner--button"></span>
        {{ isLoading ? '데이터 로딩 중…' : '실시간 날씨 데이터 가져오기' }}
      </button>

      <div class="weather-flow">
        <template v-if="staticMockMode">
          <code>GitHub Pages</code>
          <span>→ Axios Adapter →</span>
          <code>Open-Meteo</code>
        </template>
        <template v-else>
          <code>Vue :5173</code>
          <span>→ Axios →</span>
          <code>Mock API :3001</code>
          <span>→ fetch →</span>
          <code>OpenWeather</code>
        </template>
      </div>
    </article>

    <article class="panel weather-result-panel" aria-live="polite">
      <div v-if="isLoading" class="empty-state weather-empty">
        <span class="spinner"></span>
        날씨 API 응답을 기다리는 중입니다.
      </div>

      <div v-else-if="weatherData" class="weather-card">
        <div class="weather-card__header">
          <div>
            <span class="weather-card__label">
              {{ weatherData.mocked ? 'DEMO WEATHER' : 'CURRENT WEATHER' }}
            </span>
            <h2>{{ weatherData.name || '이름 없는 위치' }}</h2>
            <p>{{ weatherDescription }}</p>
          </div>
          <strong>{{ Math.round(weatherData.main.temp) }}<small>°C</small></strong>
        </div>

        <div class="weather-metrics">
          <div>
            <span>체감 온도</span>
            <strong>{{ weatherData.main.feels_like }}°C</strong>
          </div>
          <div>
            <span>습도</span>
            <strong>{{ weatherData.main.humidity }}%</strong>
          </div>
          <div>
            <span>풍속</span>
            <strong>{{ weatherData.wind?.speed ?? 0 }} m/s</strong>
          </div>
          <div>
            <span>기압</span>
            <strong>{{ weatherData.main.pressure }} hPa</strong>
          </div>
        </div>

        <details class="weather-json">
          <summary>{{ weatherData.source || '날씨' }} JSON 확인</summary>
          <pre>{{ JSON.stringify(weatherData, null, 2) }}</pre>
        </details>
      </div>

      <div v-else class="empty-state weather-empty">
        <div>
          <strong>아직 가져온 날씨 데이터가 없습니다.</strong>
          <p>좌표를 확인하고 왼쪽 버튼을 눌러 통신을 시작하세요.</p>
          <p v-if="errorMessage" class="weather-error">{{ errorMessage }}</p>
        </div>
      </div>
    </article>
  </section>
</template>
