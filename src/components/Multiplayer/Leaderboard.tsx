import { Trophy, Medal, Award } from 'lucide-react';
import { useMultiplayer } from '../../contexts/MultiplayerContext';

export function Leaderboard() {
  const { players, roomCode } = useMultiplayer();

  if (!roomCode || players.length === 0) {
    return null;
  }

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-400" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-300" />;
      case 3:
        return <Award className="w-5 h-5 text-orange-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-[#A3A3A3]">#{rank}</span>;
    }
  };

  return (
    <div className="fixed top-20 right-4 w-72 bg-[#151518] border border-[#B11226]/50 rounded-lg shadow-xl z-30">
      <div className="flex items-center gap-2 p-3 border-b border-[#B11226]/30">
        <Trophy className="w-4 h-4 text-[#B11226]" />
        <h3 className="font-semibold text-sm">Leaderboard</h3>
      </div>
      
      <div className="p-3 space-y-2">
        {sortedPlayers.map((player, index) => (
          <div 
            key={player.id} 
            className={`flex items-center gap-3 p-2 rounded ${
              index === 0 ? 'bg-[#B11226]/10 border border-[#B11226]/30' : 
              index === 1 ? 'bg-gray-300/5 border border-gray-300/20' :
              index === 2 ? 'bg-orange-600/5 border border-orange-600/20' :
              'bg-[#0C0C0F]/50'
            }`}
          >
            <div className="flex items-center justify-center w-8">
              {getRankIcon(index + 1)}
            </div>
            
            <div className="w-8 h-8 bg-[#B11226] rounded-full flex items-center justify-center text-xs font-bold">
              {player.name.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{player.name}</p>
              <p className="text-xs text-[#A3A3A3]">{player.score} points</p>
            </div>
            
            {player.isReady && (
              <span className="w-2 h-2 bg-green-400 rounded-full" title="Ready" />
            )}
          </div>
        ))}
        
        {sortedPlayers.length === 0 && (
          <p className="text-center text-[#A3A3A3] text-sm py-4">
            No players yet
          </p>
        )}
      </div>
      
      {/* Room info */}
      <div className="p-3 border-t border-[#B11226]/30">
        <div className="text-center">
          <p className="text-xs text-[#A3A3A3]">Room Code</p>
          <p className="text-lg font-mono font-bold text-[#B11226]">{roomCode}</p>
        </div>
      </div>
    </div>
  );
}
