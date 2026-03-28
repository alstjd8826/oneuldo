import { useMemo, useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  FadeIn,
} from 'react-native-reanimated';
import { useHabitStore } from '../../src/store/habitStore';
import { useGamificationStore } from '../../src/store/gamificationStore';
import { useTheme } from '../../src/design/ThemeContext';
import { S, R, F, W } from '../../src/design/spacing';
import { getMotivationMessage, getProgressText } from '../../src/constants/messages';
import { useThemeStore } from '../../src/design/ThemeContext';
import { BadgePopup } from '../../src/components/BadgePopup';
import { ProgressBar } from '../../src/components/ui';

const getToday = () => new Date().toISOString().split('T')[0];
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

function formatDate(date: Date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dayName = DAYS[date.getDay()];
  return `${month}월 ${day}일 ${dayName}요일`;
}

function NewHabitHighlight({ children, ready }: { children: React.ReactNode; ready: boolean }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!ready) return;
    // 1 → 0.92로 줄어들고 → 2초 유지 → 1로 복귀
    scale.value = withSequence(
      withTiming(0.92, { duration: 300 }),
      withDelay(1000, withTiming(1, { duration: 300 })),
    );
  }, [ready]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

export default function HomeScreen() {
  const t = useTheme();
  const router = useRouter();
  const { habits, toggleLog, isCompleted, getStreak, getTodayHabits, getDayCompletionRate } =
    useHabitStore();
  const { onHabitComplete } = useGamificationStore();
  const progressDisplay = useThemeStore((s) => s.progressDisplay);

  const today = getToday();
  const todayHabits = getTodayHabits();
  const dayOfWeek = new Date().getDay();
  const offDayHabits = habits.filter((h) => !h.days.includes(dayOfWeek));
  const completionRate = getDayCompletionRate(today);

  const scrollRef = useRef<ScrollView>(null);
  const prevCount = useRef(habits.length);
  const [newHabitId, setNewHabitId] = useState<string | null>(null);
  const [animReady, setAnimReady] = useState(false);
  const habitPositions = useRef<Record<string, number>>({});

  useEffect(() => {
    if (habits.length > prevCount.current) {
      const newest = habits[habits.length - 1];
      setNewHabitId(newest.id);
      setAnimReady(false);

      // 스크롤 후 애니메이션 시작
      setTimeout(() => {
        const y = habitPositions.current[newest.id];
        if (y != null && scrollRef.current) {
          scrollRef.current.scrollTo({ y: y - S[100], animated: true });
        }
        // 스크롤 애니메이션 완료 대기 후 ready
        setTimeout(() => setAnimReady(true), 500);
      }, 300);

      const timer = setTimeout(() => setNewHabitId(null), 5000);
      prevCount.current = habits.length;
      return () => clearTimeout(timer);
    }
    prevCount.current = habits.length;
  }, [habits.length]);

  const maxStreak = todayHabits.reduce((max, h) => {
    const s = getStreak(h.id);
    return s > max ? s : max;
  }, 0);

  const message = getMotivationMessage(maxStreak, completionRate, dayOfWeek);

  const s = useMemo(() => createStyles(t), [t]);

  const scrollContentRef = useRef<View>(null);

  const handleLayout = useCallback((habitId: string) => (e: LayoutChangeEvent) => {
    const target = e.nativeEvent.target;
    if (scrollContentRef.current) {
      (e.target as any).measureLayout(
        scrollContentRef.current,
        (_x: number, y: number) => {
          habitPositions.current[habitId] = y;
        },
        () => {
          habitPositions.current[habitId] = e.nativeEvent.layout.y;
        },
      );
    }
  }, []);

  const renderHabitItem = (habit: typeof habits[0], isOffDay: boolean) => {
    const completed = !isOffDay && isCompleted(habit.id, today);
    const streak = !isOffDay ? getStreak(habit.id) : 0;
    const isNew = newHabitId === habit.id;

    const item = (
      <Pressable
        style={[
          s.habitItem,
          completed && s.habitItemDone,
          isOffDay && s.habitItemOff,
        ]}
        onPress={isOffDay ? undefined : () => {
          const wasCompleted = isCompleted(habit.id, today);
          toggleLog(habit.id, today);
          if (!wasCompleted) {
            const newRate = getDayCompletionRate(today);
            const currentStreak = getStreak(habit.id);
            onHabitComplete(habit.id, newRate >= 1, currentStreak + 1);
          }
        }}
        onLongPress={() => router.push(`/habit/${habit.id}`)}
      >
        <View style={s.habitLeft}>
          <Text style={[s.habitIcon, isOffDay && { opacity: 0.4 }]}>{habit.icon}</Text>
          {isOffDay ? (
            <View>
              <Text style={[s.habitName, { color: t.textSecondary }]}>{habit.name}</Text>
              <Text style={s.offDayDays}>{habit.days.map((d) => DAYS[d]).join(', ')}</Text>
            </View>
          ) : (
            <Text style={[s.habitName, completed && s.habitNameDone]}>{habit.name}</Text>
          )}
        </View>
        {!isOffDay && (
          <View style={s.habitRight}>
            {streak > 0 && <Text style={s.streak}>🔥{streak}</Text>}
            <View style={[s.checkbox, completed && { backgroundColor: habit.color || t.primary }]}>
              {completed && <Text style={s.checkmark}>✓</Text>}
            </View>
          </View>
        )}
      </Pressable>
    );

    return (
      <View key={habit.id} onLayout={handleLayout(habit.id)}>
        {isNew ? <NewHabitHighlight ready={animReady}>{item}</NewHabitHighlight> : item}
      </View>
    );
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView ref={scrollRef} contentContainerStyle={s.scroll}>
        <View ref={scrollContentRef} collapsable={false}>
        <Text style={s.title}>오늘도</Text>
        <Text style={s.date}>{formatDate(new Date())}</Text>

        {habits.length > 0 && (
          <View style={s.progressBar}>
            <ProgressBar progress={completionRate} />
            <Text style={s.progressText}>
              {progressDisplay === 'percent'
                ? `${Math.round(completionRate * 100)}% 달성`
                : getProgressText(completionRate)}
            </Text>
          </View>
        )}

        {habits.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>📝</Text>
            <Text style={s.emptyText}>아직 비어있어요, 하나 만들어볼까요?</Text>
          </View>
        ) : (
          <View style={s.habitList}>
            {todayHabits.map((h) => renderHabitItem(h, false))}
          </View>
        )}

        {habits.length > 0 && (
          <View style={s.messageCard}>
            <Text style={s.messageText}>{message}</Text>
          </View>
        )}

        {offDayHabits.length > 0 && (
          <View style={s.offDaySection}>
            <Text style={s.offDayLabel}>오늘은 쉬는 날</Text>
            {offDayHabits.map((h) => renderHabitItem(h, true))}
          </View>
        )}
        </View>
      </ScrollView>

      <Pressable style={s.addButton} onPress={() => router.push('/habit/add')}>
        <Text style={s.addButtonText}>+</Text>
      </Pressable>

      <BadgePopup />
    </SafeAreaView>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: t.background },
    scroll: { padding: S[20], paddingBottom: S[100] },
    title: { fontSize: F['7xl'], fontWeight: W.extrabold, color: t.text },
    date: { fontSize: F['2xl'], color: t.textSecondary, marginTop: S[4] },
    messageCard: { backgroundColor: t.primary, borderRadius: R.lg, padding: S[16], marginTop: S[20] },
    messageText: { color: '#FFFFFF', fontSize: F.xl, fontWeight: W.semibold, lineHeight: 22 },
    empty: { alignItems: 'center', marginTop: S[64] },
    emptyIcon: { fontSize: F['9xl'] },
    emptyText: { fontSize: F['2xl'], color: t.textSecondary, marginTop: S[12] },
    habitList: { marginTop: S[20], gap: S[12] },
    habitItem: {
      backgroundColor: t.card, borderRadius: R.lg, padding: S[16],
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      shadowColor: t.shadow, shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05, shadowRadius: S[4], elevation: 2,
    },
    habitItemDone: { opacity: 0.7 },
    habitItemOff: {
      opacity: 0.5, backgroundColor: t.background,
      borderWidth: 1, borderColor: t.border, shadowOpacity: 0, elevation: 0,
    },
    offDaySection: { marginTop: S[20], gap: S[8] },
    offDayLabel: { fontSize: F.lg, fontWeight: W.semibold, color: t.textSecondary },
    offDayDays: { fontSize: F.md, color: t.textSecondary, marginTop: S[2] },
    habitLeft: { flexDirection: 'row', alignItems: 'center', gap: S[12], flex: 1 },
    habitIcon: { fontSize: F['7xl'] },
    habitName: { fontSize: F['2xl'], fontWeight: W.semibold, color: t.text },
    habitNameDone: { textDecorationLine: 'line-through', color: t.textSecondary },
    habitRight: { flexDirection: 'row', alignItems: 'center', gap: S[10] },
    streak: { fontSize: F.lg, fontWeight: W.bold, color: t.streak },
    checkbox: {
      width: S[28], height: S[28], borderRadius: S[14],
      borderWidth: 2, borderColor: t.border,
      alignItems: 'center', justifyContent: 'center',
    },
    checkmark: { color: '#FFFFFF', fontSize: F['2xl'], fontWeight: W.bold },
    progressBar: { marginTop: S[16], alignItems: 'center', gap: S[8] },
    progressText: { fontSize: F.lg, color: t.textSecondary, fontWeight: W.semibold },
    addButton: {
      position: 'absolute', bottom: S[100], right: S[20],
      width: S[56], height: S[56], borderRadius: S[28],
      backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center',
      shadowColor: t.primary, shadowOffset: { width: 0, height: S[4] },
      shadowOpacity: 0.3, shadowRadius: S[8], elevation: 5,
    },
    addButtonText: { color: '#FFFFFF', fontSize: F['7xl'], fontWeight: W.semibold, lineHeight: 30 },
  });
