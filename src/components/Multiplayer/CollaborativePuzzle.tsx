import { useState, useEffect } from 'react';
import { Users, Lightbulb, CheckCircle } from 'lucide-react';
import { useMultiplayer } from '../../contexts/MultiplayerContext';
import { useGame } from '../../contexts/GameContext';

interface CollaborativePuzzleProps {
  puzzleId: string;
  title: string;
  description: string;
  requiredPlayers: number;
  onSolve: () => void;
  children?: React.ReactNode;
}

export function CollaborativePuzzle({ 
  puzzleId, 
  title, 
  description, 
  requiredPlayers,
  onSolve,
  children 
}: CollaborativePuzzleProps) {
  const { players, sendMessage } = useMultiplayer();
  const { gameState, solvePuzzle } = useGame();
  const [contributingPlayers, setContributingPlayers] = useState<Set<string>>(new Set());
  const [isSolved, setIsSolved] = useState(false);

  const isMultiplayer = players.length > 1;
  const canSolve = isMultiplayer ? contributingPlayers.size >= requiredPlayers : true;

  useEffect(() => {
    // Check if puzzle is already solved
    if (gameState.solvedPuzzles.includes(puzzleId)) {
      setIsSolved(true);
    }
  }, [gameState.solvedPuzzles, puzzleId]);

  const handleContribute = (playerId: string) => {
    if (isSolved) return;

    const newContributors = new Set(contributingPlayers);
    if (newContributors.has(playerId)) {
      newContributors.delete(playerId);
    } else {
      newContributors.add(playerId);
    }
    
    setContributingPlayers(newContributors);

    // Check if puzzle can be solved
    if (newContributors.size >= requiredPlayers) {
      handleSolve();
    }
  };

  const handleSolve = () => {
    setIsSolved(true);
    solvePuzzle(puzzleId);
    onSolve();
    
    if (isMultiplayer) {
      sendMessage(`🎉 Team solved the ${title} puzzle!`);
    }
  };

  if (isSolved) {
    return (
      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
        <div className="flex items-center gap-3 text-green-400">
          <CheckCircle className="w-6 h-6" />
          <div>
            <h3 className="font-semibold">{title} - Solved!</h3>
            <p className="text-sm text-green-300">Great teamwork!</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isMultiplayer) {
    return (
      <div className="bg-[#151518] border border-[#B11226]/30 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Lightbulb className="w-5 h-5 text-[#B11226]" />
          <h3 className="font-semibold">{title}</h3>
        </div>
        <p className="text-sm text-[#A3A3A3] mb-4">{description}</p>
        {children}
      </div>
    );
  }

  return (
    <div className="bg-[#151518] border border-[#B11226]/50 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-3">
        <Users className="w-5 h-5 text-[#B11226]" />
        <h3 className="font-semibold">{title}</h3>
        <span className="text-xs bg-[#B11226]/20 px-2 py-1 rounded">
          {contributingPlayers.size}/{requiredPlayers} players needed
        </span>
      </div>
      
      <p className="text-sm text-[#A3A3A3] mb-4">{description}</p>

      {/* Player contributions */}
      <div className="mb-4">
        <p className="text-xs text-[#A3A3A3] mb-2">Team Contributions:</p>
        <div className="flex gap-2 flex-wrap">
          {players.map((player) => {
            const isContributing = contributingPlayers.has(player.id);
            return (
              <button
                key={player.id}
                onClick={() => handleContribute(player.id)}
                disabled={isSolved}
                className={`px-3 py-1 rounded text-sm transition-all ${
                  isContributing 
                    ? 'bg-[#B11226] text-white' 
                    : 'bg-[#0C0C0F] text-[#A3A3A3] hover:bg-[#1A1A1F]'
                } ${isSolved ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {player.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress indicator */}
      <div className="w-full bg-[#0C0C0F] rounded-full h-2 mb-4">
        <div 
          className="bg-[#B11226] h-2 rounded-full transition-all duration-300"
          style={{ width: `${(contributingPlayers.size / requiredPlayers) * 100}%` }}
        />
      </div>

      {/* Puzzle content */}
      {children}

      {/* Solve button */}
      {canSolve && (
        <button
          onClick={handleSolve}
          className="w-full mt-4 px-4 py-2 bg-[#B11226] hover:bg-[#8B0E1D] transition-all font-semibold rounded"
        >
          Solve Puzzle Together
        </button>
      )}
    </div>
  );
}
