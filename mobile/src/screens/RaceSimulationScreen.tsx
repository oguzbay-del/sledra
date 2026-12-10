import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { NATIVE_STATIONS } from '../data/mobileSeed';
import { useBackgroundTimer } from '../hooks/useBackgroundTimer';
import { COLORS, SPACING } from '../theme/tokens';

export const RaceSimulationScreen: React.FC = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const [splits, setSplits] = useState<string[]>([]);
  const { seconds, running, start, pause, reset } = useBackgroundTimer({
    initialSeconds: 0,
    countDown: false,
  });

  const isRun = stepIdx % 2 === 0;
  const stationNum = Math.floor(stepIdx / 2);
  const currentTitle =
    stepIdx >= 16
      ? 'YARIŞ TAMAMLANDI'
      : isRun
        ? `${stationNum + 1}. 1000M KOŞU`
        : `${NATIVE_STATIONS[stationNum]?.name || 'İstasyon'}`;

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  const recordSplit = () => {
    if (stepIdx >= 16) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setSplits((prev) => [`${currentTitle} — ${mm}:${ss}`, ...prev]);
    setStepIdx((prev) => Math.min(16, prev + 1));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.simCard}>
        <Text style={styles.simTag}>8×1KM KOŞU + 8 İSTASYON SİMÜLASYONU</Text>
        <Text style={styles.simTitle}>{currentTitle}</Text>
        <Text style={styles.simClock}>
          {mm}:{ss}
        </Text>
        <View style={styles.row}>
          <TouchableOpacity style={styles.startBtn} onPress={running ? pause : start}>
            <Text style={styles.startBtnText}>{running ? 'DURAKLAT' : 'BAŞLAT'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.splitBtn} onPress={recordSplit}>
            <Text style={styles.splitBtnText}>SPLİT KAYDET ({Math.min(stepIdx + 1, 16)}/16)</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.resetLink}
          onPress={() => {
            reset(0);
            setStepIdx(0);
            setSplits([]);
          }}
        >
          <Text style={styles.resetLinkText}>SİMÜLASYONU SIFIRLA</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.historyTitle}>KAYDEDİLEN SPLİT GEÇMİŞİ</Text>
      {splits.length === 0 ? (
        <Text style={styles.emptyText}>Henüz split kaydedilmedi. Başlat ve her blok sonunda Split Kaydet’e bas.</Text>
      ) : (
        splits.map((item, idx) => (
          <View key={idx} style={styles.splitRow}>
            <Text style={styles.splitRowText}>{item}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md },
  simCard: {
    backgroundColor: COLORS.bgDark,
    borderWidth: 2,
    borderColor: COLORS.inkPrimary,
    padding: 20,
    marginBottom: 18,
  },
  simTag: { color: COLORS.signalYellow, fontSize: 11, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  simTitle: { color: COLORS.inkOnDark, fontSize: 22, fontWeight: '900', marginBottom: 8 },
  simClock: { color: COLORS.signalYellow, fontSize: 54, fontWeight: '900', fontVariant: ['tabular-nums'], marginBottom: 16 },
  row: { flexDirection: 'row', gap: 10 },
  startBtn: { flex: 1, backgroundColor: COLORS.statusGreen, paddingVertical: 13, alignItems: 'center' },
  startBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  splitBtn: { flex: 1.4, backgroundColor: COLORS.signalYellow, paddingVertical: 13, alignItems: 'center' },
  splitBtnText: { color: COLORS.inkPrimary, fontWeight: '900', fontSize: 13 },
  resetLink: { marginTop: 12, alignItems: 'center' },
  resetLinkText: { color: '#A8A29E', fontSize: 11, fontWeight: '800' },
  historyTitle: { fontSize: 11, fontWeight: '900', color: COLORS.inkMuted, letterSpacing: 1, marginBottom: 8 },
  emptyText: { color: COLORS.inkMuted, fontSize: 13 },
  splitRow: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.inkPrimary,
    padding: 12,
    marginBottom: 8,
  },
  splitRowText: { fontSize: 13, fontWeight: '800', color: COLORS.inkPrimary },
});
