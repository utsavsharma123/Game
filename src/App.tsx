import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider, useGame } from './contexts/GameContext';
import { MultiplayerProvider } from './contexts/MultiplayerContext';
import LandingPage from './pages/LandingPage';
import { MenuScreen } from './components/MenuScreen';
import { PianoRoom } from './components/PianoRoom';
import { FurnitureRoom } from './components/FurnitureRoom';
import { ClockRoom } from './components/ClockRoom';
import { MirrorRoom } from './components/MirrorRoom';
import { EvidenceWallRoom } from './components/EvidenceWallRoom';

function GameRouter() {
  const { gameState } = useGame();

  switch (gameState.currentRoom) {
    case 'menu': return <MenuScreen />;
    case 'piano': return <PianoRoom />;
    case 'furniture': return <FurnitureRoom />;
    case 'clock': return <ClockRoom />;
    case 'mirror': return <MirrorRoom />;
    case 'wall': return <EvidenceWallRoom />;
    default: return <MenuScreen />;
  }
}

function App() {
  return (
    <BrowserRouter>
      <MultiplayerProvider>
        <GameProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/play" element={<GameRouter />} />
            {/* Support the old links just in case, but they'll just go to the game */}
            <Route path="/room/*" element={<GameRouter />} />
          </Routes>
        </GameProvider>
      </MultiplayerProvider>
    </BrowserRouter>
  );
}

export default App;
