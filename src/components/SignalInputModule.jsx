import { useEffect, useRef } from 'react';
import { useBioSignal } from '../context/BioSignalContext';
import './SignalInputModule.css';

function SignalInputModule() {
  const {
    ecgData,
    heartRate,
    hrvIndex,
    signalSource,
    setSignalSource,
    isCalibrating,
    startCalibration,
    isConnected,
    temperature,
  } = useBioSignal();

  const getSignalQuality = () => {
    if (!isConnected) return { level: 0, label: '无信号', color: '#64748b' };
    if (isCalibrating) return { level: 1, label: '校准中', color: '#facc15' };
    if (hrvIndex > 80) return { level: 3, label: '信号优秀', color: '#4ade80' };
    if (hrvIndex > 50) return { level: 2, label: '信号良好', color: '#22c55e' };
    return { level: 1, label: '信号一般', color: '#facc15' };
  };

  const signalQuality = getSignalQuality();

  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const scrollOffsetRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const draw = () => {
      ctx.fillStyle = '#0a0e17';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      
      for (let i = 0; i < 5; i++) {
        const y = (height / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      for (let i = 0; i < 10; i++) {
        const x = (width / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      if (ecgData.length > 1) {
        const centerY = height / 2;
        const amplitude = height * 0.35;
        
        ctx.strokeStyle = isConnected ? '#00ffff' : '#334155';
        ctx.lineWidth = 2;
        ctx.shadowColor = isConnected ? '#00ffff' : 'transparent';
        ctx.shadowBlur = isConnected ? 10 : 0;

        ctx.beginPath();

        const dataPoints = Math.min(ecgData.length, 300);
        const startIndex = Math.max(0, ecgData.length - dataPoints);
        
        for (let i = 0; i < dataPoints; i++) {
          const dataIndex = startIndex + i;
          const x = (width / dataPoints) * i;
          const y = centerY - ecgData[dataIndex] * amplitude;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
        ctx.shadowBlur = 0;

        if (isConnected && ecgData.length > 0) {
          const lastValue = ecgData[ecgData.length - 1];
          const pulseIntensity = lastValue > 0.8 ? 1 : lastValue > 0.3 ? 0.6 : 0.3;

          ctx.beginPath();
          ctx.arc(width - 20, centerY - lastValue * amplitude, 4 * pulseIntensity, 0, Math.PI * 2);
          ctx.fillStyle = pulseIntensity > 0.5 ? '#ff00ff' : '#00ffff';
          ctx.shadowColor = pulseIntensity > 0.5 ? '#ff00ff' : '#00ffff';
          ctx.shadowBlur = 15;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [ecgData, isConnected]);

  const signalSources = [
    { id: 'bluetooth', name: '蓝牙可穿戴设备', icon: '📡' },
    { id: 'usb', name: 'USB 有线设备', icon: '🔌' },
    { id: 'simulation', name: '模拟数据', icon: '🎯' },
  ];

  return (
    <div className="signal-input-module module">
      <div className="module-header">
        <h2 className="module-title">信号输入</h2>
        <span className={`module-status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '● 实时' : '○ 断开'}
        </span>
      </div>

      <div className="module-content">
        <div className="ecg-section">
          <div className="ecg-label">
            <span className="ecg-icon">📊</span>
            <span>心电图波形 (ECG)</span>
          </div>
          <div className="ecg-canvas-container">
            <canvas
              ref={canvasRef}
              width={240}
              height={120}
              className="ecg-canvas"
            />
          </div>
        </div>

        <div className="signal-quality-section">
          <div className="section-label">信号质量</div>
          <div className="quality-indicator">
            <div className="quality-bars">
              {[1, 2, 3].map((level) => (
                <div
                  key={level}
                  className={`quality-bar ${signalQuality.level >= level ? 'active' : ''}`}
                  style={{ backgroundColor: signalQuality.level >= level ? signalQuality.color : '#334155' }}
                />
              ))}
            </div>
            <span className="quality-label" style={{ color: signalQuality.color }}>
              {signalQuality.label}
            </span>
          </div>
        </div>

        <div className="vitals-section">
          <div className="vital-card">
            <div className="vital-icon">💓</div>
            <div className="vital-info">
              <div className="vital-value">{heartRate}</div>
              <div className="vital-unit">bpm</div>
            </div>
            <div className="vital-label">心率</div>
          </div>

          <div className="vital-card">
            <div className="vital-icon">📈</div>
            <div className="vital-info">
              <div className="vital-value">{hrvIndex}</div>
              <div className="vital-unit">ms</div>
            </div>
            <div className="vital-label">心率变异性</div>
          </div>

          <div className="vital-card">
            <div className="vital-icon">🌡️</div>
            <div className="vital-info">
              <div className="vital-value">{temperature}</div>
              <div className="vital-unit">°C</div>
            </div>
            <div className="vital-label">体温</div>
          </div>
        </div>

        <div className="signal-source-section">
          <div className="section-label">信号源</div>
          <div className="source-options">
            {signalSources.map((source) => (
              <button
                key={source.id}
                className={`source-option ${signalSource === source.id ? 'active' : ''}`}
                onClick={() => setSignalSource(source.id)}
              >
                <span className="source-icon">{source.icon}</span>
                <span className="source-name">{source.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="calibration-section">
          <div className="section-label">传感器校准</div>
          <button
            className={`calibrate-btn ${isCalibrating ? 'calibrating' : ''}`}
            onClick={startCalibration}
            disabled={isCalibrating}
          >
            {isCalibrating ? (
              <>
                <span className="spinner"></span>
                校准中...
              </>
            ) : (
              <>
                <span>⚙️</span>
                开始校准
              </>
            )}
          </button>
          <div className="calibration-info">
            {isCalibrating
              ? '正在检测信号质量，请保持稳定...'
              : '点击按钮以确保传感器连接正常'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignalInputModule;
