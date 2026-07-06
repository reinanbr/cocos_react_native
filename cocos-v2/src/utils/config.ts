/**
 * Configuração central do servidor COCOS.
 *
 * Troque BASE_URL para o IP da sua máquina quando rodar em dispositivo físico.
 * Ex: 'http://192.168.1.100:8000'
 *
 * Para emulador Android:  'http://10.0.2.2:8000'
 * Para simulador iOS:     'http://localhost:8000'
 * Para dispositivo físico: 'http://<SEU_IP_LOCAL>:8000'
 */

import { Platform } from 'react-native';

const ANDROID_EMU = 'http://10.0.2.2:8000';
const IOS_SIM     = 'http://localhost:8000';

export const BASE_URL: string =
  Platform.OS === 'android' ? ANDROID_EMU : IOS_SIM;

export const TIMEOUT_MS = 10_000;

export const ENDPOINTS = {
  health:    `${BASE_URL}/health`,
  params:    `${BASE_URL}/params`,
  unico:     `${BASE_URL}/analisar/unico`,
  serie:     `${BASE_URL}/analisar/serie`,
  relatorio: `${BASE_URL}/analisar/relatorio`,
  comparar:  `${BASE_URL}/analisar/comparar`,
} as const;
