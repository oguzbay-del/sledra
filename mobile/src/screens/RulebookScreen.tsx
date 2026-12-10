import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RULEBOOK_DIVISIONS } from '../data/mobileSeed';
import { COLORS, SPACING } from '../theme/tokens';

export const RulebookScreen: React.FC = () => {
  const [divId, setDivId] = useState('men-open');
  const active = RULEBOOK_DIVISIONS.find((d) => d.id === divId) || RULEBOOK_DIVISIONS[0];

  const rows = [
    { station: '1. SkiErg', dist: '1000m', load: 'Standart Damper', rule: 'Bitiş çizgisi 1000m olmadan el bırakılmaz.' },
    { station: '2. Sled Push', dist: '50m (4×12.5m)', load: active.sledPush, rule: 'Kızak şerit çizgisini tamamen geçmelidir.' },
    { station: '3. Sled Pull', dist: '50m (4×12.5m)', load: active.sledPull, rule: 'Çekiş kutusu dışına çıkılırsa +5 sn / no-rep.' },
    { station: '4. Burpee Broad Jump', dist: '80m', load: 'Vücut Ağırlığı', rule: 'Göğüs zemine değmeli, çift ayak sıçrama zorunludur.' },
    { station: '5. Row', dist: '1000m', load: 'Standart Damper', rule: '1000m tamamlanmadan ayaklar çıkarılmaz.' },
    { station: '6. Farmers Carry', dist: '200m', load: active.farmers, rule: 'Kettlebell yalnız yere sabit konup dinlenilebilir.' },
    { station: '7. Sandbag Lunge', dist: '100m', load: active.sandbag, rule: 'Arka diz zemine hafif dokunmalı; torba düşerse ceza.' },
    { station: '8. Wall Ball', dist: '100 Tekrar', load: active.wallBall, rule: 'Tam paralel squat + hedef merkezine temas.' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionLabel}>RESMİ KATEGORİ AĞIRLIKLARI</Text>
      <View style={styles.tabs}>
        {RULEBOOK_DIVISIONS.map((d) => {
          const isActive = d.id === divId;
          return (
            <TouchableOpacity
              key={d.id}
              style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              onPress={() => setDivId(d.id)}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{d.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {rows.map((r) => (
        <View key={r.station} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{r.station}</Text>
            <Text style={styles.cardBadge}>{r.load}</Text>
          </View>
          <Text style={styles.cardDist}>Mesafe: {r.dist}</Text>
          <Text style={styles.cardRule}>{r.rule}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPaper },
  content: { padding: SPACING.md },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: COLORS.inkMuted, letterSpacing: 1.2, marginBottom: 8 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  tabBtn: { borderWidth: 1.5, borderColor: COLORS.inkPrimary, backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 8 },
  tabBtnActive: { backgroundColor: COLORS.signalYellow },
  tabText: { fontSize: 12, fontWeight: '800', color: COLORS.inkPrimary },
  tabTextActive: { color: COLORS.inkPrimary },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: COLORS.inkPrimary, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardTitle: { fontSize: 15, fontWeight: '900', color: COLORS.inkPrimary },
  cardBadge: { backgroundColor: COLORS.bgDark, color: COLORS.signalYellow, fontSize: 11, fontWeight: '900', paddingHorizontal: 8, paddingVertical: 3 },
  cardDist: { fontSize: 12, fontWeight: '800', color: COLORS.statusTeal, marginBottom: 4 },
  cardRule: { fontSize: 12, color: COLORS.inkMuted },
});
