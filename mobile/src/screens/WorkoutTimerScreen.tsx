import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TIMER_PRESETS } from '../data/mobileSeed';
import { useBackgroundTimer } from '../hooks/useBackgroundTimer';
import { COLORS, SPACING } from '../theme/tokens';

export const WorkoutTimerScreen: React.FC = () => {
  const [selectedId, setSelectedId] = useState('C');
  const activePreset = TIMER_PRESETS.find((p) => p.id === selectedId) || TIMER_PRESETS[2];
  const { seconds, running, start, pause, reset } = useBackgroundTimer({
    initialSeconds: activePreset.seconds,
    countDown: true,
  });

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionLabel}>ANTRENMAN PROFİLİ SEÇ</Text>
      <View style={styles.presetGrid}>
        {TIMER_PRESETS.map((p) => {
          const active = p.id === selectedId;
          return (
            <TouchableOpacity
              key={p.id}
              style={[styles.presetBtn, active && styles.presetBtnActive]}
              onPress={() => setSelectedId(p.id)}
            >
              <Text style={[styles.presetText, active && styles.presetTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.timerStage}>
        <Text style={styles.stageBadge}>{running ? 'ÇALIŞMA AKTİF • EKRAN AÇIK' : 'HAZIR'}</Text>
        <Text style={styles.bigDigits}>
          {mm}:{ss}
        </Text>
        <Text style={styles.presetSubtitle}>{activePreset.label}</Text>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.primaryBtn, running && styles.pauseBtn]}
            onPress={running ? pause : start}
          >
            <Text style={styles.primaryBtnText}>{running ? 'DURAKLAT' : 'BAŞLAT'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={() => reset(activePreset.seconds)}>
            <Text style={styles.resetBtnText}>SIFIRLA</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: COLORS.inkMuted, letterSpacing: 1.2, marginBottom: 8 },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  presetBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.inkPrimary,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  presetBtnActive: { backgroundColor: COLORS.signalYellow },
  presetText: { fontSize: 12, fontWeight: '800', color: COLORS.inkPrimary },
  presetTextActive: { color: COLORS.inkPrimary },
  timerStage: {
    backgroundColor: COLORS.bgDark,
    borderWidth: 2,
    borderColor: COLORS.inkPrimary,
    padding: 24,
    alignItems: 'center',
  },
  stageBadge: {
    backgroundColor: COLORS.signalYellow,
    color: COLORS.inkPrimary,
    fontSize: 11,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 16,
  },
  bigDigits: {
    color: COLORS.signalYellow,
    fontSize: 72,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    marginBottom: 8,
  },
  presetSubtitle: { color: '#D6D3CD', fontSize: 14, fontWeight: '700', marginBottom: 24 },
  controlsRow: { flexDirection: 'row', width: '100%', gap: 12 },
  primaryBtn: { flex: 2, backgroundColor: COLORS.statusGreen, paddingVertical: 15, alignItems: 'center' },
  pauseBtn: { backgroundColor: COLORS.statusAmber },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15, letterSpacing: 1 },
  resetBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.inkOnDark,
    paddingVertical: 15,
    alignItems: 'center',
  },
  resetBtnText: { color: COLORS.inkOnDark, fontWeight: '900', fontSize: 13 },
});
