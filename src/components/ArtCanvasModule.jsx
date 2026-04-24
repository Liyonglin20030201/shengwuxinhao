import { useEffect, useRef } from 'react';
import { useBioSignal } from '../context/BioSignalContext';
import { artPresets } from '../utils/dataGenerator';
import './ArtCanvasModule.css';

function ArtCanvasModule() {
  const {
    heartRate,
    hrvIndex,
    temperature,
    activePreset,
    signalMapping,
    isConnected,
    ecgData,
  } = useBioSignal();

  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const timeRef = useRef(0);
  const lastEcgValueRef = useRef(0);

  const getPresetColors = () => {
    const preset = artPresets.find((p) => p.id === activePreset);
    return preset ? preset.colors : artPresets[0].colors;
  };

  const getBaseHue = () => {
    if (signalMapping.heartRateToHue) {
      return ((heartRate - 50) / 50) * 360;
    }
    if (signalMapping.temperatureToHue) {
      return ((temperature - 35.5) / 2) * 360;
    }
    return 180;
  };

  const getAnimationSpeed = () => {
    let baseSpeed = 1;
    if (signalMapping.heartRateToSpeed) {
      baseSpeed *= 0.5 + (heartRate / 100) * 1.5;
    }
    if (signalMapping.temperatureToSpeed) {
      baseSpeed *= 0.8 + ((temperature - 35.5) / 2) * 0.8;
    }
    return baseSpeed;
  };

  const getComplexity = () => {
    if (signalMapping.hrvToComplexity) {
      return 3 + (hrvIndex / 100) * 12;
    }
    return 8;
  };

  const initParticles = (width, height) => {
    const complexity = getComplexity();
    const particles = [];
    const count = Math.floor(complexity * 15);

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 8 + 2,
        angle: Math.random() * Math.PI * 2,
        phase: Math.random() * Math.PI * 2,
        colorIndex: Math.floor(Math.random() * 4),
        type: Math.floor(Math.random() * 3),
      });
    }
    return particles;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      particlesRef.current = initParticles(rect.width, rect.height);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      ctx.fillStyle = 'rgba(10, 14, 23, 0.15)';
      ctx.fillRect(0, 0, width, height);

      const colors = getPresetColors();
      const baseHue = getBaseHue();
      const speed = getAnimationSpeed();
      const complexity = getComplexity();

      timeRef.current += 0.016 * speed;
      const time = timeRef.current;

      const ecgValue = ecgData.length > 0 ? ecgData[ecgData.length - 1] : 0;
      const ecgDelta = ecgValue - lastEcgValueRef.current;
      lastEcgValueRef.current = ecgValue;

      const isPulse = ecgValue > 0.7 || ecgDelta > 0.5;

      if (!isConnected) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = '20px "Segoe UI", sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText('信号断开', width / 2, height / 2);
        ctx.font = '12px "Segoe UI", sans-serif';
        ctx.fillText('请连接生物传感器', width / 2, height / 2 + 30);

        animationRef.current = requestAnimationFrame(draw);
        return;
      }

      const particleCount = Math.floor(complexity * 15);
      while (particlesRef.current.length < particleCount) {
        particlesRef.current.push({
          x: width / 2,
          y: height / 2,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          size: Math.random() * 10 + 3,
          angle: Math.random() * Math.PI * 2,
          phase: Math.random() * Math.PI * 2,
          colorIndex: Math.floor(Math.random() * 4),
          type: Math.floor(Math.random() * 3),
        });
      }
      while (particlesRef.current.length > particleCount) {
        particlesRef.current.pop();
      }

      const centerX = width / 2;
      const centerY = height / 2;

      const orbitRadius = Math.min(width, height) * 0.25;
      const orbits = Math.floor(complexity / 3);

      for (let o = 0; o < orbits; o++) {
        const orbitPhase = time * (0.5 + o * 0.2) + (o * Math.PI * 2 / orbits);
        const points = Math.floor(complexity * 2);
        
        ctx.beginPath();
        ctx.strokeStyle = colors[o % colors.length];
        ctx.lineWidth = 1 + o * 0.5;
        ctx.globalAlpha = 0.3 + ecgValue * 0.3;

        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2 + orbitPhase;
          const r = orbitRadius * (1 + o * 0.3) + 
                    Math.sin(angle * 3 + time) * 20 +
                    ecgValue * 30;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];

        const noiseAngle = Math.sin(time + p.phase) * 0.1;
        p.vx += Math.cos(p.angle + noiseAngle) * 0.1;
        p.vy += Math.sin(p.angle + noiseAngle) * 0.1;

        if (isPulse) {
          const dx = centerX - p.x;
          const dy = centerY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          p.vx -= (dx / dist) * 0.5;
          p.vy -= (dy / dist) * 0.5;
        }

        p.x += p.vx * speed;
        p.y += p.vy * speed;

        p.vx *= 0.98;
        p.vy *= 0.98;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        p.x = Math.max(0, Math.min(width, p.x));
        p.y = Math.max(0, Math.min(height, p.y));

        const color = colors[p.colorIndex];
        const alpha = 0.5 + Math.sin(time + p.phase) * 0.3 + (isPulse ? 0.3 : 0);
        const size = p.size * (1 + ecgValue * 0.5);

        ctx.beginPath();
        ctx.globalAlpha = alpha;

        if (p.type === 0) {
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size);
          gradient.addColorStop(0, color);
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 1) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          const sides = 3 + p.colorIndex;
          for (let s = 0; s < sides; s++) {
            const angle1 = (s / sides) * Math.PI * 2 + time * 0.5;
            const angle2 = ((s + 1) / sides) * Math.PI * 2 + time * 0.5;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + Math.cos(angle1) * size, p.y + Math.sin(angle1) * size);
            ctx.lineTo(p.x + Math.cos(angle2) * size * 0.5, p.y + Math.sin(angle2) * size * 0.5);
            ctx.closePath();
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          const spiralTurns = 2 + p.colorIndex;
          ctx.beginPath();
          for (let t = 0; t <= 1; t += 0.05) {
            const angle = t * spiralTurns * Math.PI * 2 + time;
            const r = t * size * 2;
            const x = p.x + Math.cos(angle) * r;
            const y = p.y + Math.sin(angle) * r;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
      }

      const connectionLines = Math.floor(complexity * 3);
      for (let i = 0; i < connectionLines && i < particlesRef.current.length - 1; i++) {
        for (let j = i + 1; j < Math.min(i + 5, particlesRef.current.length); j++) {
          const p1 = particlesRef.current[i];
          const p2 = particlesRef.current[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 100) {
            ctx.beginPath();
            ctx.strokeStyle = colors[(i + j) % colors.length];
            ctx.lineWidth = 1;
            ctx.globalAlpha = (1 - dist / 100) * 0.3;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, orbitRadius * 0.5);
      const centerColor = colors[0];
      gradient.addColorStop(0, centerColor);
      gradient.addColorStop(0.5, centerColor + '80');
      gradient.addColorStop(1, 'transparent');

      ctx.beginPath();
      ctx.fillStyle = gradient;
      ctx.globalAlpha = 0.3 + ecgValue * 0.5;
      ctx.arc(centerX, centerY, orbitRadius * 0.5 * (1 + ecgValue * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [heartRate, hrvIndex, temperature, activePreset, signalMapping, isConnected, ecgData]);

  return (
    <div className="art-canvas-module module">
      <div className="module-header">
        <h2 className="module-title">生成式艺术画布</h2>
        <div className="canvas-metadata">
          <span className="meta-item">心率: {heartRate} bpm</span>
          <span className="meta-item">HRV: {hrvIndex}</span>
          <span className="meta-item">体温: {temperature}°C</span>
        </div>
      </div>
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          className="art-canvas"
        />
        <div className="canvas-overlay">
          <span className="preset-badge">{artPresets.find(p => p.id === activePreset)?.name}</span>
        </div>
      </div>
      <div className="canvas-info-bar">
        <div className="mapping-info-item">
          <span className="mapping-icon">💓</span>
          <span className="mapping-label">心率映射到</span>
          <span className="mapping-value">色谱</span>
          <span className="mapping-detail">
            ({heartRate} bpm → 色相 {Math.round(((heartRate - 50) / 50) * 360)}°)
          </span>
        </div>
        <div className="mapping-divider">|</div>
        <div className="mapping-info-item">
          <span className="mapping-icon">📈</span>
          <span className="mapping-label">HRV 映射到</span>
          <span className="mapping-value">图案复杂度</span>
          <span className="mapping-detail">
            ({hrvIndex} → {Math.round(3 + (hrvIndex / 100) * 12)} 层)
          </span>
        </div>
      </div>
    </div>
  );
}

export default ArtCanvasModule;
