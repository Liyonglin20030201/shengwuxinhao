import { useBioSignal } from '../context/BioSignalContext';
import './DataSessionModule.css';

function DataSessionModule() {
  const {
    isConnected,
    connectionStatus,
    latency,
    history,
    saveCurrentArtwork,
    toggleConnection,
    heartRate,
    hrvIndex,
    temperature,
  } = useBioSignal();

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}分${secs}秒`;
  };

  const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    const dateStr = date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
    });
    const timeStr = date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return `${dateStr} ${timeStr}`;
  };

  const patternTypeMap = {
    'circular-flow': '环形流动',
    'wave-interference': '波干涉',
    'fractal-spiral': '分形螺旋',
    'particle-swarm': '粒子群',
  };

  const colorSchemeMap = {
    'cyberpunk': '赛博朋克',
    'warm-glow': '温暖光晕',
    'ocean-deep': '深海',
    'aurora': '极光',
  };

  const getStatusColor = () => {
    if (connectionStatus === 'connected') return '#4ade80';
    if (connectionStatus === 'connecting') return '#facc15';
    return '#f87171';
  };

  const getStatusText = () => {
    if (connectionStatus === 'connected') return '已连接';
    if (connectionStatus === 'connecting') return '连接中';
    return '已断开';
  };

  return (
    <div className="data-session-module">
      <div className="session-left-panel">
        <div className="connection-status-panel">
          <div className="panel-title">
            <span className="title-icon">🔌</span>
            <span>WebSocket 连接</span>
          </div>
          
          <div className="connection-info">
            <div className="connection-item">
              <span className="connection-label">状态</span>
              <div className="connection-value">
                <span
                  className="status-indicator"
                  style={{ backgroundColor: getStatusColor() }}
                />
                <span className="status-text">{getStatusText()}</span>
              </div>
            </div>

            <div className="connection-item">
              <span className="connection-label">延迟</span>
              <span className="connection-value latency-value">
                {latency} ms
              </span>
            </div>

            <div className="connection-item">
              <span className="connection-label">协议</span>
              <span className="connection-value">WS / Socket.io</span>
            </div>
          </div>

          <button
            className={`connection-btn ${isConnected ? 'disconnect' : 'connect'}`}
            onClick={toggleConnection}
          >
            {isConnected ? '断开连接' : '重新连接'}
          </button>

          <div className="data-stream-info">
            <div className="stream-item">
              <span className="stream-label">数据流</span>
              <span className={`stream-value ${isConnected ? 'active' : 'inactive'}`}>
                {isConnected ? '● 实时推送' : '○ 已暂停'}
              </span>
            </div>
            <div className="stream-item">
              <span className="stream-label">采样率</span>
              <span className="stream-value">50 Hz</span>
            </div>
          </div>
        </div>
      </div>

      <div className="session-center-panel">
        <div className="current-session-panel">
          <div className="panel-title">
            <span className="title-icon">📊</span>
            <span>当前会话</span>
          </div>

          <div className="current-vitals">
            <div className="vital-pill">
              <span className="pill-icon">💓</span>
              <span className="pill-value">{heartRate}</span>
              <span className="pill-unit">bpm</span>
            </div>
            <div className="vital-pill">
              <span className="pill-icon">📈</span>
              <span className="pill-value">{hrvIndex}</span>
              <span className="pill-unit">ms</span>
            </div>
            <div className="vital-pill">
              <span className="pill-icon">🌡️</span>
              <span className="pill-value">{temperature}</span>
              <span className="pill-unit">°C</span>
            </div>
          </div>

          <button
            className="save-artwork-btn"
            onClick={saveCurrentArtwork}
            disabled={!isConnected}
          >
            <span>💾</span>
            <span>保存当前作品</span>
          </button>
        </div>
      </div>

      <div className="session-right-panel">
        <div className="history-panel">
          <div className="panel-header">
            <div className="panel-title">
              <span className="title-icon">🖼️</span>
              <span>过往作品</span>
            </div>
            <span className="history-count">{history.length} 件作品</span>
          </div>

          <div className="history-list">
            {history.length === 0 ? (
              <div className="empty-history">
                <div className="empty-icon">📁</div>
                <div className="empty-text">暂无保存的作品</div>
                <div className="empty-hint">点击"保存当前作品"开始记录</div>
              </div>
            ) : (
              history.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-preview-section">
                    <div className="history-preview">
                      <div
                        className="preview-placeholder"
                        style={{
                          background: getPreviewGradient(item.colorScheme),
                        }}
                      />
                    </div>
                    <div className="preview-info">
                      <div className="preview-pattern-label">
                        {patternTypeMap[item.patternType] || item.patternType}
                      </div>
                      <div className="preview-color-label">
                        {colorSchemeMap[item.colorScheme] || item.colorScheme}
                      </div>
                    </div>
                  </div>

                  <div className="history-data-section">
                    <div className="history-timestamp-row">
                      <span className="timestamp-icon">🕐</span>
                      <span className="history-timestamp">
                        {formatTimestamp(item.timestamp)}
                      </span>
                      <span className="history-duration">
                        ⏱️ {formatDuration(item.duration)}
                      </span>
                    </div>

                    <div className="history-vitals-summary">
                      <div className="vital-summary-item">
                        <span className="vital-summary-icon">💓</span>
                        <span className="vital-summary-label">心率</span>
                        <span className="vital-summary-value">{item.heartRate}</span>
                        <span className="vital-summary-unit">bpm</span>
                      </div>
                      <div className="vital-divider">|</div>
                      <div className="vital-summary-item">
                        <span className="vital-summary-icon">📈</span>
                        <span className="vital-summary-label">HRV</span>
                        <span className="vital-summary-value">{item.hrvIndex}</span>
                        <span className="vital-summary-unit">ms</span>
                      </div>
                      <div className="vital-divider">|</div>
                      <div className="vital-summary-item">
                        <span className="vital-summary-icon">🌡️</span>
                        <span className="vital-summary-label">体温</span>
                        <span className="vital-summary-value">{item.temperature}</span>
                        <span className="vital-summary-unit">°C</span>
                      </div>
                    </div>
                  </div>

                  <div className="history-actions">
                    <button className="action-btn load-btn">
                      加载
                    </button>
                    <button className="action-btn export-btn">
                      导出
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getPreviewGradient(colorScheme) {
  const gradients = {
    'cyberpunk': 'linear-gradient(135deg, #00ffff, #ff00ff)',
    'warm-glow': 'linear-gradient(135deg, #ff5722, #ff9800)',
    'ocean-deep': 'linear-gradient(135deg, #0d47a1, #006064)',
    'aurora': 'linear-gradient(135deg, #7cb342, #00acc1)',
  };
  return gradients[colorScheme] || gradients['cyberpunk'];
}

export default DataSessionModule;
