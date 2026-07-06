import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../src/constants';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      <Text style={styles.tabEmoji}>{emoji}</Text>
    </View>
  );
}

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor={COLORS.terra} />
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.terra },
          headerTitleStyle: { color: COLORS.white, fontWeight: '700', fontSize: 18 },
          headerTintColor: COLORS.white,
          tabBarStyle: {
            backgroundColor: COLORS.card,
            borderTopColor: COLORS.borda,
            borderTopWidth: 1.5,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
          tabBarActiveTintColor: COLORS.terra,
          tabBarInactiveTintColor: COLORS.textoSec,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'COCOS',
            headerTitle: '🌱 COCOS',
            tabBarLabel: 'Início',
            tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="unico"
          options={{
            title: 'Análise',
            tabBarLabel: 'Análise',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📍" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="serie"
          options={{
            title: 'Série',
            tabBarLabel: 'Série',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📊" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="relatorio"
          options={{
            title: 'Relatório',
            tabBarLabel: 'Relatório',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📋" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="comparar"
          options={{
            title: 'Comparar',
            tabBarLabel: 'Comparar',
            tabBarIcon: ({ focused }) => <TabIcon emoji="⚖️" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="historico"
          options={{
            title: 'Histórico',
            tabBarLabel: 'Histórico',
            tabBarIcon: ({ focused }) => <TabIcon emoji="📁" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="dashboard"
          options={{
            title: 'Dashboard',
            tabBarLabel: 'Dashboard',
            tabBarIcon: ({ focused }) => <TabIcon emoji="🌡️" focused={focused} />,
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  tabIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  tabIconFocused: { backgroundColor: COLORS.terraPale },
  tabEmoji: { fontSize: 16 },
});
