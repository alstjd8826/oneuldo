import { useMemo } from 'react';
import { View, Text, StyleSheet, Alert, Switch, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Section, MenuItem } from '../../src/components/ui';
import { useHabitStore } from '../../src/store/habitStore';
import { useGamificationStore } from '../../src/store/gamificationStore';
import { useNotificationStore } from '../../src/store/notificationStore';
import { useHealthStore } from '../../src/store/healthStore';
import { useTheme } from '../../src/design/ThemeContext';
import { useThemeStore } from '../../src/design/ThemeContext';
import { BADGES } from '../../src/constants/gamification';
import { S, R, F, W } from '../../src/design/spacing';
import { LevelBar } from '../../src/components/LevelBar';

type ThemeMode = 'system' | 'light' | 'dark';
const THEME_LABELS: Record<ThemeMode, string> = {
  system: '시스템',
  light: '라이트',
  dark: '다크',
};

const TIME_OPTIONS = [
  { label: '7:00', hour: 7, minute: 0 },
  { label: '8:00', hour: 8, minute: 0 },
  { label: '9:00', hour: 9, minute: 0 },
  { label: '10:00', hour: 10, minute: 0 },
  { label: '12:00', hour: 12, minute: 0 },
  { label: '20:00', hour: 20, minute: 0 },
  { label: '21:00', hour: 21, minute: 0 },
  { label: '22:00', hour: 22, minute: 0 },
];

