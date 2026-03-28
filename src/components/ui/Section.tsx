import { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../design/ThemeContext';
import { S, F, W } from '../../design/spacing';

interface Props {
  title: string;
  children: ReactNode;
  /** settings 스타일 (uppercase, 작은 폰트) */
  compact?: boolean;
}

export function Section({ title, children, compact }: Props) {
  const t = useTheme();

  return (
    <View style={styles.container}>
      <Text
        style={[
          compact ? styles.titleCompact : styles.title,
          { color: compact ? t.textSecondary : t.text },
        ]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: S[28],
  },
  title: {
    fontSize: F['3xl'],
    fontWeight: W.bold,
    marginBottom: S[16],
  },
  titleCompact: {
    fontSize: F.lg,
    fontWeight: W.semibold,
    textTransform: 'uppercase',
    marginBottom: S[12],
  },
});
