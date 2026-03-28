import { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabitStore } from '../../src/store/habitStore';
import { useTheme } from '../../src/design/ThemeContext';
import { S, R, F, W } from '../../src/design/spacing';
import { StatCard, Section, ProgressBar } from '../../src/components/ui';

function getLast30Days() {
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function getOpacity(rate: number) {
  if (rate === 0) return 0.1;
  if (rate < 0.25) return 0.25;
  if (rate < 0.5) return 0.5;
  if (rate < 0.75) return 0.75;
  return 1;
}

export default function StatsScreen() {
  const t = useTheme();
  const { habits, logs, getStreak, getDayCompletionRate } = useHabitStore();
  const last30 = getLast30Days();

  const bestStreak = habits.reduce((max, h) => {
    const s = getStreak(h.id);
    return s > max ? s : max;
  }, 0);

  const avg30 = last30.reduce((sum, d) => sum + getDayCompletionRate(d), 0) / 30;

  const totalCompleted = last30.reduce((sum, d) => {
    return sum + logs.filter((l) => l.date === d && l.completed).length;
  }, 0);

  const s = useMemo(() => createStyles(t), [t]);

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>기록</Text>

        <View style={s.statsRow}>
          <StatCard value={`🔥${bestStreak}`} label="최장 스트릭" />
          <StatCard value={`${Math.round(avg30 * 100)}%`} label="30일 평균" />
          <StatCard value={`${totalCompleted}`} label="30일 완료" />
        </View>

        <Section title="30일 히트맵">
          <View style={s.heatmap}>
            {last30.map((date) => {
              const rate = getDayCompletionRate(date);
              const d = new Date(date);
              return (
                <View key={date} style={s.heatmapCell}>
                  <View
                    style={[
                      s.heatmapDot,
                      { backgroundColor: t.primary, opacity: getOpacity(rate) },
                    ]}
                  />
                  <Text style={s.heatmapDate}>{d.getDate()}</Text>
                </View>
              );
            })}
          </View>
        </Section>

        <Section title="습관별 달성률">
          {habits.map((habit) => {
            const completed = last30.filter((d) =>
              logs.some((l) => l.habitId === habit.id && l.date === d && l.completed)
            ).length;
            const scheduled = last30.filter((d) => {
              const dow = new Date(d).getDay();
              return habit.days.includes(dow);
            }).length;
            const rate = scheduled > 0 ? completed / scheduled : 0;
            return (
              <View key={habit.id} style={s.habitStat}>
                <View style={s.habitStatHeader}>
                  <Text style={s.habitStatName}>{habit.icon} {habit.name}</Text>
                  <Text style={s.habitStatRate}>{Math.round(rate * 100)}%</Text>
                </View>
                <ProgressBar progress={rate} color={habit.color || t.primary} />
              </View>
            );
          })}
          {habits.length === 0 && (
            <Text style={s.emptyText}>아직 등록된 습관이 없어요</Text>
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: t.background },
    scroll: { padding: S[20], paddingBottom: S[40] },
    title: { fontSize: F['7xl'], fontWeight: W.extrabold, color: t.text },
    statsRow: { flexDirection: 'row', gap: S[12], marginTop: S[20] },
    heatmap: { flexDirection: 'row', flexWrap: 'wrap', gap: S[6] },
    heatmapCell: { alignItems: 'center', gap: S[4] },
    heatmapDot: { width: S[32], height: S[32], borderRadius: R.sm },
    heatmapDate: { fontSize: F.xs, color: t.textSecondary },
    habitStat: { marginBottom: S[16] },
    habitStatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: S[8] },
    habitStatName: { fontSize: F.xl, fontWeight: W.semibold, color: t.text },
    habitStatRate: { fontSize: F.xl, fontWeight: W.bold, color: t.primary },
    emptyText: { fontSize: F.lg, color: t.textSecondary, textAlign: 'center', marginTop: S[20] },
  });
