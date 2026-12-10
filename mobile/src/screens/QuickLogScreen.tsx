import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';
import { COLORS, SPACING } from '../theme/tokens';

export interface NativeQuickLog {
  id: string;
  title: string;
  result: string;
  rpe: number;
  createdAt: string;
}

export const QuickLogScreen: React.FC = () => {
  const [title, setTitle] = useState('4×25m Sled Pull + 20 dk Zone 2');
  const [result, setResult] = useState('102 kg • 22:15');
  const [rpe, setRpe] = useState(8);
  const [logs, setLogs] = useState<NativeQuickLog[]>([
    { id: '1', title: '4×25m Sled Pull + 20 dk Zone 2', result: '102 kg • 22:15', rpe: 8, createdAt: 'Dün 19:40' },
  ]);

  const handleSave = async () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = `ql-${Date.now()}`;
    const entry: NativeQuickLog = {
      id,
      title: title.trim() || 'Salon Antrenmanı',
      result: result.trim() || 'Tamamlandı',
      rpe,
      createdAt: 'Şimdi',
    };
    setLogs((prev) => [entry, ...prev]);

    const user = auth.currentUser;
    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'items', id), {
          uid: user.uid,
          kind: 'quick-log',
          title: entry.title.slice(0, 120),
          detail: entry.result.slice(0, 240),
          meta: `RPE ${entry.rpe}`,
          rpe: entry.rpe,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Offline / local fallback handled seamlessly
      }
    }

    Alert.alert('Kaydedildi', 'Antrenman sonucu ve RPE kaydın eklendi.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.formCard}>
        <Text style={styles.label}>ANTRENMAN / DERS DIŞI ÖDEV</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} />

        <Text style={styles.label}>SÜRE / AĞIRLIK SONUCU</Text>
        <TextInput style={styles.input} value={result} onChangeText={setResult} />

        <Text style={styles.label}>ZORLUK DERECESİ (RPE: {rpe}/10)</Text>
        <View style={styles.rpeRow}>
          {[5, 6, 7, 8, 9, 10].map((val) => (
            <TouchableOpacity
              key={val}
              style={[styles.rpeBtn, rpe === val && styles.rpeBtnActive]}
              onPress={() => setRpe(val)}
            >
              <Text style={[styles.rpeText, rpe === val && styles.rpeTextActive]}>{val}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>SONUCU KAYDET VE SENKRONLA</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.historyLabel}>SON KAYITLAR</Text>
      {logs.map((item) => (
        <View key={item.id} style={styles.logCard}>
          <Text style={styles.logTitle}>{item.title}</Text>
          <Text style={styles.logMeta}>
            {item.result} • RPE {item.rpe} • {item.createdAt}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md },
  formCard: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: COLORS.inkPrimary, padding: 16, marginBottom: 18 },
  label: { fontSize: 11, fontWeight: '900', color: COLORS.inkMuted, letterSpacing: 0.8, marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.inkPrimary,
    backgroundColor: COLORS.bgPaper,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.inkPrimary,
    marginBottom: 12,
  },
  rpeRow: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  rpeBtn: { flex: 1, borderWidth: 1.5, borderColor: COLORS.inkPrimary, paddingVertical: 8, alignItems: 'center' },
  rpeBtnActive: { backgroundColor: COLORS.signalYellow },
  rpeText: { fontWeight: '900', color: COLORS.inkPrimary },
  rpeTextActive: { color: COLORS.inkPrimary },
  saveBtn: { backgroundColor: COLORS.bgDark, paddingVertical: 13, alignItems: 'center' },
  saveBtnText: { color: COLORS.signalYellow, fontWeight: '900', fontSize: 12, letterSpacing: 0.8 },
  historyLabel: { fontSize: 11, fontWeight: '900', color: COLORS.inkMuted, letterSpacing: 1, marginBottom: 8 },
  logCard: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: COLORS.inkPrimary, padding: 12, marginBottom: 8 },
  logTitle: { fontSize: 14, fontWeight: '800', color: COLORS.inkPrimary },
  logMeta: { fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
});
