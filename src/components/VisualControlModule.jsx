import { useBioSignal } from '../context/BioSignalContext';
import { artPresets } from '../utils/dataGenerator';
import './VisualControlModule.css';

function VisualControlModule() {
  const {
    signalMapping,
    updateSignalMapping,
    activePreset,
    setActivePreset,
    heartRate,
    hrvIndex,
    temperature,
  } = useBioSignal();

  const getPatternTypeDescription = (value, min, max) => {
    const patterns = ['粒子点', '多边形', '螺旋线', '波形', '分形'];
    const index = Math.floor(((value - min) / (max - min)) * (patterns.length - 1));
    return patterns[Math.min(Math.max(index, 0), patterns.length - 1)];
  };

  const mappingOptions = [
    {
      category: '心率映射',
      items: [
        {
          key: 'heartRateToHue',
          label: '映射到色调',
          description: `心率 ${heartRate} bpm → 色相 ${Math.round(((heartRate - 50) / 50) * 360)}°`,
        },
        {
          key: 'heartRateToSpeed',
          label: '映射到运动速度',
          description: `心率 ${heartRate} bpm → 速度 ${(0.5 + (heartRate / 100) * 1.5).toFixed(1)}x`,
        },
        {
          key: 'heartRateToPatternType',
          label: '映射到图案类型',
          description: `心率 ${heartRate} bpm → 图案类型: ${getPatternTypeDescription(heartRate, 50, 100)}`,
        },
      ],
    },
    {
      category: '心率变异性映射',
      items: [
        {
          key: 'hrvToComplexity',
          label: '映射到图案复杂度',
          description: `HRV ${hrvIndex} → 复杂度 ${Math.round(3 + (hrvIndex / 100) * 12)} 层`,
        },
      ],
    },
    {
      category: '体温映射',
      items: [
        {
          key: 'temperatureToHue',
          label: '映射到色调',
          description: `体温 ${temperature}°C → 色相 ${Math.round(((temperature - 35.5) / 2) * 360)}°`,
        },
        {
          key: 'temperatureToSpeed',
          label: '映射到运动速度',
          description: `体温 ${temperature}°C → 速度 ${(0.8 + ((temperature - 35.5) / 2) * 0.8).toFixed(1)}x`,
        },
        {
          key: 'temperatureToPatternType',
          label: '映射到图案类型',
          description: `体温 ${temperature}°C → 图案类型: ${getPatternTypeDescription(temperature, 35.5, 37.5)}`,
        },
      ],
    },
  ];

  const handleMappingToggle = (key) => {
    updateSignalMapping({
      [key]: !signalMapping[key],
    });
  };

  return (
    <div className="visual-control-module module">
      <div className="module-header">
        <h2 className="module-title">视觉控制</h2>
        <span className="module-status connected">● 实时响应</span>
      </div>

      <div className="module-content">
        <div className="mapping-section">
          <div className="section-header">
            <span className="section-icon">🔗</span>
            <span className="section-title">信号映射</span>
          </div>
          <div className="section-description">
            将生物信号参数映射到视觉效果属性
          </div>

          {mappingOptions.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mapping-category">
              <div className="category-label">{category.category}</div>
              <div className="mapping-items">
                {category.items.map((item) => (
                  <div
                    key={item.key}
                    className={`mapping-item ${signalMapping[item.key] ? 'active' : ''}`}
                    onClick={() => handleMappingToggle(item.key)}
                  >
                    <div className="mapping-toggle">
                      <div className={`toggle-switch ${signalMapping[item.key] ? 'on' : 'off'}`}>
                        <div className="toggle-thumb"></div>
                      </div>
                    </div>
                    <div className="mapping-info">
                      <div className="mapping-label">{item.label}</div>
                      <div className="mapping-description">{item.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="presets-section">
          <div className="section-header">
            <span className="section-icon">🎨</span>
            <span className="section-title">艺术预设</span>
          </div>
          <div className="section-description">
            一键切换多种视觉风格预设
          </div>

          <div className="presets-grid">
            {artPresets.map((preset) => (
              <div
                key={preset.id}
                className={`preset-card ${activePreset === preset.id ? 'active' : ''}`}
              >
                <div className="preset-colors">
                  {preset.colors.map((color, index) => (
                    <div
                      key={index}
                      className="preset-color-swatch"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="preset-info">
                  <div className="preset-name">{preset.name}</div>
                  <div className="preset-desc">{preset.description}</div>
                </div>
                <div className="preset-tags">
                  <span className="preset-tag">{preset.animation}</span>
                  <span className="preset-tag">{preset.complexity}</span>
                </div>
                {activePreset === preset.id ? (
                  <div className="preset-active-indicator">
                    <span>✓ 已激活</span>
                  </div>
                ) : (
                  <button
                    className="preset-switch-btn"
                    onClick={() => setActivePreset(preset.id)}
                  >
                    切换
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="quick-controls-section">
          <div className="section-header">
            <span className="section-icon">⚡</span>
            <span className="section-title">快捷控制</span>
          </div>
          <div className="quick-controls">
            <div className="quick-control-item">
              <div className="control-label">当前心率影响</div>
              <div className="control-visual">
                <div
                  className="control-bar"
                  style={{
                    width: `${((heartRate - 50) / 50) * 100}%`,
                    background: 'linear-gradient(90deg, #00ffff, #ff00ff)',
                  }}
                />
              </div>
              <div className="control-values">
                <span className="control-min">50</span>
                <span className="control-current">{heartRate}</span>
                <span className="control-max">100</span>
              </div>
            </div>

            <div className="quick-control-item">
              <div className="control-label">HRV 复杂度</div>
              <div className="control-visual">
                <div
                  className="control-bar"
                  style={{
                    width: `${hrvIndex}%`,
                    background: 'linear-gradient(90deg, #4ade80, #22c55e)',
                  }}
                />
              </div>
              <div className="control-values">
                <span className="control-min">简单</span>
                <span className="control-current">{hrvIndex}</span>
                <span className="control-max">复杂</span>
              </div>
            </div>

            <div className="quick-control-item">
              <div className="control-label">体温影响</div>
              <div className="control-visual">
                <div
                  className="control-bar"
                  style={{
                    width: `${((temperature - 35.5) / 2) * 100}%`,
                    background: 'linear-gradient(90deg, #06b6d4, #f97316)',
                  }}
                />
              </div>
              <div className="control-values">
                <span className="control-min">35.5°C</span>
                <span className="control-current">{temperature}°C</span>
                <span className="control-max">37.5°C</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VisualControlModule;
