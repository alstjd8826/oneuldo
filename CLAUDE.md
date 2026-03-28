# CLAUDE.md - 오늘도 (Oneuldo)

## 프로젝트 개요
RN + Expo 기반 습관 트래커 앱. 1인 개발 사이드 프로젝트.

## 핵심 컨벤션

### 스타일링
- **하드코딩 금지**: padding/margin/gap → `S[20]`, borderRadius → `R.lg`, fontSize → `F['2xl']`, fontWeight → `W.bold`
- **다크모드**: 모든 화면에서 `useTheme()` 사용, `createStyles(t)` 패턴으로 동적 스타일
- **공통 컴포넌트**: `src/components/ui/` (Card, StatCard, Section, MenuItem, ProgressBar)

### 상태 관리
- Zustand + AsyncStorage persist
- Store: habitStore, gamificationStore, notificationStore, healthStore, themeStore

### 파일 구조
- `app/` - Expo Router 페이지
- `src/design/` - 디자인 시스템 (colors, icons, spacing, ThemeContext)
- `src/components/ui/` - 공통 UI 컴포넌트
- `src/store/` - Zustand 스토어
- `src/constants/` - 게이미피케이션, 메시지

### 주의사항
- 습관 색상은 `HabitColors` 객체 배열 (`.value`로 색상값 접근)
- XP 중복 지급 방지: `rewardedToday`에 `habitId_날짜` 조합으로 체크
- `addHabit()`은 생성된 habitId를 반환함 (health rule 연동 시 사용)

## 후속 작업 (예정)
- 다이나믹 앱 아이콘 (듀오링고 스타일, 미접속 시 아이콘 변경)
- 다이나믹 아일랜드 / 라이브 액티비티
- 서버 기반 푸시 알림 (배치 스케줄러)
- 앱 대표 캐릭터 디자인
