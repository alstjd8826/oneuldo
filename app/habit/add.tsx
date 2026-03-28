import { useState, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useHabitStore } from '../../src/store/habitStore';
import { useHealthStore, HealthHabitRule } from '../../src/store/healthStore';
import { useTheme } from '../../src/design/ThemeContext';
import { S, R, F, W } from '../../src/design/spacing';
import { HabitColors } from '../../src/design/colors';
import { HabitIconCategories } from '../../src/design/icons';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

const DAYS_LABEL = ['일', '월', '화', '수', '목', '금', '토'];
const TOTAL_STEPS = 4;

const HEALTH_TYPES: { type: HealthHabitRule['type']; label: string; icon: string; unit: string; defaultGoal: number }[] = [
  { type: 'steps', label: '걸음수', icon: '🚶', unit: '걸음', defaultGoal: 10000 },
  { type: 'sleep', label: '수면', icon: '😴', unit: '분', defaultGoal: 420 },
  { type: 'exercise_minutes', label: '운동', icon: '🏃', unit: '분', defaultGoal: 30 },
  { type: 'water', label: '물 섭취', icon: '💧', unit: 'ml', defaultGoal: 2000 },
];

const STEP_TITLES = ['오늘부터 시작할 습관은?', '어울리는 아이콘을 찾아보세요', '어떤 색이 어울릴까요?', '반복할 요일을 정해주세요'];

