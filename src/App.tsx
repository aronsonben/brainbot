import './index.css';
import { useAppStore } from './stores/appStore';
import { HomeScreen } from './components/HomeScreen';
import { BraindumpScreen } from './components/BraindumpScreen';
import { RankingScreen } from './components/RankingScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { AllTimeScreen } from './components/AllTimeScreen';
import { CompletedScreen } from './components/CompletedScreen';
import { SettingsScreen } from './components/SettingsScreen';

function App() {
  const { currentScreen } = useAppStore();

  return (
    <div className="min-h-screen bg-brain-950">
      {currentScreen === 'home' && <HomeScreen />}
      {currentScreen === 'braindump' && <BraindumpScreen />}
      {currentScreen === 'ranking' && <RankingScreen />}
      {currentScreen === 'results' && <ResultsScreen />}
      {currentScreen === 'history' && <HistoryScreen />}
      {currentScreen === 'alltime' && <AllTimeScreen />}
      {currentScreen === 'completed' && <CompletedScreen />}
      {currentScreen === 'settings' && <SettingsScreen />}
    </div>
  );
}

export default App;
