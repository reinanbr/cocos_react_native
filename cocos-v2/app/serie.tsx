import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { COLORS, PARAMS_INFO } from '../src/constants';
import { ParamKey, SeriesItem, ResultadoSerie } from '../src/types';
import { genId, saveHistoricoEntry } from '../src/utils';
import { apiAnalisarSerie } from '../src/utils/api';
import { useApi } from '../src/hooks/useApi';
import {
  Card, ParamGrid, PrimaryButton, Spinner,
  GaugeBar, RecBox, StatusBadge, SectionLabel,
} from '../src/components';
import { ServerBanner } from '../src/components/ServerBanner';

export default function SerieScreen() {
  const [param, setParam]   = useState<ParamKey | null>(null);
  const [items, setItems]   = useState<SeriesItem[]>([{ id:1,val:'' },{ id:2,val:'' },{ id:3,val:'' }]);
  const [nextId, setNextId] = useState(4);
  const { state, run }      = useApi<ResultadoSerie>();

  const onSelectParam = (key: ParamKey) => {
    setParam(key);
    setItems([{ id:1,val:'' },{ id:2,val:'' },{ id:3,val:'' }]);
    setNextId(4);
  };

  const addItem    = () => { setItems(p => [...p, { id:nextId, val:'' }]); setNextId(n=>n+1); };
  const removeItem = (id: number) => setItems(p => p.filter(x=>x.id!==id));
  const updateItem = (id: number, val: string) => setItems(p => p.map(x=>x.id===id?{...x,val}:x));

  const onAnalisar = async () => {
    if (!param) { Alert.alert('Atenção','Selecione um parâmetro.'); return; }
    const nums = items.map(x=>parseFloat(x.val)).filter(v=>!isNaN(v));
    if (nums.length < 2) { Alert.alert('Atenção','Insira pelo menos 2 valores.'); return; }

    const result = await run(() => apiAnalisarSerie(param, nums));
    if (result) {
      await saveHistoricoEntry({
        id: genId(), data: new Date().toISOString(), tipo: 'serie',
        titulo: `${result.data.emoji} ${result.data.nome} — ${result.data.n} medições (média ${result.data.mean})`,
        paramKey: param, media: result.data.mean, status: result.data.status, cor: result.data.cor,
      });
    }
  };

  const info = param ? PARAMS_INFO[param] : null;

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
      <Card title="📊 Análise de Série" desc="Insira medições de diferentes pontos ou datas do terreno">
        <ParamGrid onSelect={onSelectParam} selected={param} />
        {info && (
          <View style={{ marginTop: 14 }}>
            <View style={S.paramRow}>
              <Text style={S.paramName}>{info.nome}</Text>
              <Text style={S.paramUnit}> — {info.unidade}</Text>
            </View>
            {items.map((item, i) => (
              <View key={item.id} style={S.seriesRow}>
                <View style={S.num}><Text style={S.numText}>{i+1}</Text></View>
                <TextInput
                  style={S.seriesInput} keyboardType="decimal-pad"
                  value={item.val} onChangeText={v=>updateItem(item.id,v)}
                  placeholder={((info.ideal[0]+info.ideal[1])/2).toFixed(1)}
                  placeholderTextColor={COLORS.textoSec}
                />
                {items.length > 2 && (
                  <TouchableOpacity onPress={()=>removeItem(item.id)} style={S.delBtn}>
                    <Text style={S.delBtnText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <TouchableOpacity onPress={addItem} style={S.addBtn}>
              <Text style={S.addBtnText}>+ Adicionar valor</Text>
            </TouchableOpacity>
            <PrimaryButton
              label={state.status === 'loading' ? 'Calculando...' : '📊 Analisar Série'}
              onPress={onAnalisar}
              disabled={state.status === 'loading'}
            />
          </View>
        )}
      </Card>

      {state.status === 'loading' && <Spinner label="Consultando servidor..." />}

      {state.status === 'error' && (
        <View style={S.errorBox}><Text style={S.errorText}>⚠️ {state.message}</Text></View>
      )}

      {state.status === 'success' && (
        <>
          <ServerBanner fromServer={state.fromServer} visible />
          <SerieResult r={state.data} />
        </>
      )}
    </ScrollView>
  );
}

function SerieResult({ r }: { r: ResultadoSerie }) {
  const trendEmoji = r.trend==='Subindo'?'📈':r.trend==='Caindo'?'📉':'➡️';
  const maxV = Math.max(...r.valores);
  const stats: [string,string|number,string?][] = [
    ['Mín',r.minV],['Média',r.mean,r.cor],['Máx',r.maxV],
    ['Mediana',r.median],['CV',`${r.cv}%`,r.cv>30?COLORS.atencao:undefined],['N',r.n],
  ];
  return (
    <View style={[S.resultCard,{borderColor:r.cor+'55'}]}>
      <View style={[S.resultHead,{backgroundColor:r.cor+'18'}]}>
        <Text style={S.rEmoji}>{r.emoji}</Text>
        <View style={{flex:1}}>
          <Text style={S.rTitle}>{r.nome} · {r.n} medições</Text>
          <Text style={[S.rValor,{color:r.cor}]}>{r.mean} <Text style={S.rUnit}>{r.unidade}</Text></Text>
          <StatusBadge label={`Média: ${r.label}`} cor={r.cor} />
        </View>
      </View>
      <View style={S.resultBody}>
        <View style={S.statsGrid}>
          {stats.map(([l,v,c])=>(
            <View key={String(l)} style={S.statBox}>
              <Text style={S.statLbl}>{l}</Text>
              <Text style={[S.statVal,{color:c??COLORS.terra}]}>{v}</Text>
            </View>
          ))}
        </View>
        <SectionLabel text="VALORES" />
        <View style={S.chartWrap}>
          <View style={S.chartBars}>
            {r.valores.map((v,i)=>{
              const h=Math.max(8,Math.round((v/maxV)*80));
              const c=v>=r.ideal[0]&&v<=r.ideal[1]?COLORS.folha:v<r.ideal[0]*0.5||v>r.ideal[1]*1.5?COLORS.alerta:COLORS.atencao;
              return (
                <View key={i} style={S.barWrap}>
                  <View style={[S.bar,{height:h,backgroundColor:c}]}/>
                  <Text style={S.barLbl}>{i+1}</Text>
                </View>
              );
            })}
          </View>
        </View>
        <Text style={S.legend}>🟢 ideal  🔶 atenção  🔴 fora</Text>
        <SectionLabel text="POSIÇÃO DA MÉDIA" />
        <GaugeBar val={r.mean} min={r.min} max={r.max} ideal={r.ideal} cor={r.cor} />
        <View style={S.trendBadge}>
          <Text style={S.trendText}>{trendEmoji} Tendência: {r.trend}</Text>
        </View>
        {r.altaVar && (
          <View style={S.varWarn}>
            <Text style={S.varWarnText}>⚠️ <Text style={{fontWeight:'700'}}>Alta variação!</Text> Verifique as condições de coleta.</Text>
          </View>
        )}
        <RecBox text={r.rec} status={r.status} />
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  scroll:{flex:1,backgroundColor:COLORS.bg}, content:{padding:16,paddingBottom:60},
  paramRow:{flexDirection:'row',alignItems:'center',marginBottom:12},
  paramName:{fontSize:14,fontWeight:'700',color:COLORS.terra},
  paramUnit:{fontSize:14,color:COLORS.textoSec},
  seriesRow:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:COLORS.bg,borderWidth:1.5,borderColor:COLORS.borda,borderRadius:10,paddingHorizontal:14,paddingVertical:10,marginBottom:8},
  num:{width:28,height:28,borderRadius:14,backgroundColor:COLORS.terra,alignItems:'center',justifyContent:'center'},
  numText:{color:COLORS.white,fontSize:13,fontWeight:'700'},
  seriesInput:{flex:1,fontSize:20,fontWeight:'600',color:COLORS.texto},
  delBtn:{width:28,height:28,borderRadius:14,backgroundColor:COLORS.alertaPale,alignItems:'center',justifyContent:'center'},
  delBtnText:{color:COLORS.alerta,fontSize:14,fontWeight:'700'},
  addBtn:{width:'100%',paddingVertical:13,borderWidth:2,borderColor:COLORS.borda,borderStyle:'dashed',borderRadius:10,alignItems:'center'},
  addBtnText:{fontSize:14,fontWeight:'700',color:COLORS.terraLight},
  errorBox:{backgroundColor:COLORS.alertaPale,borderRadius:10,padding:14,marginBottom:12},
  errorText:{color:COLORS.alerta,fontSize:13,fontWeight:'600'},
  resultCard:{borderRadius:16,borderWidth:2,overflow:'hidden',marginBottom:20},
  resultHead:{padding:18,flexDirection:'row',alignItems:'center',gap:14},
  rEmoji:{fontSize:34}, rTitle:{fontSize:16,fontWeight:'700',color:COLORS.texto},
  rValor:{fontSize:32,fontWeight:'700',lineHeight:38,marginTop:2}, rUnit:{fontSize:14,fontWeight:'400'},
  resultBody:{padding:18},
  statsGrid:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:16},
  statBox:{width:'30%',backgroundColor:COLORS.bg,borderRadius:10,padding:10,alignItems:'center',borderWidth:1.5,borderColor:COLORS.borda},
  statLbl:{fontSize:10,fontWeight:'700',color:COLORS.textoSec,textTransform:'uppercase',letterSpacing:0.4,marginBottom:3,textAlign:'center'},
  statVal:{fontSize:18,fontWeight:'700'},
  chartWrap:{borderBottomWidth:2,borderBottomColor:COLORS.borda,marginBottom:4,paddingBottom:4},
  chartBars:{height:96,flexDirection:'row',alignItems:'flex-end',gap:3,paddingVertical:6},
  barWrap:{flex:1,alignItems:'center'}, bar:{width:'100%',borderRadius:3},
  barLbl:{fontSize:9,color:COLORS.textoSec,marginTop:2},
  legend:{fontSize:11,color:COLORS.textoSec,marginBottom:14},
  trendBadge:{alignSelf:'flex-start',backgroundColor:COLORS.terraPale,borderRadius:12,paddingHorizontal:12,paddingVertical:4,marginTop:10},
  trendText:{fontSize:12,fontWeight:'700',color:COLORS.terra},
  varWarn:{backgroundColor:COLORS.hintBg,borderWidth:1,borderColor:COLORS.hintBorder,borderRadius:8,padding:10,marginTop:10},
  varWarnText:{fontSize:12,color:COLORS.textoSec,lineHeight:18},
});
