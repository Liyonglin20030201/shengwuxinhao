let baseHeartRate = 72;
let baseHrv = 65;
let baseTemp = 36.5;

let ecgPhase = 0;
const ecgCycle = [0, 0.1, 0.05, 0, 0.2, 1.0, 0.6, 0.3, 0, 0.05, 0.1, 0];

export function generateECGData(count = 1) {
  const data = [];
  for (let i = 0; i < count; i++) {
    const value = ecgCycle[ecgPhase % ecgCycle.length] * (1 + (Math.random() - 0.5) * 0.1);
    data.push(value);
    ecgPhase++;
  }
  return data;
}

export function generateVitalsData(currentHR, currentHRV, currentTemp) {
  const heartRate = Math.max(50, Math.min(100, currentHR + (Math.random() - 0.5) * 2));
  const hrvIndex = Math.max(30, Math.min(100, currentHRV + (Math.random() - 0.5) * 3));
  const temperature = Math.max(35.5, Math.min(37.5, currentTemp + (Math.random() - 0.5) * 0.1));

  return {
    heartRate: Math.round(heartRate),
    hrvIndex: Math.round(hrvIndex),
    temperature: Number(temperature.toFixed(1)),
  };
}

export function generateHistoryItem(vitals) {
  const now = new Date();
  const patterns = ['circular-flow', 'wave-interference', 'fractal-spiral', 'particle-swarm'];
  const colorSchemes = ['cyberpunk', 'warm-glow', 'ocean-deep', 'aurora'];

  return {
    id: Date.now().toString(),
    timestamp: now.toISOString(),
    heartRate: vitals.heartRate,
    hrvIndex: vitals.hrvIndex,
    temperature: vitals.temperature,
    patternType: patterns[Math.floor(Math.random() * patterns.length)],
    colorScheme: colorSchemes[Math.floor(Math.random() * colorSchemes.length)],
    duration: Math.floor(Math.random() * 300) + 60,
  };
}

export const artPresets = [
  {
    id: 'neon-pulse',
    name: '霓虹脉冲',
    description: '高对比度霓虹色，强烈的视觉冲击力',
    colors: ['#00ffff', '#ff00ff', '#ffff00', '#00ff00'],
    animation: 'pulse',
    complexity: 'medium',
  },
  {
    id: 'aurora',
    name: '极光流动',
    description: '柔和的极光色彩，流畅的曲线运动',
    colors: ['#7cb342', '#00acc1', '#5e35b1', '#8e24aa'],
    animation: 'flow',
    complexity: 'high',
  },
  {
    id: 'ocean-deep',
    name: '深海波动',
    description: '深蓝冷色调，模拟深海生物发光',
    colors: ['#0d47a1', '#006064', '#1a237e', '#01579b'],
    animation: 'wave',
    complexity: 'low',
  },
  {
    id: 'warm-glow',
    name: '温暖光晕',
    description: '橙红色温暖色调，模拟生命热力',
    colors: ['#ff5722', '#ff9800', '#f44336', '#e91e63'],
    animation: 'glow',
    complexity: 'medium',
  },
];
