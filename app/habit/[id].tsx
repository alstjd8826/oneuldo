import { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useHabitStore } from '../../src/store/habitStore';
import { useTheme } from '../../src/design/ThemeContext';
import { S, R, F, W } from '../../src/design/spacing';
import { StatCard, Section } from '../../src/components/ui';

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

function getLast30Days() {
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export default function HabitDetailScreen() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, getStreak, deleteHabit, isCompleted } = useHabitStore();

  const s = useMemo(() => createStyles(t), [t]);

  const habit = habits.find((h) => h.id === id);
  if (!habit) {
    return (
      <SafeAreaView style={s.container}>
        <Text style={s.notFound}>습관을 찾을 수 없습니다</Text>
      </SafeAreaView>
    );
  }

  const streak = getStreak(habit.id);
  const last30 = getLast30Days();
  const scheduledDays = last30.filter((d) => habit.days.includes(new Date(d).getDay()));
  const completedDays = scheduledDays.filter((d) => isCompleted(habit.id, d));
  const rate = scheduledDays.length > 0 ? completedDays.length / scheduledDays.length : 0;

  const handleDelete = () => {
    Alert.alert('습관 삭제', `"${habit.name}" 습관을 삭제하시겠습니까?`, [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => { deleteHabit(habit.id); router.back(); } },
    ]);
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>← 뒤로</Text>
        </Pressable>

        <View style={s.header}>
          <Text style={s.icon}>{habit.icon}</Text>
          <Text style={s.name}>{habit.name}</Text>
          <Text style={s.daysLabel}>{habit.days.map((d) => DAYS[d]).join(', ')}</Text>
        </View>

        <View style={s.statsRow}>
          <StatCard value={`🔥${streak}`} label="현재 연속" />
          <StatCard value={`${Math.round(rate * 100)}%`} label="30일 달성률" />
          <StatCard value={completedDays.length} label="30일 완료" />
        </View>

        <Section title="30일 기록">
          <View style={s.calendarGrid}>
            {last30.map((date) => {
              const isScheduled = habit.days.includes(new Date(date).getDay());
              const done = isCompleted(habit.id, date);
              return (
                <View key={date} style={s.calendarCell}>
                  <View
                    style={[
                      s.calendarDot,
                      !isScheduled && s.calendarDotDisabled,
                      done && { backgroundColor: habit.color || t.primary },
                    ]}
                  />
                  <Text style={s.calendarDate}>{new Date(date).getDate()}</Text>
                </View>
              );
            })}
          </View>
        </Section>

        <Pressable style={s.deleteBtn} onPress={handleDelete}>
          <Text style={s.deleteText}>습관 삭제</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: t.background },
    scroll: { padding: S[20] },
    notFound: { padding: S[40], textAlign: 'center', color: t.textSecondary, fontSize: F['2xl'] },
    backBtn: { marginBottom: S[8] },
    backText: { fontSize: F['2xl'], color: t.primary, fontWeight: W.semibold },
    header: { alignItems: 'center', marginTop: S[16] },
    icon: { fontSize: F['10xl'] },
    name: { fontSize: F['6xl'], fontWeight: W.extrabold, color: t.text, marginTop: S[8] },
    daysLabel: { fontSize: F.lg, color: t.textSecondary, marginTop: S[4] },
    statsRow: { flexDirection: 'row', gap: S[12], marginTop: S[24] },
    calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: S[6] },
    calendarCell: { alignItems: 'center', gap: S[4] },
    calendarDot: { width: S[32], height: S[32], borderRadius: R.sm, backgroundColor: t.border },
    calendarDotDisabled: { opacity: 0.3 },
    calendarDate: { fontSize: F.xs, color: t.textSecondary },
    deleteBtn: { marginTop: S[40], padding: S[16], borderRadius: R.md, backgroundColor: t.dangerLight, alignItems: 'center' },
    deleteText: { color: t.danger, fontSize: F['2xl'], fontWeight: W.bold },
  });
