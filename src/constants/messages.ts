export const motivationMessages = {
  streak3: '3일 연속 달성! 좋은 습관이 만들어지고 있어요 🔥',
  streak7: '일주일 연속! 대단해요, 이제 습관이 되어가고 있어요 💪',
  streak14: '2주 연속! 당신의 의지력은 정말 대단합니다 🌟',
  streak30: '한 달 연속! 이건 진짜 습관이에요 🏆',
  streak100: '100일 돌파! 전설이 되셨네요 👑',
  allDone: '오늘 할 일 모두 완료! 완벽한 하루예요 ✨',
  halfDone: '절반 달성! 나머지도 화이팅 💪',
  mondaySlump: '월요일은 시작이 반! 오늘도 화이팅 🚀',
  weekend: '주말에도 습관을 지키는 당신, 멋져요 🎉',
  default: '오늘도 한 걸음 더! 꾸준함이 답이에요 🌱',
} as const;

export function getProgressText(rate: number): string {
  if (rate <= 0) return '오늘의 첫 체크를 기다리는 중';
  if (rate <= 0.25) return '좋은 출발이에요!';
  if (rate <= 0.5) return '잘 하고 있어요!';
  if (rate <= 0.75) return '오늘 꽤 잘하고 있어요';
  if (rate < 1) return '거의 완벽한 하루!';
  return '전부 해냈어요!';
}

export function getMotivationMessage(streak: number, completionRate: number, dayOfWeek: number): string {
  if (streak >= 100) return motivationMessages.streak100;
  if (streak >= 30) return motivationMessages.streak30;
  if (streak >= 14) return motivationMessages.streak14;
  if (streak >= 7) return motivationMessages.streak7;
  if (streak >= 3) return motivationMessages.streak3;
  if (completionRate >= 1) return motivationMessages.allDone;
  if (completionRate >= 0.5) return motivationMessages.halfDone;
  if (dayOfWeek === 1) return motivationMessages.mondaySlump;
  if (dayOfWeek === 0 || dayOfWeek === 6) return motivationMessages.weekend;
  return motivationMessages.default;
}
