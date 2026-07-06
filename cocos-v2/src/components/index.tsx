import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { COLORS, PARAMS_INFO, PARAM_KEYS, CATEGORIAS } from '../constants';
import { ParamKey, ClassificationStatus } from '../types';

// Re-export GaugeBar so screens can import it from '../src/components'
export { GaugeBar } from './GaugeBar';

// ── RecBox ────────────────────────────────────────────────────────────────────
export const RecBox: React.FC<{ text: string; status: ClassificationStatus }> = ({ text, status }) => {
  const isRuim = status === 'Ruim' || status === 'Muito ruim';
  const isAtencao = status === 'Atenção' || status === 'Regular';
  return (
    <View style={[styles.recBox, {
      backgroundColor: isRuim ? COLORS.alertaPale : isAtencao ? COLORS.hintBg : COLORS.folhaPale,
      borderLeftColor: isRuim ? COLORS.alerta : isAtencao ? COLORS.atencao : COLORS.folha,
    }]}>
      <Text style={styles.recText}>{text}</Text>
    </View>
  );
};

// ── StatusBadge ───────────────────────────────────────────────────────────────
export const StatusBadge: React.FC<{ label: string; cor: string }> = ({ label, cor }) => (
  <View style={[styles.badge, { backgroundColor: cor + '22', borderColor: cor + '55' }]}>
    <Text style={[styles.badgeText, { color: cor }]}>{label}</Text>
  </View>
);

// ── Card ──────────────────────────────────────────────────────────────────────
export const Card: React.FC<{ title?: string; desc?: string; children: React.ReactNode; style?: any }> = ({ title, desc, children, style }) => (
  <View style={[styles.card, style]}>
    {title && <Text style={styles.cardTitle}>{title}</Text>}
    {desc  && <Text style={styles.cardDesc}>{desc}</Text>}
    {children}
  </View>
);

// ── Spinner ───────────────────────────────────────────────────────────────────
export const Spinner: React.FC<{ label?: string }> = ({ label }) => (
  <View style={styles.spinnerContainer}>
    <ActivityIndicator size="large" color={COLORS.folha} />
    {label && <Text style={styles.spinnerText}>{label}</Text>}
  </View>
);

// ── SectionLabel ──────────────────────────────────────────────────────────────
export const SectionLabel: React.FC<{ text: string }> = ({ text }) => (
  <Text style={styles.sectionLabel}>{text}</Text>
);

// ── HintBox ───────────────────────────────────────────────────────────────────
export const HintBox: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.hintBox}>
    <Text style={styles.hintText}>📌 {text}</Text>
  </View>
);

// ── PrimaryButton ─────────────────────────────────────────────────────────────
export const PrimaryButton: React.FC<{ label: string; onPress: () => void; disabled?: boolean; color?: string }> = ({ label, onPress, disabled, color }) => (
  <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.8}
    style={[styles.primaryBtn, { backgroundColor: color ?? COLORS.folha }, disabled && styles.primaryBtnDisabled]}>
    <Text style={styles.primaryBtnText}>{label}</Text>
  </TouchableOpacity>
);

// ── SecondaryButton ───────────────────────────────────────────────────────────
export const SecondaryButton: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.secondaryBtn}>
    <Text style={styles.secondaryBtnText}>{label}</Text>
  </TouchableOpacity>
);

// ── ScoreRing ─────────────────────────────────────────────────────────────────
export const ScoreRing: React.FC<{ pct: number; cor: string; size?: number }> = ({ pct, cor, size = 90 }) => (
  <View style={[styles.scoreRing, {
    width: size, height: size, borderRadius: size / 2,
    borderColor: cor, borderWidth: 5, backgroundColor: cor + '15',
  }]}>
    <Text style={[styles.scoreNum, { color: cor, fontSize: size * 0.28 }]}>{pct}</Text>
    <Text style={[styles.scoreSub, { color: cor }]}>/ 100</Text>
  </View>
);

