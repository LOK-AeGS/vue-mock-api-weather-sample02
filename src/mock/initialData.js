// Node Mock API와 동일한 시작 데이터를 브라우저 Mock에서도 사용합니다.
export const initialProducts = [
  {
    id: 1,
    name: 'Vue 3 실전 가이드',
    category: '도서',
    price: 32000,
    stock: 8,
    description: 'Composition API와 컴포넌트 설계를 다루는 실습서',
  },
  {
    id: 2,
    name: '무선 키보드',
    category: '장비',
    price: 49000,
    stock: 5,
    description: '프런트엔드 개발자를 위한 저소음 무선 키보드',
  },
  {
    id: 3,
    name: '버티컬 마우스',
    category: '장비',
    price: 39000,
    stock: 0,
    description: '손목 부담을 줄이는 인체공학 마우스',
  },
  {
    id: 4,
    name: 'USB-C 허브',
    category: '장비',
    price: 59000,
    stock: 4,
    description: 'HDMI와 USB 포트를 지원하는 7-in-1 허브',
  },
  {
    id: 5,
    name: '웹 접근성 체크리스트',
    category: '도서',
    price: 18000,
    stock: 12,
    description: '실무 UI 접근성 점검 항목을 정리한 핸드북',
  },
]

export const initialPosts = [
  {
    id: 1,
    title: 'Vue 학습을 시작합니다',
    content: 'Composition API부터 차근차근 실습해 봅시다.',
    author: '관리자',
    createdAt: '2026-08-01T09:00:00.000Z',
    updatedAt: '2026-08-01T09:00:00.000Z',
  },
  {
    id: 2,
    title: 'Mock API 활용 방법',
    content: 'Axios로 목록 조회, 등록, 수정, 삭제 요청을 연습합니다.',
    author: 'Vue 강사',
    createdAt: '2026-08-02T10:30:00.000Z',
    updatedAt: '2026-08-02T10:30:00.000Z',
  },
  {
    id: 3,
    title: 'npm run dev:all 안내',
    content: 'Vite 개발 서버와 Node Mock API 서버를 한 명령으로 실행합니다.',
    author: '실습 도우미',
    createdAt: '2026-08-03T13:20:00.000Z',
    updatedAt: '2026-08-03T13:20:00.000Z',
  },
]
