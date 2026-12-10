import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { LiveRoomState } from '../../../shared/apiContract';
import { NATIVE_STATIONS } from '../data/mobileSeed';
import { COLORS, SPACING } from '../theme/tokens';

interface Props {
  liveRoom: LiveRoomState | null;
  wsConnected: boolean;
  onGoToTimer: () => void;
  onGoToQuickLog: () => void;
}

export const SalonCompanionScreen: React.FC<Props> = ({
  liveRoom,
  wsConnected,
  onGoToTimer,
  onGoToQuickLog,
}) => {
  const [checkedIds, setCheckedIds] = useState<string[]>(['1']);
  const [swapId, setSwapId] = useState<string | null>(null);

  const toggleCheck = (id: string) => {
    void Haptics.selectionAsync();
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const rem = liveRoom?.remainingSeconds ?? 60;
  const mm = String(Math.floor(rem / 60)).padStart(2, '0');
  const ss = String(rem % 60).padStart(2, '0');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.liveCard}>
        <View style={styles.liveHeader}>
          <Text style={styles.liveBadge}>
            {wsConnected ? '● CANLI TV SENKRON' : '○ ÇEVRİMDIŞI ÖNBELLEK'}
          </Text>
          <Text style={styles.roomBadge}>{liveRoom?.roomId || 'open-1900'}</Text>
        </View>
        <Text style={styles.workoutTitle}>{liveRoom?.workoutTitle || 'Akşam Engine & Sled 4×2'}</Text>
        <Text style={styles.stationNow}>{liveRoom?.stationText || 'ŞİMDİ: SkiErg (500m) + 12 Burpee Broad Jump'}</Text>
        <View style={styles.clockRow}>
          <Text style={styles.clockDigits}>
            {mm}:{ss}
          </Text>
          <View style={styles.bpmBox}>
            <Text style={styles.bpmVal}>{liveRoom?.bpm ?? 144} BPM</Text>
            <Text style={styles.bpmTrack} numberOfLines={1}>
              {liveRoom?.spotifyTrack || 'HYROX Pace Mix'}
            </Text>
          </View>
        </View>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.yellowBtn} onPress={onGoToTimer}>
            <Text style={styles.yellowBtnText}>SALON SAYACI</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.outlineDarkBtn} onPress={onGoToQuickLog}>
            <Text style={styles.outlineDarkBtnText}>SONUÇ GİR (RPE)</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>İSTASYON KONTROL LİSTESİ & İKAME</Text>
      {NATIVE_STATIONS.map((st) => {
        const done = checkedIds.includes(st.id);
        const showSwap = swapId === st.id;
        return (
          <View key={st.id} style={[styles.stationCard, done && styles.stationCardDone]}>
            <View style={styles.stationTop}>
              <TouchableOpacity style={styles.checkArea} onPress={() => toggleCheck(st.id)}>
                <View style={[styles.checkbox, done && styles.checkboxActive]}>
                  {done && <Text style={styles.checkboxMark}>✓</Text>}
                </View>
                <View>
                  <Text style={styles.stationName}>
                    {st.code} • {st.name}
                  </Text>
                  <Text style={styles.stationTarget}>{st.target}</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.swapBtn}
                onPress={() => setSwapId(showSwap ? null : st.id)}
              >
                <Text style={styles.swapBtnText}>{showSwap ? 'KAPAT' : 'İKAME'}</Text>
              </TouchableOpacity>
            </View>
            {showSwap && (
              <View style={styles.swapPanel}>
                <Text style={styles.swapLabel}>EKİPMAN YOKSA ALTERNATİF</Text>
                <Text style={styles.swapText}>{st.swapTitle}</Text>
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md, paddingBottom: 32 },
  liveCard: {
    backgroundColor: COLORS.bgDark,
    borderWidth: 2,
    borderColor: COLORS.inkPrimary,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  liveHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  liveBadge: { color: COLORS.signalYellow, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  roomBadge: {
    backgroundColor: COLORS.signalYellow,
    color: COLORS.inkPrimary,
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  workoutTitle: { color: COLORS.inkOnDark, fontSize: 18, fontWeight: '800', marginBottom: 4 },
  stationNow: { color: '#D6D3CD', fontSize: 13, marginBottom: 12 },
  clockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  clockDigits: { color: COLORS.signalYellow, fontSize: 42, fontWeight: '900', fontVariant: ['tabular-nums'] },
  bpmBox: { alignItems: 'flex-end', maxWidth: '52%' },
  bpmVal: { color: COLORS.inkOnDark, fontSize: 14, fontWeight: '800' },
  bpmTrack: { color: '#A8A29E', fontSize: 11 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  yellowBtn: { flex: 1, backgroundColor: COLORS.signalYellow, paddingVertical: 11, alignItems: 'center' },
  yellowBtnText: { color: COLORS.inkPrimary, fontWeight: '900', fontSize: 12, letterSpacing: 0.8 },
  outlineDarkBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.inkOnDark,
    paddingVertical: 11,
    alignItems: 'center',
  },
  outlineDarkBtnText: { color: COLORS.inkOnDark, fontWeight: '800', fontSize: 12, letterSpacing: 0.8 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.inkMuted,
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  stationCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.inkPrimary,
    padding: 12,
    marginBottom: 10,
  },
  stationCardDone: { backgroundColor: COLORS.bgSurface },
  stationTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  checkArea: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: COLORS.inkPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: { backgroundColor: COLORS.statusGreen, borderColor: COLORS.statusGreen },
  checkboxMark: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },
  stationName: { fontSize: 14, fontWeight: '800', color: COLORS.inkPrimary },
  stationTarget: { fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  swapBtn: {
    backgroundColor: COLORS.signalYellow,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.inkPrimary,
  },
  swapBtnText: { fontSize: 11, fontWeight: '900', color: COLORS.inkPrimary },
  swapPanel: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  swapLabel: { fontSize: 10, fontWeight: '800', color: COLORS.statusAmber, letterSpacing: 0.8 },
  swapText: { fontSize: 13, fontWeight: '700', color: COLORS.inkPrimary, marginTop: 2 },
});
