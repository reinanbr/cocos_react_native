import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { COLORS } from '../src/constants';
import { loadHistorico } from '../src/utils';
import { apiHealth } from '../src/utils/api';

const CARDS = [
  { href: '/unico'    as const, emoji: '📍', title: 'Análise Única',       desc: 'Analise um parâmetro e veja se está na faixa ideal.',           color: COLORS.terra  },
  { href: '/serie'    as const, emoji: '📊', title: 'Série de Valores',    desc: 'Compare múltiplas medições com estatísticas completas.',        color: COLORS.folha  },
  { href: '/relatorio'as const, emoji: '📋', title: 'Relatório Completo',  desc: 'Analise todos os parâmetros de uma vez e obtenha um score.',    color: COLORS.agua   },
  { href: '/comparar' as const, emoji: '⚖️', title: 'Comparar Parâmetros', desc: 'Compare dois parâmetros lado a lado.',                         color: COLORS.sol    },
  { href: '/dashboard'as const, emoji: '🌡️', title: 'Dashboard',           desc: 'Resumo visual de todos os seus últimos relatórios.',            color: COLORS.roxo   },
  { href: '/historico'as const, emoji: '📁', title: 'Histórico',           desc: 'Todas as suas análises salvas localmente.',                     color: COLORS.terraLight },
];

export default function HomeScreen() {
  const [totalAnalises, setTotalAnalises] = useState(0);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    loadHistorico().then(h => setTotalAnalises(h.length));
    apiHealth().then(result => setApiOnline(result.online));
  }, []);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🌱</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>Bem-vindo ao COCOS</Text>
          <Text style={styles.heroSub}>Análise de Solo Inteligente para Agricultura Geral</Text>
        </View>
      </View>

      {/* Status pills */}
      <View style={styles.pills}>
        <View style={[styles.pill, { backgroundColor: apiOnline === true ? COLORS.folhaPale : apiOnline === false ? COLORS.alertaPale : COLORS.terraPale }]}>
          <View style={[styles.pillDot, { backgroundColor: apiOnline === true ? COLORS.folha : apiOnline === false ? COLORS.alerta : COLORS.textoSec }]} />
          <Text style={styles.pillText}>
            {apiOnline === null ? 'Verificando servidor...' : apiOnline ? 'Servidor online' : 'Modo offline'}
          </Text>
        </View>
        <View style={[styles.pill, { backgroundColor: COLORS.terraPale }]}>
          <Text style={styles.pillText}>📁 {totalAnalises} análises salvas</Text>
        </View>
      </View>

      {/* Feature cards */}
      <Text style={styles.sectionTitle}>O que deseja fazer?</Text>
      {CARDS.map(c => (
        <Link key={c.href} href={c.href} asChild>
          <TouchableOpacity activeOpacity={0.85} style={[styles.card, { borderColor: c.color + '44' }]}>
            <View style={[styles.iconBox, { backgroundColor: c.color }]}>
              <Text style={styles.cardEmoji}>{c.emoji}</Text>
            </View>
            <View style={styles.cardText}>
              <Text style={[styles.cardTitle, { color: c.color }]}>{c.title}</Text>
              <Text style={styles.cardDesc}>{c.desc}</Text>
            </View>
            <Text style={[styles.arrow, { color: c.color }]}>›</Text>
          </TouchableOpacity>
        </Link>
      ))}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>🌾 14 parâmetros disponíveis · Funciona offline</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 60 },
  hero: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.terra, borderRadius: 16, padding: 18, marginBottom: 14,
  },
  heroEmoji: { fontSize: 40 },
  heroTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 3, lineHeight: 18 },
  pills: { flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textoSec },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.texto, marginBottom: 12 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1.5,
    padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  iconBox: { width: 48, height: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardEmoji: { fontSize: 24 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 3 },
  cardDesc: { fontSize: 12, color: COLORS.textoSec, lineHeight: 17 },
  arrow: { fontSize: 26, fontWeight: '300' },
  footer: { marginTop: 12, alignItems: 'center' },
  footerText: { fontSize: 12, color: COLORS.textoSec },
});
