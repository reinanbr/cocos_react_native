import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Alert } from 'react-native';
import { COLORS, PARAMS_INFO } from '../src/constants';
import { ParamKey, ResultadoUnico } from '../src/types';
import { apiComparar } from '../src/utils/api';
import { useApi } from '../src/hooks/useApi';
import { Card, ParamGrid, PrimaryButton, Spinner, GaugeBar, StatusBadge, RecBox } from '../src/components';
import { ServerBanner } from '../src/components/ServerBanner';

interface CompResult { a: ResultadoUnico; b: ResultadoUnico }
interface Side { param: ParamKey | null; val: string }

const STATUS_RANK = ['Ótimo','Bom','Regular','Atenção','Ruim','Muito ruim'];

export default function CompararScreen() {
  const [sideA, setSideA] = useState<Side>({ param: null, val: '' });
  const [sideB, setSideB] = useState<Side>({ param: null, val: '' });
  const { state, run }    = useApi<CompResult>();

  const midpoint = (k: ParamKey) => {
    const info = PARAMS_INFO[k];
    return ((info.ideal[0]+info.ideal[1])/2).toFixed(info.step<0.1?2:1);
  };

  const onComparar = async () => {
    if (!sideA.param || !sideB.param) { Alert.alert('Atenção','Selecione os dois parâmetros.'); return; }
    const vA = parseFloat(sideA.val), vB = parseFloat(sideB.val);
    if (isNaN(vA)||isNaN(vB)) { Alert.alert('Atenção','Insira valores válidos.'); return; }
    await run(() => apiComparar({ parametro: sideA.param!, valor: vA }, { parametro: sideB.param!, valor: vB }));
  };

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
      <Text style={S.pageDesc}>Compare dois parâmetros lado a lado para ver como cada um está em relação ao ideal</Text>

      <Card title="🔵 Parâmetro A" style={{ borderColor: COLORS.agua+'66' }}>
        <ParamGrid onSelect={k => setSideA({ param:k, val:midpoint(k) })} selected={sideA.param} />
        {sideA.param && (
          <SideInput
            info={PARAMS_INFO[sideA.param]} val={sideA.val}
            onChange={v=>setSideA(p=>({...p,val:v}))} accent={COLORS.agua}
          />
        )}
      </Card>

      <Card title="🟠 Parâmetro B" style={{ borderColor: COLORS.sol+'66' }}>
        <ParamGrid onSelect={k => setSideB({ param:k, val:midpoint(k) })} selected={sideB.param} />
        {sideB.param && (
          <SideInput
            info={PARAMS_INFO[sideB.param]} val={sideB.val}
            onChange={v=>setSideB(p=>({...p,val:v}))} accent={COLORS.sol}
          />
        )}
      </Card>

      {state.status === 'loading'
        ? <Spinner label="Comparando no servidor..." />
        : <PrimaryButton
            label="⚖️ Comparar"
            onPress={onComparar}
            disabled={!sideA.param || !sideB.param || !sideA.val || !sideB.val}
          />
      }

      {state.status === 'error' && (
        <View style={S.errorBox}><Text style={S.errorText}>⚠️ {state.message}</Text></View>
      )}

      {state.status === 'success' && (
        <>
          <ServerBanner fromServer={state.fromServer} visible />
          <View style={S.compRow}>
            <CompCard r={state.data.a} letter="A" accent={COLORS.agua} />
            <CompCard r={state.data.b} letter="B" accent={COLORS.sol}  />
          </View>
          <Card title="📊 Análise Comparativa">
            <CompLine label="Parâmetro A" val={`${state.data.a.valor} ${state.data.a.unidade}`} status={state.data.a.status} cor={state.data.a.cor} />
            <CompLine label="Parâmetro B" val={`${state.data.b.valor} ${state.data.b.unidade}`} status={state.data.b.status} cor={state.data.b.cor} />
            <View style={S.winner}>
              <Text style={S.winnerText}>
                {state.data.a.status === state.data.b.status
                  ? '🤝 Ambos em situação semelhante'
                  : `🏆 Parâmetro ${STATUS_RANK.indexOf(state.data.a.status) <= STATUS_RANK.indexOf(state.data.b.status) ? 'A' : 'B'} está em melhor condição`
                }
              </Text>
            </View>
            <RecBox text={state.data.a.rec} status={state.data.a.status} />
            <RecBox text={state.data.b.rec} status={state.data.b.status} />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function SideInput({ info, val, onChange, accent }: any) {
  return (
    <View style={{ marginTop: 12 }}>
      <TextInput
        style={[S.input, { borderColor: accent }]}
        keyboardType="decimal-pad" value={val} onChangeText={onChange}
        placeholder={`${info.ideal[0]} – ${info.ideal[1]} ${info.unidade}`}
        placeholderTextColor={COLORS.textoSec}
      />
      <Text style={S.idealHint}>Ideal: {info.ideal[0]}–{info.ideal[1]} {info.unidade}</Text>
    </View>
  );
}

function CompCard({ r, letter, accent }: { r: ResultadoUnico; letter: string; accent: string }) {
  return (
    <View style={[S.compCard, { borderColor: accent+'66' }]}>
      <View style={[S.compHead, { backgroundColor: accent+'18' }]}>
        <View style={[S.letterBadge, { backgroundColor: accent }]}>
          <Text style={S.letterText}>{letter}</Text>
        </View>
        <Text style={S.compEmoji}>{r.emoji}</Text>
      </View>
      <View style={S.compBody}>
        <Text style={S.compNome} numberOfLines={2}>{r.nome}</Text>
        <Text style={[S.compValor, { color: r.cor }]}>{r.valor}</Text>
        <Text style={S.compUnit}>{r.unidade}</Text>
        <StatusBadge label={r.label} cor={r.cor} />
        <GaugeBar val={r.valor} min={r.min} max={r.max} ideal={r.ideal} cor={r.cor} />
      </View>
    </View>
  );
}

function CompLine({ label, val, status, cor }: any) {
  return (
    <View style={S.compLine}>
      <Text style={S.compLineLabel}>{label}</Text>
      <Text style={S.compLineVal}>{val}</Text>
      <Text style={[S.compLineStatus, { color: cor }]}>{status}</Text>
    </View>
  );
}

const S = StyleSheet.create({
  scroll:{flex:1,backgroundColor:COLORS.bg}, content:{padding:16,paddingBottom:60},
  pageDesc:{fontSize:13,color:COLORS.textoSec,lineHeight:20,marginBottom:16},
  input:{borderWidth:2,borderRadius:10,padding:13,fontSize:20,fontWeight:'700',color:COLORS.texto},
  idealHint:{fontSize:11,color:COLORS.textoSec,marginTop:4},
  errorBox:{backgroundColor:COLORS.alertaPale,borderRadius:10,padding:14,marginBottom:12},
  errorText:{color:COLORS.alerta,fontSize:13,fontWeight:'600'},
  compRow:{flexDirection:'row',gap:10,marginTop:4,marginBottom:12},
  compCard:{flex:1,borderRadius:14,borderWidth:2,overflow:'hidden'},
  compHead:{padding:14,flexDirection:'row',alignItems:'center',gap:8},
  letterBadge:{width:28,height:28,borderRadius:14,alignItems:'center',justifyContent:'center'},
  letterText:{color:COLORS.white,fontWeight:'700',fontSize:14},
  compEmoji:{fontSize:24},
  compBody:{padding:12},
  compNome:{fontSize:12,fontWeight:'700',color:COLORS.texto,marginBottom:4},
  compValor:{fontSize:26,fontWeight:'700',lineHeight:30},
  compUnit:{fontSize:11,color:COLORS.textoSec},
  compLine:{flexDirection:'row',alignItems:'center',paddingVertical:10,borderBottomWidth:1,borderBottomColor:COLORS.borda},
  compLineLabel:{flex:1,fontSize:13,fontWeight:'700',color:COLORS.textoSec},
  compLineVal:{fontSize:13,fontWeight:'700',color:COLORS.texto,marginRight:8},
  compLineStatus:{fontSize:12,fontWeight:'700'},
  winner:{backgroundColor:COLORS.folhaPale,borderRadius:10,padding:12,marginTop:8,alignItems:'center'},
  winnerText:{fontSize:14,fontWeight:'700',color:COLORS.folha,textAlign:'center'},
});
