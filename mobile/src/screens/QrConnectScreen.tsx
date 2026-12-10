import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import QRCode from 'react-native-qrcode-svg';
import { COLORS, SPACING } from '../theme/tokens';

interface Props {
  activeRoomId: string;
  onJoinRoom: (roomId: string) => void;
  personalQr: string;
}

export const QrConnectScreen: React.FC<Props> = ({ activeRoomId, onJoinRoom, personalQr }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState(activeRoomId);

  const handleScanned = (data: string) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setScanning(false);
    const cleaned = data.split('room=').pop()?.split('/').pop()?.trim() || data.trim();
    if (cleaned) {
      setManualCode(cleaned);
      onJoinRoom(cleaned);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>CANLI SALON TV / GRUP QR TARAMA</Text>
        <Text style={styles.subtitle}>Aktif Oda: {activeRoomId}</Text>

        {scanning ? (
          permission?.granted ? (
            <View style={styles.cameraBox}>
              <CameraView
                style={StyleSheet.absoluteFillObject}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => handleScanned(data)}
              />
              <TouchableOpacity style={styles.cancelScanBtn} onPress={() => setScanning(false)}>
                <Text style={styles.cancelScanText}>KAMERAYI KAPAT</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.yellowBtn} onPress={requestPermission}>
              <Text style={styles.yellowBtnText}>KAMERA İZNİ VER</Text>
            </TouchableOpacity>
          )
        ) : (
          <TouchableOpacity
            style={styles.yellowBtn}
            onPress={() => {
              if (!permission?.granted) {
                void requestPermission();
              }
              setScanning(true);
            }}
          >
            <Text style={styles.yellowBtnText}>QR KAMERAYI BAŞLAT</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.orLabel}>VEYA ODA / ANTRENÖR KODU GİR</Text>
        <View style={styles.manualRow}>
          <TextInput
            style={styles.input}
            value={manualCode}
            onChangeText={setManualCode}
            placeholder="open-1900"
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.joinBtn} onPress={() => onJoinRoom(manualCode.trim() || 'open-1900')}>
            <Text style={styles.joinBtnText}>BAĞLAN</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.badgeCard}>
        <Text style={styles.badgeTitle}>KİŞİSEL SPORCU QR KİMLİĞİN</Text>
        <View style={styles.qrBg}>
          <QRCode value={personalQr} size={132} color="#14120E" backgroundColor="#FFFFFF" />
        </View>
        <Text style={styles.badgeCode}>{personalQr}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md },
  card: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: COLORS.inkPrimary, padding: 16, marginBottom: 16 },
  title: { fontSize: 15, fontWeight: '900', color: COLORS.inkPrimary },
  subtitle: { fontSize: 12, fontWeight: '700', color: COLORS.statusGreen, marginTop: 4, marginBottom: 12 },
  cameraBox: { height: 220, overflow: 'hidden', borderWidth: 2, borderColor: COLORS.inkPrimary, justifyContent: 'flex-end' },
  cancelScanBtn: { backgroundColor: COLORS.bgDark, paddingVertical: 10, alignItems: 'center' },
  cancelScanText: { color: COLORS.signalYellow, fontWeight: '900', fontSize: 12 },
  yellowBtn: { backgroundColor: COLORS.signalYellow, borderWidth: 1.5, borderColor: COLORS.inkPrimary, paddingVertical: 12, alignItems: 'center' },
  yellowBtnText: { color: COLORS.inkPrimary, fontWeight: '900', fontSize: 13 },
  orLabel: { fontSize: 10, fontWeight: '900', color: COLORS.inkMuted, marginTop: 14, marginBottom: 6 },
  manualRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1.5, borderColor: COLORS.inkPrimary, paddingHorizontal: 10, paddingVertical: 8, fontWeight: '700' },
  joinBtn: { backgroundColor: COLORS.bgDark, paddingHorizontal: 16, justifyContent: 'center' },
  joinBtnText: { color: COLORS.signalYellow, fontWeight: '900', fontSize: 12 },
  badgeCard: { backgroundColor: COLORS.bgDark, borderWidth: 2, borderColor: COLORS.inkPrimary, padding: 18, alignItems: 'center' },
  badgeTitle: { color: COLORS.signalYellow, fontSize: 12, fontWeight: '900', marginBottom: 12 },
  qrBg: { backgroundColor: '#FFFFFF', padding: 10, marginBottom: 8 },
  badgeCode: { color: COLORS.inkOnDark, fontSize: 12, fontWeight: '800' },
});
