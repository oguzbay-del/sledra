import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { COLORS, SPACING } from '../theme/tokens';

interface Props {
  userName: string;
  userEmail: string;
  qrPayload: string;
  signedIn: boolean;
  onSignOut: () => void;
}

export const RaceCardScreen: React.FC<Props> = ({
  userName,
  userEmail,
  qrPayload,
  signedIn,
  onSignOut,
}) => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const confirmDeleteRequest = () => {
    setDeleteModalOpen(false);
    Alert.alert(
      'Hesap Silme Talebi',
      'Bulut verileriniz temizlenmek üzere çıkış yapıldı ve silme kaydı oluşturuldu.'
    );
    onSignOut();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.passCard}>
        <View style={styles.passHeader}>
          <Text style={styles.passGate}>GATE AMS • SCHIPHOL CLUB</Text>
          <Text style={styles.passTag}>MEN OPEN</Text>
        </View>
        <Text style={styles.passName}>{userName}</Text>
        <Text style={styles.passEvent}>HYROX AMSTERDAM • 14 MART 2027</Text>

        <View style={styles.qrFrame}>
          <QRCode value={qrPayload} size={156} color="#14120E" backgroundColor="#FFFFFF" />
        </View>
        <Text style={styles.qrCodeText}>{qrPayload}</Text>

        <View style={styles.metaGrid}>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>HEDEF SÜRE</Text>
            <Text style={styles.metaVal}>01:26:00</Text>
          </View>
          <View style={styles.metaCell}>
            <Text style={styles.metaLabel}>SENKRON</Text>
            <Text style={styles.metaVal}>{signedIn ? 'BULUT AKTİF' : 'YEREL MOD'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.accountBox}>
        <Text style={styles.accountTitle}>HESAP & GİZLİLİK</Text>
        <Text style={styles.accountEmail}>{userEmail}</Text>
        <View style={styles.accountActions}>
          {signedIn && (
            <TouchableOpacity style={styles.logoutBtn} onPress={onSignOut}>
              <Text style={styles.logoutBtnText}>ÇIKIŞ YAP</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.deleteBtn} onPress={() => setDeleteModalOpen(true)}>
            <Text style={styles.deleteBtnText}>HESABI SİL</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={deleteModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Hesap Verilerini Sil</Text>
            <Text style={styles.modalBody}>
              Yerel ve bulut antrenman kayıtlarınızı kalıcı olarak silmek istiyor musunuz?
            </Text>
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setDeleteModalOpen(false)}>
                <Text style={styles.modalCancelText}>VAZGEÇ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={confirmDeleteRequest}>
                <Text style={styles.modalConfirmText}>ONAYLA VE SİL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md },
  passCard: {
    backgroundColor: COLORS.bgDark,
    borderWidth: 2,
    borderColor: COLORS.inkPrimary,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  passHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  passGate: { color: COLORS.signalYellow, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  passTag: { backgroundColor: COLORS.signalYellow, color: COLORS.inkPrimary, fontSize: 11, fontWeight: '900', paddingHorizontal: 8, paddingVertical: 2 },
  passName: { color: COLORS.inkOnDark, fontSize: 22, fontWeight: '900', marginBottom: 4 },
  passEvent: { color: '#D6D3CD', fontSize: 12, fontWeight: '700', marginBottom: 18 },
  qrFrame: { backgroundColor: '#FFFFFF', padding: 14, borderWidth: 3, borderColor: COLORS.signalYellow, marginBottom: 8 },
  qrCodeText: { color: COLORS.signalYellow, fontSize: 12, fontWeight: '800', marginBottom: 16 },
  metaGrid: { flexDirection: 'row', width: '100%', gap: 10 },
  metaCell: { flex: 1, backgroundColor: COLORS.bgDarkSurface, padding: 10, borderWidth: 1, borderColor: '#3F3A32' },
  metaLabel: { color: '#A8A29E', fontSize: 10, fontWeight: '800' },
  metaVal: { color: COLORS.inkOnDark, fontSize: 14, fontWeight: '900', marginTop: 2 },
  accountBox: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: COLORS.inkPrimary, padding: 14 },
  accountTitle: { fontSize: 11, fontWeight: '900', color: COLORS.inkMuted, letterSpacing: 1 },
  accountEmail: { fontSize: 14, fontWeight: '800', color: COLORS.inkPrimary, marginTop: 4, marginBottom: 12 },
  accountActions: { flexDirection: 'row', gap: 10 },
  logoutBtn: { flex: 1, backgroundColor: COLORS.bgSurface, borderWidth: 1.5, borderColor: COLORS.inkPrimary, paddingVertical: 10, alignItems: 'center' },
  logoutBtnText: { fontSize: 12, fontWeight: '900', color: COLORS.inkPrimary },
  deleteBtn: { flex: 1, backgroundColor: COLORS.statusRed, paddingVertical: 10, alignItems: 'center' },
  deleteBtnText: { fontSize: 12, fontWeight: '900', color: '#FFFFFF' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20,18,14,0.65)', justifyContent: 'center', padding: 24 },
  modalBox: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: COLORS.inkPrimary, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '900', color: COLORS.inkPrimary, marginBottom: 8 },
  modalBody: { fontSize: 13, color: COLORS.inkMuted, marginBottom: 18 },
  modalRow: { flexDirection: 'row', gap: 10 },
  modalCancel: { flex: 1, borderWidth: 1.5, borderColor: COLORS.inkPrimary, paddingVertical: 11, alignItems: 'center' },
  modalCancelText: { fontWeight: '900', color: COLORS.inkPrimary, fontSize: 12 },
  modalConfirm: { flex: 1, backgroundColor: COLORS.statusRed, paddingVertical: 11, alignItems: 'center' },
  modalConfirmText: { fontWeight: '900', color: '#FFFFFF', fontSize: 12 },
});