// ── ParamGrid with categories ─────────────────────────────────────────────────
export const ParamGrid: React.FC<{ onSelect: (k: ParamKey) => void; selected: ParamKey | null }> = ({ onSelect, selected }) => {
  const cats = Object.entries(CATEGORIAS) as [keyof typeof CATEGORIAS, typeof CATEGORIAS[keyof typeof CATEGORIAS]][];
  return (
    <View>
      {cats.map(([catKey, catInfo]) => {
        const keys = PARAM_KEYS.filter(k => PARAMS_INFO[k].categoria === catKey);
        return (
          <View key={catKey} style={{ marginBottom: 14 }}>
            <View style={styles.catHeader}>
              <View style={[styles.catDot, { backgroundColor: catInfo.cor }]} />
              <Text style={[styles.catLabel, { color: catInfo.cor }]}>{catInfo.emoji} {catInfo.label}</Text>
            </View>
            <View style={styles.paramGrid}>
              {keys.map(key => {
                const info = PARAMS_INFO[key];
                const isSel = selected === key;
                return (
                  <TouchableOpacity key={key} onPress={() => onSelect(key)} activeOpacity={0.7}
                    style={[styles.paramBtn, isSel && { borderColor: catInfo.cor, backgroundColor: catInfo.cor + '15' }]}>
                    <Text style={styles.paramEmoji}>{info.emoji}</Text>
                    <Text style={[styles.paramLabel, isSel && { color: catInfo.cor }]} numberOfLines={2}>{info.nome}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
};

// ── EmptyState ────────────────────────────────────────────────────────────────
export const EmptyState: React.FC<{ emoji: string; title: string; desc: string }> = ({ emoji, title, desc }) => (
  <View style={styles.emptyState}>
    <Text style={styles.emptyEmoji}>{emoji}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyDesc}>{desc}</Text>
  </View>
);

// ── Divider ───────────────────────────────────────────────────────────────────
export const Divider: React.FC = () => <View style={styles.divider} />;

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  recBox: { borderLeftWidth: 4, borderRadius: 10, padding: 14, marginTop: 14 },
  recText: { fontSize: 14, lineHeight: 22, color: COLORS.texto },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, marginTop: 6 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.borda, padding: 20, marginBottom: 16 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: COLORS.terra, marginBottom: 4 },
  cardDesc: { fontSize: 13, color: COLORS.textoSec, marginBottom: 16, lineHeight: 20 },
  spinnerContainer: { alignItems: 'center', paddingVertical: 32 },
  spinnerText: { marginTop: 12, fontSize: 14, color: COLORS.textoSec },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textoSec, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.6 },
  hintBox: { backgroundColor: COLORS.hintBg, borderWidth: 1, borderColor: COLORS.hintBorder, borderRadius: 8, padding: 10, marginTop: 10 },
  hintText: { fontSize: 12, color: COLORS.textoSec, lineHeight: 18 },
  primaryBtn: { borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 14 },
  primaryBtnDisabled: { backgroundColor: '#ccc' },
  primaryBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  secondaryBtn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 10, borderWidth: 2, borderColor: COLORS.borda },
  secondaryBtnText: { color: COLORS.textoSec, fontSize: 15, fontWeight: '700' },
  scoreRing: { alignItems: 'center', justifyContent: 'center' },
  scoreNum: { fontWeight: '700', lineHeight: 28 },
  scoreSub: { fontSize: 11, fontWeight: '600', marginTop: -2 },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  catLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  paramGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  paramBtn: {
    width: '47%', paddingVertical: 12, paddingHorizontal: 10,
    borderWidth: 1.5, borderColor: COLORS.borda, backgroundColor: COLORS.bg,
    borderRadius: 10, alignItems: 'center',
  },
  paramEmoji: { fontSize: 22, marginBottom: 4 },
  paramLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textoSec, textAlign: 'center', lineHeight: 16 },
  emptyState: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  emptyEmoji: { fontSize: 48, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.texto, marginBottom: 8, textAlign: 'center' },
  emptyDesc: { fontSize: 14, color: COLORS.textoSec, textAlign: 'center', lineHeight: 20 },
  divider: { height: 1, backgroundColor: COLORS.borda, marginVertical: 14 },
});
