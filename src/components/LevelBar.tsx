import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGamificationStore } from '../store/gamificationStore';
import { getLevelForXP, getNextLevel, getXPProgress } from '../constants/gamification';
import { useTheme } from '../design/ThemeContext';
import { S, R, F, W } from '../design/spacing';

export function LevelBar() {
  const t = useTheme();
  const xp = useGamificationStore((s) => s.xp);
  const level = getLevelForXP(xp);
  const next = getNextLevel(xp);
  const progress = getXPProgress(xp);
  const s = useMemo(() => createStyles(t), [t]);

  return (
    <View style={s.container}>
      <View style={s.row}>
        <Text style={s.icon}>{level.icon}</Text>
        <View style={s.info}>
          <View style={s.labelRow}>
            <Text style={s.levelName}>Lv.{level.level} {level.name}</Text>
            <Text style={s.xp}>{xp} XP {next ? `/ ${next.requiredXP}` : '(MAX)'}</Text>
          </View>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          {next && (
            <Text style={s.nextLevel}>다음: {next.icon} {next.name} ({next.requiredXP - xp} XP 남음)</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      backgroundColor: t.card, borderRadius: R.lg, padding: S[14], marginTop: S[16],
      shadowColor: t.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: S[12] },
    icon: { fontSize: S[36] },
    info: { flex: 1 },
    labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    levelName: { fontSize: F.xl, fontWeight: W.bold, color: t.text },
    xp: { fontSize: F.md, fontWeight: W.semibold, color: t.textSecondary },
    barTrack: { width: '100%', height: S[6], backgroundColor: t.border, borderRadius: 3, marginTop: S[6], overflow: 'hidden' },
    barFill: { height: '100%', backgroundColor: t.primary, borderRadius: 3 },
    nextLevel: { fontSize: F.sm, color: t.textSecondary, marginTop: S[4] },
  });