export default function AddHabitScreen() {
  const t = useTheme();
  const router = useRouter();
  const addHabit = useHabitStore((s) => s.addHabit);
  const { connected, addRule } = useHealthStore();
  const inputRef = useRef<TextInput>(null);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💪');
  const [color, setColor] = useState(HabitColors[0].value);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [healthType, setHealthType] = useState<HealthHabitRule['type'] | null>(null);
  const [healthGoal, setHealthGoal] = useState('');
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const toggleDay = (day: number) => {
    setDays((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]);
  };

  const handleSelectHealthType = (type: HealthHabitRule['type']) => {
    const config = HEALTH_TYPES.find((h) => h.type === type)!;
    setHealthType(type);
    setHealthGoal(config.defaultGoal.toString());
    setIcon(config.icon);
    if (!name) setName(config.label);
  };

  const handleSave = () => {
    if (!name.trim() || days.length === 0) return;
    const newId = addHabit({ name: name.trim(), icon, color, days });
    if (healthType && healthGoal) {
      addRule({ habitId: newId, type: healthType, goal: parseInt(healthGoal, 10) || 0 });
    }
    router.back();
  };

  const canGoNext = () => {
    if (step === 0) return name.trim().length > 0;
    if (step === 3) return days.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) setStep(step + 1);
    else handleSave();
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
    else router.back();
  };

  const s = useMemo(() => createStyles(t), [t]);

  return (
    <SafeAreaView style={s.container}>
      {/* 헤더 */}
      <View style={s.header}>
        <Pressable onPress={handleBack} hitSlop={S[12]}>
          <Text style={s.headerBtn}>{step === 0 ? '취소' : '← 이전'}</Text>
        </Pressable>
        <Text style={s.stepIndicator}>{step + 1} / {TOTAL_STEPS}</Text>
        <View style={{ width: S[48] }} />
      </View>

      {/* 프로그레스 */}
      <View style={s.progressTrack}>
        <Animated.View
          layout={LinearTransition.duration(300)}
          style={[s.progressFill, { width: `${((step + 1) / TOTAL_STEPS) * 100}%`, backgroundColor: color }]}
        />
      </View>

      {/* 프리뷰 */}
      <View style={s.preview}>
        <Text style={s.previewIcon}>{icon}</Text>
        <Text style={s.previewName}>{name || '새 습관'}</Text>
      </View>

      {/* 스텝 타이틀 */}
      <Text style={s.stepTitle}>{STEP_TITLES[step]}</Text>

      {/* 스텝 컨텐츠 */}
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
        {step === 0 && (
          <Animated.View entering={FadeIn.duration(200)}>
            <TextInput
              ref={inputRef}
              style={s.input}
              value={name}
              onChangeText={setName}
              placeholder="예: 물 2L 마시기"
              placeholderTextColor={t.textSecondary}
              maxLength={30}
              autoFocus
              returnKeyType="next"
              onSubmitEditing={() => canGoNext() && handleNext()}
            />
          </Animated.View>
        )}

        {step === 1 && (
          <Animated.View entering={FadeIn.duration(200)}>
            <Animated.View layout={LinearTransition.duration(200)}>
              {HabitIconCategories.map((cat) => {
                const isOpen = openCategory === cat.category;
                return (
                  <Animated.View key={cat.category} layout={LinearTransition.duration(200)} style={s.accordion}>
                    <Pressable
                      style={s.accordionHeader}
                      onPress={() => setOpenCategory(isOpen ? null : cat.category)}
                    >
                      <Text style={s.accordionTitle}>{cat.icons[0]} {cat.category}</Text>
                      <Text style={s.accordionArrow}>{isOpen ? '▲' : '▼'}</Text>
                    </Pressable>
                    {isOpen && (
                      <Animated.View
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(150)}
                        style={s.grid}
                      >
                        {cat.icons.map((emoji) => (
                          <Pressable
                            key={emoji}
                            style={[s.iconOption, icon === emoji && { borderColor: color, borderWidth: 2 }]}
                            onPress={() => setIcon(emoji)}
                          >
                            <Text style={s.iconText}>{emoji}</Text>
                          </Pressable>
                        ))}
                      </Animated.View>
                    )}
                  </Animated.View>
                );
              })}
            </Animated.View>
          </Animated.View>
        )}

        {step === 2 && (
          <Animated.View entering={FadeIn.duration(200)} style={s.colorGrid}>
            {HabitColors.map((c) => {
              const selected = color === c.value;
              return (
                <Pressable
                  key={c.name}
                  style={s.colorWrapper}
                  onPress={() => setColor(c.value)}
                >
                  <View style={[s.colorOption, { backgroundColor: c.value }, selected && s.colorSelected]} />
                  {selected && <View style={[s.colorCheck]}><Text style={s.colorCheckText}>✓</Text></View>}
                </Pressable>
              );
            })}
          </Animated.View>
        )}

        {step === 3 && (
          <Animated.View entering={FadeIn.duration(200)}>
            <View style={s.daysRow}>
              {DAYS_LABEL.map((label, index) => (
                <Pressable
                  key={index}
                  style={[s.dayOption, days.includes(index) && { backgroundColor: color }]}
                  onPress={() => toggleDay(index)}
                >
                  <Text style={[s.dayText, days.includes(index) && { color: '#FFFFFF' }]}>{label}</Text>
                </Pressable>
              ))}
            </View>
            <View style={s.quickDays}>
              <Pressable style={s.quickBtn} onPress={() => setDays([0, 1, 2, 3, 4, 5, 6])}>
                <Text style={s.quickBtnText}>매일</Text>
              </Pressable>
              <Pressable style={s.quickBtn} onPress={() => setDays([1, 2, 3, 4, 5])}>
                <Text style={s.quickBtnText}>평일</Text>
              </Pressable>
              <Pressable style={s.quickBtn} onPress={() => setDays([0, 6])}>
                <Text style={s.quickBtnText}>주말</Text>
              </Pressable>
            </View>

            {connected && (
              <View style={s.healthSection}>
                <Text style={s.healthTitle}>자동 체크 (건강 연동)</Text>
                <View style={s.healthGrid}>
                  {HEALTH_TYPES.map((h) => (
                    <Pressable
                      key={h.type}
                      style={[s.healthOption, healthType === h.type && { borderColor: color, borderWidth: 2 }]}
                      onPress={() =>
                        healthType === h.type
                          ? (setHealthType(null), setHealthGoal(''))
                          : handleSelectHealthType(h.type)
                      }
                    >
                      <Text style={{ fontSize: F['6xl'] }}>{h.icon}</Text>
                      <Text style={s.healthLabel}>{h.label}</Text>
                    </Pressable>
                  ))}
                </View>
                {healthType && (
                  <View style={s.goalRow}>
                    <Text style={s.goalLabel}>목표:</Text>
                    <TextInput
                      style={s.goalInput}
                      value={healthGoal}
                      onChangeText={setHealthGoal}
                      keyboardType="number-pad"
                      placeholder="목표값"
                      placeholderTextColor={t.textSecondary}
                    />
                    <Text style={s.goalLabel}>{HEALTH_TYPES.find((h) => h.type === healthType)?.unit}</Text>
                  </View>
                )}
              </View>
            )}
          </Animated.View>
        )}
        <View style={s.footer}>
          <Pressable
            style={[s.nextBtn, { backgroundColor: canGoNext() ? color : t.border }]}
            onPress={handleNext}
            disabled={!canGoNext()}
          >
            <Text style={s.nextBtnText}>
              {step === TOTAL_STEPS - 1 ? '완료' : '다음'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: t.background },
    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: S[20], paddingTop: S[20], height: S[56],
    },
    headerBtn: { fontSize: F['2xl'], color: t.primary, fontWeight: W.semibold, width: S[64] },
    stepIndicator: { fontSize: F.lg, color: t.textSecondary, fontWeight: W.medium },
    progressTrack: {
      height: S[4], backgroundColor: t.border, marginHorizontal: S[20], marginTop: S[12],
      borderRadius: S[2], overflow: 'hidden',
    },
    progressFill: { height: '100%', borderRadius: S[2] },
    preview: { alignItems: 'center', marginTop: S[56], marginBottom: S[56] },
    previewIcon: { fontSize: F['8xl'] },
    previewName: { fontSize: F['3xl'], fontWeight: W.bold, color: t.text, marginTop: S[4], height: S[24], lineHeight: S[24] },
    stepTitle: {
      fontSize: F['3xl'], fontWeight: W.bold, color: t.text,
      textAlign: 'center', marginTop: S[16], marginBottom: S[16],
    },
    content: { paddingHorizontal: S[20], paddingBottom: S[40] },
    input: {
      backgroundColor: t.card, borderRadius: R.lg, padding: S[20],
      fontSize: F['3xl'], color: t.text, textAlign: 'center',
      height: S[64],
    },
    accordion: { marginBottom: S[4] },
    accordionHeader: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      backgroundColor: t.card, borderRadius: R.md, padding: S[12], marginBottom: S[4],
    },
    accordionTitle: { fontSize: F['2xl'], fontWeight: W.semibold, color: t.text },
    accordionArrow: { fontSize: F.md, color: t.textSecondary },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: S[8], paddingBottom: S[8] },
    iconOption: {
      width: S[48], height: S[48], borderRadius: R.md, backgroundColor: t.card,
      alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent',
    },
    iconText: { fontSize: F['6xl'] },
    colorGrid: {
      flexDirection: 'row', flexWrap: 'wrap', gap: S[20], justifyContent: 'center',
    },
    colorWrapper: { alignItems: 'center', justifyContent: 'center' },
    colorOption: { width: S[56], height: S[56], borderRadius: S[28] },
    colorSelected: { opacity: 0.85 },
    colorCheck: {
      position: 'absolute', width: S[24], height: S[24], borderRadius: S[12],
      backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center',
    },
    colorCheckText: { color: '#FFFFFF', fontSize: F['2xl'], fontWeight: W.bold },
    daysRow: { flexDirection: 'row', gap: S[8] },
    dayOption: {
      flex: 1, height: S[48], borderRadius: R.md, backgroundColor: t.card,
      alignItems: 'center', justifyContent: 'center',
    },
    dayText: { fontSize: F['2xl'], fontWeight: W.semibold, color: t.textSecondary },
    quickDays: { flexDirection: 'row', gap: S[8], marginTop: S[12] },
    quickBtn: {
      flex: 1, paddingVertical: S[10], borderRadius: R.xl,
      backgroundColor: t.card, borderWidth: 1, borderColor: t.border, alignItems: 'center',
    },
    quickBtnText: { fontSize: F.lg, color: t.textSecondary, fontWeight: W.semibold },
    healthSection: { marginTop: S[28] },
    healthTitle: { fontSize: F.lg, fontWeight: W.semibold, color: t.textSecondary, marginBottom: S[12] },
    healthGrid: { flexDirection: 'row', gap: S[10] },
    healthOption: {
      flex: 1, backgroundColor: t.card, borderRadius: R.md, padding: S[12],
      alignItems: 'center', borderWidth: 2, borderColor: 'transparent',
    },
    healthLabel: { fontSize: F.md, fontWeight: W.semibold, color: t.text, marginTop: S[4] },
    goalRow: { flexDirection: 'row', alignItems: 'center', gap: S[8], marginTop: S[12] },
    goalLabel: { fontSize: F.lg, fontWeight: W.semibold, color: t.textSecondary },
    goalInput: {
      flex: 1, backgroundColor: t.card, borderRadius: R.sm, padding: S[10],
      fontSize: F['2xl'], fontWeight: W.bold, color: t.text, textAlign: 'center',
    },
    footer: { marginTop: S[32] },
    nextBtn: {
      borderRadius: R.lg, paddingVertical: S[16], alignItems: 'center',
    },
    nextBtnText: { color: '#FFFFFF', fontSize: F['3xl'], fontWeight: W.bold },
  });
