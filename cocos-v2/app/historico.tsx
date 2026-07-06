import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { COLORS } from '../src/constants';
import { HistoricoEntry } from '../src/types';
import { loadHistorico, deleteHistoricoEntry, clearHistorico, formatDate } from '../src/utils';
import { EmptyState, Card, SecondaryButton } from '../src/components';

const TIPO_LABEL: Record<string,string> = { unico:'Análise Única', serie:'Série', relatorio:'Relatório' };

export default function HistoricoScreen() {
  const [entries, setEntries] = useState<HistoricoEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const data = await loadHistorico();
    setEntries(data);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const onDelete = (id: string) => {
    Alert.alert('Excluir', 'Remover esta análise do histórico?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        const updated = await deleteHistoricoEntry(id);
        setEntries(updated);
      }},
    ]);
  };

  const onClear = () => {
    Alert.alert('Limpar tudo', 'Excluir todas as análises salvas? Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: async () => {
        await clearHistorico(); setEntries([]);
      }},
    ]);
  };

  // Group by date
  const groups: Record<string, HistoricoEntry[]> = {};
  entries.forEach(e => {
    const day = formatDate(e.data);
    if (!groups[day]) groups[day] = [];
    groups[day].push(e);
  });

  return (
    <ScrollView style={S.scroll} contentContainerStyle={S.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.folha]} />}
      showsVerticalScrollIndicator={false}>

      {entries.length === 0
        ? <EmptyState emoji="📁" title="Nenhuma análise salva" desc="Faça sua primeira análise e ela aparecerá aqui automaticamente." />
        : (
          <>
            <View style={S.topRow}>
              <Text style={S.total}>{entries.length} análise{entries.length!==1?'s':''} salva{entries.length!==1?'s':''}</Text>
              <TouchableOpacity onPress={onClear}><Text style={S.clearBtn}>Limpar tudo</Text></TouchableOpacity>
            </View>

            {Object.entries(groups).map(([day, items]) => (
              <View key={day} style={S.group}>
                <Text style={S.dayLabel}>{day}</Text>
                {items.map(entry => (
                  <TouchableOpacity key={entry.id} activeOpacity={0.85}
                    style={[S.entryCard, { borderLeftColor: entry.cor, borderLeftWidth: 4 }]}
                    onLongPress={() => onDelete(entry.id)}>
                    <View style={S.entryMain}>
                      <View style={[S.typeBadge, { backgroundColor: entry.cor + '22' }]}>
                        <Text style={[S.typeText, { color: entry.cor }]}>{TIPO_LABEL[entry.tipo]}</Text>
                      </View>
                      <Text style={S.entryTitle} numberOfLines={2}>{entry.titulo}</Text>
                      <Text style={S.entryTime}>{new Date(entry.data).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</Text>
                    </View>
                    <View style={[S.statusDot, { backgroundColor: entry.cor }]} />
                  </TouchableOpacity>
                ))}
              </View>
            ))}

            <Text style={S.hint}>💡 Segure uma entrada para excluí-la</Text>
          </>
        )
      }
    </ScrollView>
  );
}

const S = StyleSheet.create({
  scroll:{flex:1,backgroundColor:COLORS.bg}, content:{padding:16,paddingBottom:60},
  topRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:16},
  total:{fontSize:14,fontWeight:'700',color:COLORS.texto},
  clearBtn:{fontSize:13,color:COLORS.alerta,fontWeight:'700'},
  group:{marginBottom:20},
  dayLabel:{fontSize:13,fontWeight:'700',color:COLORS.textoSec,textTransform:'uppercase',letterSpacing:0.5,marginBottom:8},
  entryCard:{
    backgroundColor:COLORS.card,borderRadius:12,borderWidth:1,borderColor:COLORS.borda,
    padding:14,marginBottom:8,flexDirection:'row',alignItems:'center',gap:12,
  },
  entryMain:{flex:1},
  typeBadge:{alignSelf:'flex-start',borderRadius:6,paddingHorizontal:8,paddingVertical:3,marginBottom:6},
  typeText:{fontSize:10,fontWeight:'700',textTransform:'uppercase',letterSpacing:0.4},
  entryTitle:{fontSize:14,fontWeight:'600',color:COLORS.texto,lineHeight:20},
  entryTime:{fontSize:11,color:COLORS.textoSec,marginTop:4},
  statusDot:{width:10,height:10,borderRadius:5,flexShrink:0},
  hint:{fontSize:11,color:COLORS.textoSec,textAlign:'center',marginTop:8},
});
