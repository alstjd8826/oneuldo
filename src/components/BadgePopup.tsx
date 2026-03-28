import { useMemo } from 'react';
import { View, Text, StyleSheet, Modal, Pressable } from 'react-native';
import { useGamificationStore } from '../store/gamificationStore';
import { BADGES } from '../constants/gamification';
import { useTheme } from '../design/ThemeContext';
import { S, R, F, W } from '../design/spacing';

export function BadgePopup() {
  const t = useTheme();
  const { newBadge, clearNewBadge } = useGamificationStore();
  const badge = BADGES.find((b) => b.id === newBadge);
  const s = useMemo(() => createStyles(t), [t]);

  if (!badge) return null;

  return (
    <Modal transparent animationType="fade" visible={!!newBadge}>
      <Pressable style={s.overlay} onPress={clearNewBadge}>
        <View style={s.popup}>
          <Text style={s.confetti}>🎉</Text>
          <Text style={s.badgeIcon}>{badge.icon}</Text>
          <Text style={s.title}>뱃지 획득!</Text>
          <Text style={s.badgeName}>{badge.name}</Text>
          <Text style={s.description}>{badge.description}</Text>
          <Text style={s.xpBonus}>+50 XP 보너스!</Text>
          <Pressable style={s.button} onPress={clearNewBadge}>
            <Text style={s.buttonText}>확인</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const createStyles = (t: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    popup: {
      backgroundColor: t.card, borderRadius: R['2xl'], padding: S[32], alignItems: 'center', width: 280,
      shadowColor: t.shadow, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 10,
    },
    confetti: { fontSize: S[32], position: 'absolute', top: -16 },
    badgeIcon: { fontSize: S[64], marginTop: S[8] },
    title: { fontSize: F.lg, fontWeight: W.semibold, color: t.textSecondary, marginTop: S[12], textTransform: 'uppercase', letterSpacing: 2 },
    badgeName: { fontSize: F['5xl'], fontWeight: W.extrabold, color: t.text, marginTop: S[4] },
    description: { fontSize: F.lg, color: t.textSecondary, marginTop: S[8], textAlign: 'center' },
    xpBonus: { fontSize: F.lg, fontWeight: W.bold, color: t.streak, marginTop: S[8] },
    button: { backgroundColor: t.primary, borderRadius: R.md, paddingHorizontal: S[32], paddingVertical: S[12], marginTop: S[20] },
    buttonText: { color: '#FFFFFF', fontSize: F['2xl'], fontWeight: W.bold },
  });
