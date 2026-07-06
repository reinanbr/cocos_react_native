import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { COLORS, PARAMS_INFO, PARAM_KEYS, CULTURAS, CATEGORIAS } from '../src/constants';
import { ParamKey, Relatorio } from '../src/types';
import { genId, saveHistoricoEntry, saveRelatorio, scoreLabel } from '../src/utils';
import { apiAnalisarRelatorio } from '../src/utils/api';
import { useApi } from '../src/hooks/useApi';
import {
  Card, PrimaryButton, Spinner, GaugeBar, StatusBadge,
  SectionLabel, ScoreRing, SecondaryButton, RecBox,
} from '../src/components';
import { ServerBanner } from '../src/components/ServerBanner';

type Etapa = 'meta' | 'params' | 'resultado';

export default function RelatorioScreen() {
  const [titulo, setTitulo]   = useState('');
  const [cultura, setCultura] = useState('');
  const [local, setLocal]     = useState('');
  const [valores, setValores] = useState<Partial<Record<ParamKey, string>>>({});
  const [etapa, setEtapa]     = useState<Etapa>('meta');
  const { state, run, reset } = useApi<Relatorio>();

  const preenchidos = PARAM_KEYS.filter(k => !isNaN(parseFloat(valores[k] ?? '')));

  const onAnalisar = async () => {
    if (preenchidos.length < 3) {
      Alert.alert('Atenção', 'Preencha pelo menos 3 parâmetros.'); return;
    }
    const parametros = preenchidos.map(k => ({ key: k, valor: parseFloat(valores[k]!) }));
    const result = await run(() =>
      apiAnalisarRelatorio({ titulo: titulo || 'Relatório', cultura, local, parametros }),
    );
    if (result) {
      await saveRelatorio(result.data);
      await saveHistoricoEntry({
        id: genId(), data: new Date().toISOString(), tipo: 'relatorio',
        titulo: `📋 ${result.data.titulo} — score ${result.data.scorePct}%`,
        paramKey: 'ph',
        status: result.data.scorePct >= 80 ? 'Ótimo' : result.data.scorePct >= 60 ? 'Regular' : 'Ruim',
        cor: scoreLabel(result.data.scorePct).cor,
        relatorio: result.data,
      });
      setEtapa('resultado');
    }
  };

  const onNovo = () => {
    reset(); setEtapa('meta'); setValores({});
    setTitulo(''); setCultura(''); setLocal('');
  };

  if (etapa === 'resultado' && state.status === 'success') {
    return <RelatorioResultado r={state.data} fromServer={state.fromServer} onNovo={onNovo} />;
  }

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
      {/* Etapa 1 — Meta */}
      {etapa === 'meta' && (
        <Card title="📋 Novo Relatório" desc="Preencha as informações antes de inserir os valores">
          <Text style={S.fieldLabel}>Título</Text>
          <TextInput style={S.input} value={titulo} onChangeText={setTitulo}
            placeholder="Ex: Talhão Norte — Safra 2025" placeholderTextColor={COLORS.textoSec} />

          <Text style={S.fieldLabel}>Local / Talhão</Text>
          <TextInput style={S.input} value={local} onChangeText={setLocal}
            placeholder="Ex: Fazenda São João, Talhão 3" placeholderTextColor={COLORS.textoSec} />

          <Text style={S.fieldLabel}>Cultura</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8, marginBottom: 4 }}>
            <View style={{ flexDirection: 'row', gap: 8, paddingRight: 8 }}>
              {CULTURAS.map(c => (
                <TouchableOpacity key={c} onPress={() => setCultura(c)}
                  style={[S.culturaChip, cultura === c && S.culturaChipActive]}>
                  <Text style={[S.culturaText, cultura === c && S.culturaTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <PrimaryButton label="Próximo: Inserir Valores →" onPress={() => setEtapa('params')} />
        </Card>
      )}

      {/* Etapa 2 — Params */}
      {etapa === 'params' && (
        <>
          <Card>
            <Text style={S.relMeta}>📋 {titulo || 'Relatório'}</Text>
            <Text style={S.relSubMeta}>
              {cultura || '—'} · {local || '—'} · {preenchidos.length} parâmetro(s) preenchido(s)
            </Text>
            <TouchableOpacity onPress={() => setEtapa('meta')} style={{ marginTop: 8 }}>
              <Text style={S.backBtn}>← Editar informações</Text>
            </TouchableOpacity>
          </Card>

          {(Object.entries(CATEGORIAS) as any[]).map(([catKey, catInfo]: any) => {
            const keys = PARAM_KEYS.filter(k => PARAMS_INFO[k].categoria === catKey);
            return (
              <Card key={catKey} style={{ borderColor: catInfo.cor + '55' }}>
                <View style={S.catRow}>
                  <View style={[S.catDot, { backgroundColor: catInfo.cor }]} />
                  <Text style={[S.catTitle, { color: catInfo.cor }]}>{catInfo.emoji} {catInfo.label}</Text>
                </View>
                {keys.map(k => {
                  const info = PARAMS_INFO[k];
                  const v    = valores[k] ?? '';
                  const hasVal = !isNaN(parseFloat(v));
                  return (
                    <View key={k} style={S.paramRow}>
                      <View style={S.paramRowLeft}>
                        <Text style={S.paramEmoji}>{info.emoji}</Text>
                        <View>
                          <Text style={S.paramNome}>{info.nome}</Text>
                          <Text style={S.paramIdeal}>Ideal: {info.ideal[0]}–{info.ideal[1]} {info.unidade}</Text>
                        </View>
                      </View>
                      <TextInput
                        style={[S.paramInput, hasVal && { borderColor: catInfo.cor }]}
                        keyboardType="decimal-pad" value={v}
                        onChangeText={txt => setValores(p => ({ ...p, [k]: txt }))}
                        placeholder="—" placeholderTextColor={COLORS.textoSec}
                      />
                      <Text style={S.paramUnit}>{info.unidade}</Text>
                    </View>
                  );
                })}
              </Card>
            );
          })}

          {state.status === 'loading'
            ? <Spinner label="Gerando relatório no servidor..." />
            : <PrimaryButton
                label={`📋 Gerar Relatório (${preenchidos.length} parâmetros)`}
                onPress={onAnalisar}
              />
          }

          {state.status === 'error' && (
            <View style={S.errorBox}><Text style={S.errorText}>⚠️ {state.message}</Text></View>
          )}
        </>
      )}
    </ScrollView>
  );
}

// ── Resultado ─────────────────────────────────────────────────────────────────

function RelatorioResultado({ r, fromServer, onNovo }: { r: Relatorio; fromServer: boolean; onNovo: () => void }) {
  const { label, cor } = scoreLabel(r.scorePct);
  const cats = Object.entries(CATEGORIAS) as any[];

  // Classify params by severity for the recommendations section
  const criticos  = r.params.filter(p => ['Muito ruim','Ruim'].includes(p.resultado.status));
  const atencao   = r.params.filter(p => p.resultado.status === 'Atenção');
  const otimos    = r.params.filter(p => ['Ótimo','Bom'].includes(p.resultado.status));

  // Summary that may come from server or be computed locally
  const resumo = (r as any).resumo ?? (
    r.scorePct >= 80
      ? `✅ Solo em excelente condição. ${otimos.length} parâmetro(s) na faixa ideal.`
      : r.scorePct >= 60
      ? `🟡 Solo razoável. ${criticos.length + atencao.length} parâmetro(s) precisam de atenção.`
      : r.scorePct >= 40
      ? `⚠️ Solo necessita correção. ${criticos.length} parâmetro(s) crítico(s) detectado(s).`
      : `🚨 Solo degradado. Corrija urgente: ${criticos.slice(0,3).map(p => p.resultado.nome).join(', ')}.`
  );

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
      <ServerBanner fromServer={fromServer} visible />

      {/* Score hero */}
      <View style={[S.scoreHero, { backgroundColor: cor + '18', borderColor: cor + '44' }]}>
        <ScoreRing pct={r.scorePct} cor={cor} size={100} />
        <View style={{ flex: 1 }}>
          <Text style={S.scoreTitle}>{r.titulo}</Text>
          <Text style={[S.scoreLabel, { color: cor }]}>{label}</Text>
          {r.cultura ? <Text style={S.scoreMeta}>🌾 {r.cultura}</Text> : null}
          {r.local   ? <Text style={S.scoreMeta}>📍 {r.local}</Text>   : null}
          <Text style={S.scoreMeta}>🗓 {new Date(r.data).toLocaleDateString('pt-BR')}</Text>
          <Text style={S.scoreMeta}>📊 {r.params.length} parâmetros analisados</Text>
        </View>
      </View>

      {/* Resumo geral */}
      <View style={S.resumoBox}>
        <Text style={S.resumoText}>{resumo}</Text>
        <View style={S.resumoPills}>
          {otimos.length  > 0 && <View style={[S.pill, { backgroundColor: COLORS.folhaPale  }]}><Text style={[S.pillTxt, { color: COLORS.folha   }]}>✅ {otimos.length} ideal{otimos.length !== 1 ? 'is' : ''}</Text></View>}
          {atencao.length > 0 && <View style={[S.pill, { backgroundColor: COLORS.solPale    }]}><Text style={[S.pillTxt, { color: COLORS.sol     }]}>⚠️ {atencao.length} atenção</Text></View>}
          {criticos.length> 0 && <View style={[S.pill, { backgroundColor: COLORS.alertaPale }]}><Text style={[S.pillTxt, { color: COLORS.alerta  }]}>🚨 {criticos.length} crítico{criticos.length !== 1 ? 's' : ''}</Text></View>}
        </View>
      </View>

      {/* Params por categoria */}
      {cats.map(([catKey, catInfo]: any) => {
        const catParams = r.params.filter(p => PARAMS_INFO[p.key].categoria === catKey);
        if (!catParams.length) return null;
        return (
          <Card key={catKey} style={{ borderColor: catInfo.cor + '55' }}>
            <View style={S.catRow}>
              <View style={[S.catDot, { backgroundColor: catInfo.cor }]} />
              <Text style={[S.catTitle, { color: catInfo.cor }]}>{catInfo.emoji} {catInfo.label}</Text>
            </View>
            {catParams.map(p => {
              const res = p.resultado;
              return (
                <View key={p.key} style={S.paramResultRow}>
                  <Text style={S.paramResultEmoji}>{res.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={S.paramResultTop}>
                      <Text style={S.paramResultNome}>{res.nome}</Text>
                      <Text style={[S.paramResultValor, { color: res.cor }]}>
                        {res.valor} <Text style={{ fontSize: 11, fontWeight: '400' }}>{res.unidade}</Text>
                      </Text>
                    </View>
                    <GaugeBar val={res.valor} min={res.min} max={res.max} ideal={res.ideal} cor={res.cor} />
                    <StatusBadge label={res.label} cor={res.cor} />
                  </View>
                </View>
              );
            })}
          </Card>
        );
      })}

      {/* Recomendações — críticos e atenção */}
      {(criticos.length > 0 || atencao.length > 0) && (
        <Card title="📋 Recomendações de Correção">
          {criticos.map(p => (
            <RecBox key={p.key} text={`${p.resultado.emoji} ${p.resultado.nome}: ${p.resultado.rec}`} status={p.resultado.status} />
          ))}
          {atencao.map(p => (
            <RecBox key={p.key} text={`${p.resultado.emoji} ${p.resultado.nome}: ${p.resultado.rec}`} status={p.resultado.status} />
          ))}
        </Card>
      )}

      <PrimaryButton label="📋 Novo Relatório" onPress={onNovo} color={COLORS.terra} />
      <SecondaryButton label="← Voltar ao Início" onPress={onNovo} />
    </ScrollView>
  );
}

const S = StyleSheet.create({
  scroll:{flex:1,backgroundColor:COLORS.bg}, content:{padding:16,paddingBottom:60},
  fieldLabel:{fontSize:12,fontWeight:'700',color:COLORS.textoSec,textTransform:'uppercase',letterSpacing:0.5,marginBottom:8,marginTop:14},
  input:{borderWidth:1.5,borderColor:COLORS.borda,borderRadius:10,padding:13,fontSize:15,color:COLORS.texto,backgroundColor:COLORS.bg},
  culturaChip:{paddingHorizontal:14,paddingVertical:8,borderRadius:20,borderWidth:1.5,borderColor:COLORS.borda,backgroundColor:COLORS.bg},
  culturaChipActive:{borderColor:COLORS.terra,backgroundColor:COLORS.terraPale},
  culturaText:{fontSize:13,fontWeight:'600',color:COLORS.textoSec},
  culturaTextActive:{color:COLORS.terra},
  relMeta:{fontSize:16,fontWeight:'700',color:COLORS.texto},
  relSubMeta:{fontSize:13,color:COLORS.textoSec,marginTop:4},
  backBtn:{fontSize:13,color:COLORS.terra,fontWeight:'700'},
  catRow:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:14},
  catDot:{width:10,height:10,borderRadius:5},
  catTitle:{fontSize:13,fontWeight:'700',textTransform:'uppercase',letterSpacing:0.5},
  paramRow:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:12,paddingBottom:12,borderBottomWidth:1,borderBottomColor:COLORS.borda},
  paramRowLeft:{flex:1,flexDirection:'row',alignItems:'center',gap:8},
  paramEmoji:{fontSize:22},
  paramNome:{fontSize:13,fontWeight:'700',color:COLORS.texto},
  paramIdeal:{fontSize:11,color:COLORS.textoSec,marginTop:2},
  paramInput:{width:72,borderWidth:1.5,borderColor:COLORS.borda,borderRadius:8,padding:8,fontSize:16,fontWeight:'700',color:COLORS.texto,textAlign:'center'},
  paramUnit:{fontSize:11,color:COLORS.textoSec,width:50},
  errorBox:{backgroundColor:COLORS.alertaPale,borderRadius:10,padding:14,marginBottom:12},
  errorText:{color:COLORS.alerta,fontSize:13,fontWeight:'600'},
  scoreHero:{flexDirection:'row',alignItems:'center',gap:18,borderRadius:16,borderWidth:2,padding:20,marginBottom:16},
  scoreTitle:{fontSize:17,fontWeight:'700',color:COLORS.texto,marginBottom:4},
  scoreLabel:{fontSize:15,fontWeight:'700',marginBottom:6},
  scoreMeta:{fontSize:12,color:COLORS.textoSec,marginTop:2},
  paramResultRow:{flexDirection:'row',gap:12,marginBottom:14,paddingBottom:14,borderBottomWidth:1,borderBottomColor:COLORS.borda},
  paramResultEmoji:{fontSize:28,paddingTop:2},
  paramResultTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  paramResultNome:{fontSize:14,fontWeight:'700',color:COLORS.texto},
  paramResultValor:{fontSize:16,fontWeight:'700'},
  resumoBox:{backgroundColor:COLORS.card,borderRadius:14,borderWidth:1.5,borderColor:COLORS.borda,padding:16,marginBottom:16},
  resumoText:{fontSize:14,lineHeight:22,color:COLORS.texto,marginBottom:10},
  resumoPills:{flexDirection:'row',flexWrap:'wrap',gap:8},
  pill:{paddingHorizontal:12,paddingVertical:5,borderRadius:20},
  pillTxt:{fontSize:12,fontWeight:'700'},
});
