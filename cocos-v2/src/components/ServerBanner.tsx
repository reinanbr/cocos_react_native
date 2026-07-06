import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants';

interface Props {
  fromServer: boolean;
  visible: boolean;
}

export const ServerBanner: React.FC<Props> = ({ fromServer, visible }) => {
  if (!visible) return null;
  return (
    <View style={[styles.banner, fromServer ? styles.online : styles.offline]}>
      <Text style={[styles.text, fromServer ? styles.onlineText : styles.offlineText]}>
        {fromServer ? '🟢 Resultado calculado pelo servidor' : '🟡 Servidor indisponível — cálculo local'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12,
  },
  online:  { backgroundColor: COLORS.folhaPale },
  offline: { backgroundColor: COLORS.solPale   },
  text:    { fontSize: 12, fontWeight: '600'    },
  onlineText:  { color: COLORS.folha  },
  offlineText: { color: COLORS.sol    },
});
