<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { isStaticMockMode } from '@/api/http.js'
import { systemApi } from '@/api/systemApi.js'
import PostManager from '@/components/PostManager.vue'
import ProductManager from '@/components/ProductManager.vue'
import StatusBanner from '@/components/StatusBanner.vue'
import WeatherManager from '@/components/WeatherManager.vue'

// 현재 선택된 실습 영역입니다. 화면 전환에는 단순한 조건부 렌더링을 사용합니다.
const activeTab = ref('products')
const health = ref(null)
const isChecking = ref(false)
const isResetting = ref(false)
const refreshKey = ref(0)
const notice = ref(null)
const staticMockMode = isStaticMockMode

let noticeTimer

function showNotice(payload) {
  notice.value = payload
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = null
  }, 3500)
}

async function checkHealth() {
  isChecking.value = true
  try {
    health.value = await systemApi.getHealth()
  } catch (error) {
    health.value = null
    showNotice({ type: 'error', message: error.message })
  } finally {
    isChecking.value = false
  }
}

async function resetAllData() {
  const accepted = window.confirm('상품과 게시글 데이터를 처음 상태로 되돌릴까요?')
  if (!accepted) return

  isResetting.value = true
  try {
    const result = await systemApi.reset()
    refreshKey.value += 1
    await checkHealth()
    showNotice({ type: 'success', message: result.message })
  } catch (error) {
    showNotice({ type: 'error', message: error.message })
  } finally {
    isResetting.value = false
  }
}

// 화면이 처음 열리면 현재 실행 모드의 API가 정상인지 확인합니다.
onMounted(checkHealth)
onBeforeUnmount(() => clearTimeout(noticeTimer))
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero__eyebrow">
        VUE 3 · AXIOS · {{ staticMockMode ? 'BROWSER MOCK' : 'NODE HTTP' }}
      </div>
      <div class="hero__body">
        <div>
          <h1>Mock API 실습실</h1>
          <p>
            상품·게시글 CRUD와 실시간 날씨 조회를 실행하며 Vue의 비동기 통신 흐름을 익혀보세요.
          </p>
        </div>

        <div class="server-card" aria-live="polite">
          <span
            class="server-card__indicator"
            :class="{ 'server-card__indicator--online': health }"
          ></span>
          <div>
            <strong>
              {{
                health
                  ? staticMockMode
                    ? '브라우저 Mock 연결됨'
                    : 'Node API 연결됨'
                  : 'API 연결 확인 필요'
              }}
            </strong>
            <small v-if="health">
              상품 {{ health.productCount }}개 · 게시글 {{ health.postCount }}개 ·
              {{
                staticMockMode
                  ? `${health.weatherProvider} 연동`
                  : health.weatherConfigured
                    ? '날씨 API 설정됨'
                    : '날씨 키 설정 필요'
              }}
            </small>
            <small v-else>{{ staticMockMode ? '브라우저 내부 초기화 중' : 'localhost:3001' }}</small>
          </div>
          <button class="button button--ghost button--small" :disabled="isChecking" @click="checkHealth">
            {{ isChecking ? '확인 중' : '다시 확인' }}
          </button>
        </div>
      </div>
    </header>

    <main class="workspace">
      <div class="toolbar">
        <nav class="tabs" aria-label="API 실습 선택">
          <button
            class="tabs__button"
            :class="{ 'tabs__button--active': activeTab === 'products' }"
            @click="activeTab = 'products'"
          >
            상품 API
          </button>
          <button
            class="tabs__button"
            :class="{ 'tabs__button--active': activeTab === 'posts' }"
            @click="activeTab = 'posts'"
          >
            게시글 API
          </button>
          <button
            class="tabs__button"
            :class="{ 'tabs__button--active': activeTab === 'weather' }"
            @click="activeTab = 'weather'"
          >
            날씨 API
          </button>
        </nav>

        <button
          v-if="activeTab !== 'weather'"
          class="button button--danger-soft"
          :disabled="isResetting"
          @click="resetAllData"
        >
          {{ isResetting ? '초기화 중…' : 'Mock 데이터 초기화' }}
        </button>
        <span v-else class="live-api-chip">
          {{ staticMockMode ? 'Open-Meteo · 브라우저 Mock' : '실시간 외부 API 연동' }}
        </span>
      </div>

      <Transition name="notice">
        <StatusBanner v-if="notice" :type="notice.type" :message="notice.message" />
      </Transition>

      <!-- 탭을 이동할 때 각 관리 컴포넌트가 자신의 API 목록을 새로 불러옵니다. -->
      <ProductManager
        v-if="activeTab === 'products'"
        :refresh-key="refreshKey"
        @notify="showNotice"
        @changed="checkHealth"
      />
      <PostManager
        v-else-if="activeTab === 'posts'"
        :refresh-key="refreshKey"
        @notify="showNotice"
        @changed="checkHealth"
      />
      <WeatherManager v-else @notify="showNotice" />
    </main>

    <footer class="page-footer">
      <template v-if="staticMockMode">
        <code>GitHub Pages</code>
        <span>→ Axios Adapter →</span>
        <code>localStorage</code>
        <span>+</span>
        <code>Open-Meteo</code>
      </template>
      <template v-else>
        <code>Vue :5173</code>
        <span>→ Axios 요청 →</span>
        <code>Mock API :3001</code>
        <span>→</span>
        <code>OpenWeather</code>
      </template>
    </footer>
  </div>
</template>
