import { useEffect } from 'react';
import { BioSignalProvider, useBioSignal } from './context/BioSignalContext';
import SignalInputModule from './components/SignalInputModule';
import ArtCanvasModule from './components/ArtCanvasModule';
import VisualControlModule from './components/VisualControlModule';
import DataSessionModule from './components/DataSessionModule';
import './App.css';

function AppContent() {
  const { startDataStream, stopDataStream, isConnected } = useBioSignal();

  useEffect(() => {
    if (isConnected) {
      startDataStream();
    }
    return () => {
      stopDataStream();
    };
  }, [isConnected, startDataStream, stopDataStream]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>生物信号生成式艺术工作站</h1>
        <div className="header-subtitle">Bio-Signal Generative Art Studio</div>
      </header>

      <main className="app-main">
        <SignalInputModule />
        <ArtCanvasModule />
        <VisualControlModule />
      </main>

      <DataSessionModule />

      <footer className="app-footer">
        <div className="tech-stack">
          <span className="tech-label">技术栈:</span>
          <span className="tech-item">React.js</span>
          <span className="tech-item">Web Audio API</span>
          <span className="tech-item">Canvas API</span>
          <span className="tech-divider">|</span>
          <span className="tech-item">Node.js</span>
          <span className="tech-item">Socket.io</span>
          <span className="tech-item">NumPy</span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BioSignalProvider>
      <AppContent />
    </BioSignalProvider>
  );
}

export default App;
