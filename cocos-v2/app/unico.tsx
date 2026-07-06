import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Alert } from 'react-native';
import Slider from '@react-native-community/slider';
import { COLORS, PARAMS_INFO } from '../src/constants';
import { ParamKey, ResultadoUnico } from '../src/types';
import { genId, saveHistoricoEntry } from '../src/utils';
import { apiAnalisarUnico } from '../src/utils/api';
import { useApi } from '../src/hooks/useApi';
import {
  Card, ParamGrid, HintBox, PrimaryButton, Spinner,
  GaugeBar, RecBox, StatusBadge, SectionLabel,
} from '../src/components';
import { ServerBanner } from '../src/components/ServerBanner';

export default function UnicoScreen() {
  const [param, setParam] = useState<ParamKey | null>(null);
  const [val, setVal]     = useState('');
  const { state, run }    = useApi<ResultadoUnico>();

  const onSelectParam = (key: ParamKey) => {
    setParam(key);
    const info = PARAMS_INFO[key];
    setVal(((info.ideal[0] + info.ideal[1]) / 2).toFixed(info.step < 0.1 ? 2 : 1));
  };

  const onSlider = (v: number) => {
    if (param) setVal(v.toFixed(PARAMS_INFO[param].step < 0.1 ? 2 : 1));
  };

  const onAnalisar = async () => {
    if (!param) { Alert.alert('Atenção', 'Selecione um parâmetro.'); return; }
    const v = parseFloat(val);
    if (isNaN(v)) { Alert.alert('Atenção', 'Digite um valor válido.'); return; }

    const result = await run(() => apiAnalisarUnico(param, v));
    if (result) {
      await saveHistoricoEntry({
        id: genId(), data: new Date().toISOString(), tipo: 'unico',
        titulo: `${result.data.emoji} ${result.data.nome}: ${v} ${result.data.unidade}`,
        paramKey: param, valor: v, status: result.data.status, cor: result.data.cor,
      });
    }
  };

  const info = param ? PARAMS_INFO[param] : null;

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
      <Card title="🌍 Selecione o Parâmetro" desc="Toque no parâmetro que você mediu no terreno">
        <ParamGrid onSelect={onSelectParam} selected={param} />
        {info && (
          <View style={{ marginTop: 14 }}>
            <Text style={S.label}>Valor de {info.nome}</Text>
            <TextInput
              style={S.bigInput} keyboardType="decimal-pad"
              value={val} onChangeText={setVal}
              placeholder={`${info.ideal[0]} – ${info.ideal[1]}`}
              placeholderTextColor={COLORS.textoSec}
            />
            <View style={S.unitBadge}><Text style={S.unitText}>{info.unidade}</Text></View>
            <Slider
              style={S.slider}
              minimumValue={info.min} maximumValue={info.max} step={info.step}
              value={parseFloat(val) || info.ideal[0]}
              onValueChange={onSlider}
              minimumTrackTintColor={COLORS.folha}
              maximumTrackTintColor={COLORS.borda}
              thumbTintColor={COLORS.terra}
            />
            <View style={S.sliderRow}>
              <Text style={S.sliderLbl}>{info.min}</Text>
              <Text style={[S.sliderLbl, { color: COLORS.folha, fontWeight: '700' }]}>
                ✓ {info.ideal[0]}–{info.ideal[1]}
              </Text>
              <Text style={S.sliderLbl}>{info.max}</Text>
            </View>
            <HintBox text={info.hint} />
            <PrimaryButton
              label={state.status === 'loading' ? 'Analisando...' : '🔍 Analisar'}
              onPress={onAnalisar}
              disabled={state.status === 'loading'}
            />
          </View>
        )}
      </Card>

      {state.status === 'loading' && <Spinner label="Consultando servidor..." />}

      {state.status === 'error' && (
        <View style={S.errorBox}>
          <Text style={S.errorText}>⚠️ {state.message}</Text>
        </View>
      )}

      {state.status === 'success' && (
        <>
          <ServerBanner fromServer={state.fromServer} visible />
          <ResultCard r={state.data} />
        </>
      )}
    </ScrollView>
  );
}

function ResultCard({ r }: { r: ResultadoUnico }) {
  return (
    <View style={[S.resultCard, { borderColor: r.cor + '55' }]}>
      <View style={[S.resultHead, { backgroundColor: r.cor + '18' }]}>
        <Text style={S.rEmoji}>{r.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={S.rTitle}>{r.nome}</Text>
          <Text style={[S.rValor, { color: r.cor }]}>
            {r.valor} <Text style={S.rUnit}>{r.unidade}</Text>
          </Text>
          <StatusBadge label={r.label} cor={r.cor} />
        </View>
      </View>
      <View style={S.resultBody}>
        <SectionLabel text="POSIÇÃO NA ESCALA" />
        <GaugeBar val={r.valor} min={r.min} max={r.max} ideal={r.ideal} cor={r.cor} />
        <RecBox text={r.rec} status={r.status} />
        {r.dica && <HintBox text={r.dica} />}
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 60 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textoSec, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  bigInput: { width: '100%', padding: 14, fontSize: 26, fontWeight: '600', borderWidth: 2, borderColor: COLORS.borda, borderRadius: 10, backgroundColor: COLORS.bg, color: COLORS.texto },
  unitBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.terraPale, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, marginTop: 6 },
  unitText: { fontSize: 12, color: COLORS.textoSec },
  slider: { width: '100%', height: 40, marginTop: 10 },
  sliderRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderLbl: { fontSize: 10, color: COLORS.textoSec },
  errorBox: { backgroundColor: COLORS.alertaPale, borderRadius: 10, padding: 14, marginBottom: 12 },
  errorText: { color: COLORS.alerta, fontSize: 13, fontWeight: '600' },
  resultCard: { borderRadius: 16, borderWidth: 2, overflow: 'hidden', marginBottom: 20 },
  resultHead: { padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rEmoji: { fontSize: 34 },
  rTitle: { fontSize: 16, fontWeight: '700', color: COLORS.texto },
  rValor: { fontSize: 34, fontWeight: '700', lineHeight: 40, marginTop: 2 },
  rUnit: { fontSize: 15, fontWeight: '400' },
  resultBody: { padding: 18 },
});
