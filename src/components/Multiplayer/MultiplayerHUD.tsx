import { useState } from 'react';
import { ChatPanel } from './ChatPanel';
import { PlayerList } from './PlayerList';
import { Leaderboard } from './Leaderboard';
import { useMultiplayer } from '../../contexts/MultiplayerContext';

interface MultiplayerHUDProps {
  children?: React.ReactNode;
}

export function MultiplayerHUD({ children }: MultiplayerHUDProps) {
  const { isMultiplayer } = useMultiplayer();
  const [showChat, setShowChat] = useState(false);

  if (!isMultiplayer) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      <PlayerList />
      <Leaderboard />
      <ChatPanel isOpen={showChat} onToggle={() => setShowChat(!showChat)} />
    </>
  );
}
