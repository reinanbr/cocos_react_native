import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants';

interface GaugeBarProps {
  val: number;
  min: number;
  max: number;
  ideal: [number, number];
  cor: string;
}

export const GaugeBar: React.FC<GaugeBarProps> = ({ val, min, max, ideal, cor }) => {
  const range = max - min || 1;
  const fillPct = Math.min(100, Math.max(2, ((val - min) / range) * 100));
  const idealLeft = ((ideal[0] - min) / range) * 100;
  const idealWidth = ((ideal[1] - ideal[0]) / range) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View style={[styles.idealZone, { left: `${idealLeft}%` as any, width: `${idealWidth}%` as any }]} />
        <View style={[styles.fill, { width: `${fillPct}%` as any, backgroundColor: cor }]} />
      </View>
      <View style={styles.labels}>
        <Text style={styles.labelText}>{min}</Text>
        <Text style={[styles.labelText, styles.idealLabel]}>✓ {ideal[0]} – {ideal[1]}</Text>
        <Text style={styles.labelText}>{max}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginVertical: 10 },
  track: {
    height: 14, borderRadius: 7,
    backgroundColor: COLORS.gaugeTrack,
    overflow: 'hidden', position: 'relative',
  },
  idealZone: {
    position: 'absolute', top: 0, bottom: 0,
    backgroundColor: 'rgba(45,106,45,0.2)',
    borderLeftWidth: 2, borderRightWidth: 2, borderColor: COLORS.folha,
  },
  fill: { height: '100%', borderRadius: 7 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  labelText: { fontSize: 10, color: COLORS.textoSec },
  idealLabel: { color: COLORS.folha, fontWeight: '700' },
});
