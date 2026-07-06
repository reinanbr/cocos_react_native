import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { COLORS, PARAMS_INFO, CATEGORIAS, PARAM_KEYS } from '../src/constants';
import { Relatorio } from '../src/types';
import { loadRelatorios, scoreLabel, formatDate } from '../src/utils';
import { ScoreRing, Card, EmptyState } from '../src/components';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ParamStat {
  key: string;
  nome: string;
  emoji: string;
  mean: number;
  unidade: string;
  cor: string;
  inIdeal: boolean;
  n: number;
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const [relatorios, setRelatorios] = useState<Relatorio[]>([]);
  const [refreshing, setRefreshing]  = useState(false);

  const load = async () => setRelatorios(await loadRelatorios());
  useFocusEffect(useCallback(() => { load(); }, []));
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  // Aggregate mean per parameter across all reports
  const paramStats: ParamStat[] = PARAM_KEYS.map(key => {
    const vals = relatorios.flatMap(r => r.params.filter(p => p.key === key).map(p => p.valor));
    if (!vals.length) return null;
    const mean    = vals.reduce((a, b) => a + b, 0) / vals.length;
    const info    = PARAMS_INFO[key];
    const inIdeal = mean >= info.ideal[0] && mean <= info.ideal[1];
    const cor     = inIdeal ? COLORS.folha : mean < info.ideal[0] ? COLORS.atencao : COLORS.alerta;
    return { key, nome: info.nome, emoji: info.emoji, mean: +mean.toFixed(2), unidade: info.unidade, cor, inIdeal, n: vals.length };
  }).filter((x): x is ParamStat => x !== null);

  const avgScore   = relatorios.length ? Math.round(relatorios.reduce((a, r) => a + r.scorePct, 0) / relatorios.length) : 0;
  const critCount  = paramStats.filter(p => !p.inIdeal).length;
  const okCount    = paramStats.filter(p =>  p.inIdeal).length;
  const { label: globalLabel, cor: globalCor } = scoreLabel(avgScore);

  if (relatorios.length === 0) {
    return (
      <ScrollView style={S.scroll} contentContainerStyle={S.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.folha]} />}>
        <EmptyState emoji="🌡️" title="Dashboard vazio"
          desc="Gere pelo menos um Relatório Completo para ver o resumo do seu solo aqui." />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.folha]} />}
      showsVerticalScrollIndicator={false}>

      {/* ── Hero ── */}
      <View style={[S.hero, { backgroundColor: globalCor + '18', borderColor: globalCor + '44' }]}>
        <ScoreRing pct={avgScore} cor={globalCor} size={90} />
        <View style={{ flex: 1 }}>
          <Text style={S.heroTitle}>Score Médio do Solo</Text>
          <Text style={[S.heroLabel, { color: globalCor }]}>{globalLabel}</Text>
          <Text style={S.heroMeta}>{relatorios.length} relatório{relatorios.length !== 1 ? 's' : ''} · {paramStats.length} parâmetros</Text>
          <View style={S.heroStats}>
            <View style={[S.heroPill, { backgroundColor: COLORS.folhaPale }]}>
              <Text style={[S.heroPillText, { color: COLORS.folha }]}>✅ {okCount} ideal{okCount !== 1 ? 'is' : ''}</Text>
            </View>
            {critCount > 0 && (
              <View style={[S.heroPill, { backgroundColor: COLORS.alertaPale }]}>
                <Text style={[S.heroPillText, { color: COLORS.alerta }]}>⚠️ {critCount} fora</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* ── Score evolution ── */}
      <Card title="📈 Evolução do Score">
        <View style={S.scoreHistory}>
          {[...relatorios].reverse().slice(0, 8).map(r => {
            const { cor } = scoreLabel(r.scorePct);
            const h = Math.max(16, Math.round((r.scorePct / 100) * 80));
            return (
              <View key={r.id} style={S.scoreBar}>
                <Text style={[S.scoreBarNum, { color: cor }]}>{r.scorePct}</Text>
                <View style={[S.scoreBarFill, { height: h, backgroundColor: cor }]} />
                <Text style={S.scoreBarDate}>{formatDate(r.data).slice(0, 5)}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* ── Params por categoria ── */}
      {(Object.entries(CATEGORIAS) as [string, typeof CATEGORIAS[keyof typeof CATEGORIAS]][]).map(([catKey, catInfo]) => {
        const catParams = paramStats.filter(p => PARAMS_INFO[p.key as keyof typeof PARAMS_INFO]?.categoria === catKey);
        if (!catParams.length) return null;
        return (
          <Card key={catKey} style={{ borderColor: catInfo.cor + '55' }}>
            <View style={S.catRow}>
              <View style={[S.catDot, { backgroundColor: catInfo.cor }]} />
              <Text style={[S.catTitle, { color: catInfo.cor }]}>{catInfo.emoji} {catInfo.label}</Text>
            </View>
            {catParams.map(p => {
              const info  = PARAMS_INFO[p.key as keyof typeof PARAMS_INFO];
              const range = (info.max - info.min) || 1;
              const fillW = Math.min(100, Math.max(2, ((p.mean - info.min) / range) * 100));
              return (
                <View key={p.key} style={S.paramRow}>
                  <Text style={S.paramEmoji}>{p.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={S.paramTop}>
                      <Text style={S.paramNome}>{p.nome}</Text>
                      <Text style={[S.paramVal, { color: p.cor }]}>
                        {p.mean} <Text style={{ fontSize: 10, fontWeight: '400' }}>{p.unidade}</Text>
                      </Text>
                    </View>
                    {/* mini gauge */}
                    <View style={S.paramBar}>
                      <View style={[S.paramBarFill, { width: `${fillW}%` as any, backgroundColor: p.cor }]} />
                    </View>
                    <Text style={[S.paramStatus, { color: p.cor }]}>
                      {p.inIdeal ? '✅ Na faixa ideal' : '⚠️ Fora da faixa'} · {p.n} medição{p.n !== 1 ? 'ões' : ''}
                    </Text>
                  </View>
                </View>
              );
            })}
          </Card>
        );
      })}

      {/* ── Últimos relatórios ── */}
      <Card title="📋 Últimos Relatórios">
        {relatorios.slice(0, 6).map(r => {
          const { cor } = scoreLabel(r.scorePct);
          return (
            <View key={r.id} style={S.relRow}>
              <ScoreRing pct={r.scorePct} cor={cor} size={52} />
              <View style={{ flex: 1 }}>
                <Text style={S.relTitulo} numberOfLines={1}>{r.titulo}</Text>
                {r.cultura ? <Text style={S.relMeta}>🌾 {r.cultura}</Text> : null}
                {r.local   ? <Text style={S.relMeta}>📍 {r.local}</Text>   : null}
                <Text style={S.relMeta}>🗓 {formatDate(r.data)} · {r.params.length} parâmetros</Text>
              </View>
            </View>
          );
        })}
      </Card>
    </ScrollView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const S = StyleSheet.create({
  scroll:        { flex: 1, backgroundColor: COLORS.bg },
  content:       { padding: 16, paddingBottom: 60 },
  hero:          { flexDirection: 'row', alignItems: 'center', gap: 18, borderRadius: 16, borderWidth: 2, padding: 18, marginBottom: 16 },
  heroTitle:     { fontSize: 14, fontWeight: '700', color: COLORS.texto },
  heroLabel:     { fontSize: 18, fontWeight: '700', marginTop: 2, marginBottom: 4 },
  heroMeta:      { fontSize: 11, color: COLORS.textoSec },
  heroStats:     { flexDirection: 'row', gap: 8, marginTop: 8 },
  heroPill:      { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  heroPillText:  { fontSize: 12, fontWeight: '700' },
  scoreHistory:  { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 120, paddingTop: 10 },
  scoreBar:      { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  scoreBarNum:   { fontSize: 10, fontWeight: '700', marginBottom: 3 },
  scoreBarFill:  { width: '100%', borderRadius: 4, minHeight: 16 },
  scoreBarDate:  { fontSize: 9, color: COLORS.textoSec, marginTop: 4, textAlign: 'center' },
  catRow:        { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  catDot:        { width: 10, height: 10, borderRadius: 5 },
  catTitle:      { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  paramRow:      { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 14 },
  paramEmoji:    { fontSize: 22, paddingTop: 2 },
  paramTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  paramNome:     { fontSize: 13, fontWeight: '700', color: COLORS.texto, flex: 1 },
  paramVal:      { fontSize: 15, fontWeight: '700' },
  paramBar:      { height: 8, backgroundColor: COLORS.borda, borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  paramBarFill:  { height: '100%', borderRadius: 4 },
  paramStatus:   { fontSize: 11 },
  relRow:        { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borda },
  relTitulo:     { fontSize: 14, fontWeight: '700', color: COLORS.texto, marginBottom: 2 },
  relMeta:       { fontSize: 11, color: COLORS.textoSec, marginTop: 1 },
});