export default function SettingsScreen() {
  const t = useTheme();
  const habits = useHabitStore((s) => s.habits);
  const logs = useHabitStore((s) => s.logs);
  const { unlockedBadges, stats } = useGamificationStore();
  const { enabled, hour, minute, setEnabled, setTime } = useNotificationStore();
  const { connected, connect } = useHealthStore();
  const { mode, setMode, progressDisplay, setProgressDisplay } = useThemeStore();

  const handleHealthConnect = async () => {
    const success = await connect();
    if (success) {
      Alert.alert('연결 완료', `${Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect'}와 연결되었습니다!`);
    } else {
      Alert.alert('연결 실패', '건강 앱 권한을 확인해주세요.');
    }
  };

  const handleExport = () => {
    Alert.alert('데이터 내보내기', `습관 ${habits.length}개, 기록 ${logs.length}개\n\n(추후 파일 저장 기능 추가 예정)`);
  };

  const handleReset = () => {
    Alert.alert('데이터 초기화', '모든 습관과 기록이 삭제됩니다. 계속하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '초기화', style: 'destructive', onPress: () => useHabitStore.setState({ habits: [], logs: [] }) },
    ]);
  };

  const handleTimeSelect = () => {
    Alert.alert('알림 시간 선택', '매일 알림을 받을 시간을 선택하세요',
      TIME_OPTIONS.map((opt) => ({ text: opt.label, onPress: () => setTime(opt.hour, opt.minute) }))
    );
  };

  const handleThemeSelect = () => {
    Alert.alert('테마 선택', '앱 테마를 선택하세요', [
      { text: '시스템 설정', onPress: () => setMode('system') },
      { text: '라이트', onPress: () => setMode('light') },
      { text: '다크', onPress: () => setMode('dark') },
    ]);
  };

  const handleProgressDisplay = () => {
    Alert.alert('달성률 표시', '홈 화면의 달성률 표시 방식을 선택하세요', [
      { text: '퍼센트 (75%)', onPress: () => setProgressDisplay('percent') },
      { text: '문구 (잘 하고 있어요!)', onPress: () => setProgressDisplay('text') },
    ]);
  };

  const formatTime = (h: number, m: number) =>
    `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

  const s = useMemo(() => createStyles(t), [t]);

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.title}>마이</Text>

        <LevelBar />

        <View style={s.quickStats}>
          <View style={s.quickStatItem}>
            <Text style={s.quickStatValue}>{stats.totalCompleted}</Text>
            <Text style={s.quickStatLabel}>총 완료</Text>
          </View>
          <View style={s.divider} />
          <View style={s.quickStatItem}>
            <Text style={s.quickStatValue}>{stats.perfectDays}</Text>
            <Text style={s.quickStatLabel}>퍼펙트</Text>
          </View>
          <View style={s.divider} />
          <View style={s.quickStatItem}>
            <Text style={s.quickStatValue}>{stats.longestStreak}</Text>
            <Text style={s.quickStatLabel}>최장 연속</Text>
          </View>
        </View>

        <Section title={`뱃지 (${unlockedBadges.length}/${BADGES.length})`}>
          <View style={s.badgeGrid}>
            {BADGES.map((badge) => {
              const unlocked = unlockedBadges.includes(badge.id);
              return (
                <View key={badge.id} style={[s.badgeItem, !unlocked && s.badgeLocked]}>
                  <Text style={s.badgeIcon}>{unlocked ? badge.icon : '🔒'}</Text>
                  <Text
                    style={[s.badgeName, !unlocked && { color: t.border }]}
                    numberOfLines={1}
                  >
                    {badge.name}
                  </Text>
                </View>
              );
            })}
          </View>
        </Section>

        <Section title="알림" compact>
          <MenuItem
            icon="🔔"
            label="매일 알림"
            right={
              <Switch
                value={enabled}
                onValueChange={setEnabled}
                trackColor={{ false: t.border, true: t.primaryLight }}
                thumbColor={enabled ? t.primary : '#f4f3f4'}
              />
            }
          />
          {enabled && (
            <MenuItem icon="🕐" label="알림 시간" value={formatTime(hour, minute)} onPress={handleTimeSelect} />
          )}
        </Section>

        <Section title="건강 연동" compact>
          <MenuItem
            icon={Platform.OS === 'ios' ? '🍎' : '💚'}
            label={Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect'}
            value={connected ? '연결됨' : '연결하기'}
            valueColor={connected ? t.success : undefined}
            onPress={handleHealthConnect}
          />
          {connected && (
            <Text style={s.hint}>
              습관 추가 시 "자동 체크" 유형을 선택하면 걸음수, 수면 등으로 자동 완료됩니다
            </Text>
          )}
        </Section>

        <Section title="앱 설정" compact>
          <MenuItem icon="🎨" label="다크모드" value={THEME_LABELS[mode]} onPress={handleThemeSelect} />
          <MenuItem icon="🔋" label="달성률 표시" value={progressDisplay === 'percent' ? '퍼센트' : '문구'} onPress={handleProgressDisplay} />
          <MenuItem icon="📤" label="데이터 내보내기" onPress={handleExport} />
          <MenuItem icon="🗑️" label="데이터 초기화" labelColor={t.danger} onPress={handleReset} />
        </Section>

        <Section title="정보" compact>
          <MenuItem icon="📱" label="버전 1.0.0" />
        </Section>

        <Text style={s.footer}>오늘도 - 매일 습관을 만들어가요</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: S[20], paddingBottom: S[40] },
    title: { fontSize: F['7xl'], fontWeight: W.extrabold, color: t.text },
    quickStats: {
      flexDirection: 'row', backgroundColor: t.card, borderRadius: R.lg,
      padding: S[16], marginTop: S[16], alignItems: 'center',
      shadowColor: t.shadow, shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05, shadowRadius: S[4], elevation: 2,
    },
    quickStatItem: { flex: 1, alignItems: 'center' },
    quickStatValue: { fontSize: F['5xl'], fontWeight: W.extrabold, color: t.text },
    quickStatLabel: { fontSize: F.sm, color: t.textSecondary, marginTop: S[2] },
    divider: { width: 1, height: S[32], backgroundColor: t.border },
    badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: S[10], justifyContent: 'center' },
    badgeItem: {
      width: 72, alignItems: 'center', backgroundColor: t.card,
      borderRadius: R.md, padding: S[10],
      shadowColor: t.shadow, shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05, shadowRadius: S[4], elevation: 2,
    },
    badgeLocked: { opacity: 0.4 },
    badgeIcon: { fontSize: F['7xl'] },
    badgeName: { fontSize: F.xs, fontWeight: W.semibold, color: t.text, marginTop: S[4], textAlign: 'center' },
    hint: {
      fontSize: F.md, color: t.textSecondary,
      paddingHorizontal: S[4], marginTop: -S[4], marginBottom: S[4], lineHeight: 18,
    },
    footer: { textAlign: 'center', color: t.textSecondary, fontSize: F.base, marginTop: S[40] },
  });
