import { Users } from 'lucide-react';
import { useMultiplayer } from '../../contexts/MultiplayerContext';

export function PlayerList() {
  const { players, roomCode } = useMultiplayer();

  if (!roomCode || players.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-20 left-4 w-64 bg-[#151518] border border-[#B11226]/50 rounded-lg shadow-xl z-30">
      <div className="flex items-center gap-2 p-3 border-b border-[#B11226]/30">
        <Users className="w-4 h-4 text-[#B11226]" />
        <h3 className="font-semibold text-sm">Team Members</h3>
        <span className="text-xs text-[#A3A3A3]">({players.length})</span>
      </div>
      
      <div className="p-3 space-y-2">
        {players.map((player) => (
          <div key={player.id} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#B11226] rounded-full flex items-center justify-center text-xs font-bold">
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{player.name}</p>
              <p className="text-xs text-[#A3A3A3]">Score: {player.score}</p>
            </div>
            {player.isReady && (
              <span className="w-2 h-2 bg-green-400 rounded-full" title="Ready" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
