import { useCallback, useEffect, useState } from 'react';
import AmbientBackground from './components/AmbientBackground';
import CameraBar from './gestures/CameraBar';
import GestureDock from './gestures/GestureDock';
import GestureTutorial from './components/GestureTutorial';
import IdleGuard from './components/IdleGuard';
import LandingScreen from './screens/LandingScreen';
import HealthCheckScreen from './screens/HealthCheckScreen';
import SummaryScreen from './screens/SummaryScreen';
import FinalScreen from './screens/FinalScreen';
import { initVoiceService, setMuted, stopSpeaking } from './services/voiceService';

// landing → tutorial → healthCheck → summary → final
export default function App() {
  const [screen, setScreen] = useState('landing');
  const [measurements, setMeasurements] = useState({});
  const [measuring, setMeasuring] = useState(false);

  useEffect(() => initVoiceService(), []);

  // Every way back to the welcome screen erases the visitor's readings.
  const endSession = useCallback(() => {
    stopSpeaking();
    setMuted(false);
    setMeasurements({});
    setMeasuring(false);
    setScreen('landing');
  }, []);

  const saveMeasurement = useCallback((id, result) => {
    setMeasurements((current) => ({ ...current, [id]: result }));
  }, []);

  const startCheck = () => setScreen('healthCheck');

  return (
    <div className="relative flex h-screen w-screen select-none flex-col overflow-hidden bg-paper font-sans text-ink">
      <AmbientBackground />
      <CameraBar />
      <main className="relative min-h-0 flex-1">
        <div key={screen} className="h-full animate-fade">
        {screen === 'landing' && (
          <LandingScreen onStart={startCheck} onTutorial={() => setScreen('tutorial')} />
        )}
        {screen === 'tutorial' && (
          <GestureTutorial onComplete={startCheck} onTimeout={endSession} />
        )}
        {screen === 'healthCheck' && (
          <HealthCheckScreen
            measurements={measurements}
            onSave={saveMeasurement}
            onMeasuringChange={setMeasuring}
            onComplete={() => setScreen('summary')}
            onExit={endSession}
          />
        )}
        {screen === 'summary' && (
          <SummaryScreen
            measurements={measurements}
            onNext={() => setScreen('final')}
            onBack={() => setScreen('healthCheck')}
          />
        )}
        {screen === 'final' && (
          <FinalScreen measurements={measurements} onFinish={endSession} onBack={() => setScreen('summary')} />
        )}
        </div>
        {(screen === 'healthCheck' || screen === 'summary') && !measuring && (
          <IdleGuard onExpire={endSession} />
        )}
      </main>
      <GestureDock />
    </div>
  );
}
