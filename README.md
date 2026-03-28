# 오늘도 (Oneuldo)

매일 작은 습관을 기록하고 성장하는 습관 트래커 앱

## Features

- **습관 체크** - 탭 한 번으로 오늘의 습관 완료
- **스트릭** - 연속 달성일수 추적
- **통계** - 30일 히트맵, 습관별 달성률
- **게이미피케이션** - 레벨 시스템, XP, 뱃지 12종
- **동기부여 메시지** - 달성률 기반 맞춤 메시지
- **다크모드** - 시스템/라이트/다크 테마 지원
- **위젯** - Android 홈화면 위젯 (dev build)
- **알림** - 매일 알림으로 습관 리마인드
- **Apple Health / Health Connect 연동** (dev build)

## Tech Stack

| 항목 | 기술 |
|------|------|
| Framework | React Native (Expo SDK 52) |
| Router | Expo Router (file-based) |
| State | Zustand + AsyncStorage |
| Animation | React Native Reanimated |
| Language | TypeScript |

## Project Structure

```
app/
├── (tabs)/
│   ├── index.tsx         # 홈 - 오늘의 습관 체크
│   ├── stats.tsx         # 기록 - 히트맵, 달성률
│   └── settings.tsx      # 마이 - 레벨, 뱃지, 설정
└── habit/
    ├── add.tsx           # 습관 추가 (4단계 위저드)
    └── [id].tsx          # 습관 상세

src/
├── components/
│   ├── ui/               # 공통 UI (Card, StatCard, Section, MenuItem, ProgressBar)
│   ├── LevelBar.tsx
│   └── BadgePopup.tsx
├── constants/
│   ├── gamification.ts   # 레벨, 뱃지, XP 시스템
│   └── messages.ts       # 동기부여 메시지
├── design/
│   ├── colors.ts         # 컬러 시스템 (Light/Dark)
│   ├── icons.ts          # 아이콘 시스템
│   ├── spacing.ts        # 스페이싱, 폰트, 그림자
│   └── ThemeContext.tsx   # 테마 Provider
├── store/
│   ├── habitStore.ts     # 습관 & 로그 상태
│   ├── gamificationStore.ts
│   ├── notificationStore.ts
│   └── healthStore.ts
├── types/
│   └── habit.ts
└── widgets/
    ├── HabitWidget.tsx   # Android 위젯 UI
    └── widgetTaskHandler.tsx
```

## Getting Started

```bash
# 의존성 설치
npm install

# Expo Go로 실행
npx expo start -s

# 개발 빌드 (위젯, Health 연동 등 네이티브 기능)
eas build --profile development --platform ios
```

## Design System

- **컬러**: `src/design/colors.ts` - Light/Dark 테마, 습관 컬러 팔레트
- **스페이싱**: `src/design/spacing.ts` - `S[8]`, `R.lg`, `F['2xl']`, `W.bold`
- **아이콘**: `src/design/icons.ts` - 카테고리별 습관 아이콘

## License

MIT
