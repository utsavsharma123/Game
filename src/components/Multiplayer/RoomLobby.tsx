import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Users, Play, ArrowLeft, Loader2 } from 'lucide-react';
import { useMultiplayer } from '../../contexts/MultiplayerContext';
import { useGame } from '../../contexts/GameContext';

interface RoomLobbyProps {
  onExit: () => void;
}

export function RoomLobby({ onExit }: RoomLobbyProps) {
  const navigate = useNavigate();
  const { 
    roomCode, 
    players, 
    isConnected, 
    startGame, 
    createRoom, 
    joinRoom,
    connectionError
  } = useMultiplayer();
  const { startGame: startSinglePlayerGame } = useGame();
  const [playerName, setPlayerName] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCreateRoom = async () => {
    if (!playerName.trim()) return;
    
    setIsCreating(true);
    try {
      await createRoom(playerName.trim());
    } catch (error) {
      console.error('Failed to create room:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim() || !joinCode.trim()) return;
    
    setIsJoining(true);
    try {
      await joinRoom(joinCode.toUpperCase(), playerName.trim());
    } catch (error) {
      console.error('Failed to join room:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsJoining(false);
    }
  };

  const handleCopyCode = async () => {
    if (roomCode) {
      try {
        await navigator.clipboard.writeText(roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy:', error);
      }
    }
  };

  const handleStartGame = () => {
    console.log('Start game button clicked!');
    startGame();
    startSinglePlayerGame();
    console.log('Starting game and navigating...');
    // Navigate to the game after a short delay to ensure state is updated
    setTimeout(() => {
      navigate('/play');
    }, 100);
  };

  if (!isConnected || connectionError) {
    return (
      <div className="min-h-screen bg-[#0C0C0F] text-[#EDEDED] flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-[#B11226]" />
          <p className="text-xl">
            {connectionError || 'Connecting to multiplayer server...'}
          </p>
          <p className="text-sm text-[#A3A3A3]">
            Make sure the backend server is running on port 3001
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-[#B11226] hover:bg-[#8B0E1D] transition-all rounded"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (roomCode) {
    // In room view
    return (
      <div className="min-h-screen bg-[#0C0C0F] text-[#EDEDED] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#151518] border-b-2 border-[#B11226]/30">
          <button
            onClick={onExit}
            className="p-2 hover:bg-[#B11226]/20 rounded transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold">Room Lobby</h1>
            <p className="text-sm text-[#A3A3A3]">Code: {roomCode}</p>
          </div>

          <button
            onClick={handleCopyCode}
            className="p-2 hover:bg-[#B11226]/20 rounded transition-colors"
            title="Copy room code"
          >
            <Copy className="w-6 h-6" />
          </button>
        </div>

        {/* Main content */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-2xl space-y-8">
            {/* Players list */}
            <div className="bg-[#151518] rounded-lg p-6 border border-[#B11226]/30">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-5 h-5 text-[#B11226]" />
                <h2 className="text-xl font-semibold">
                  Players ({players.length}/4)
                </h2>
              </div>
              
              <div className="space-y-3">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-3 bg-[#0C0C0F] rounded border border-[#A3A3A3]/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#B11226] rounded-full flex items-center justify-center text-sm font-bold">
                        {player.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium">{player.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[#A3A3A3]">Score: {player.score}</span>
                      {player.isReady && (
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">Ready</span>
                      )}
                    </div>
                  </div>
                ))}
                
                {players.length === 0 && (
                  <p className="text-center text-[#A3A3A3] py-4">Waiting for players...</p>
                )}
              </div>
            </div>

            {/* Game controls */}
            <div className="text-center space-y-4">
              {players.length >= 1 ? (
                <button
                  onClick={handleStartGame}
                  className="px-8 py-3 bg-[#B11226] hover:bg-[#8B0E1D] transition-all font-semibold rounded-lg flex items-center gap-3 mx-auto"
                >
                  <Play className="w-5 h-5" />
                  Start Game
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-[#A3A3A3]">Need at least 1 player to start</p>
                  <p className="text-sm text-[#A3A3A3]">Share the room code with friends to join!</p>
                </div>
              )}
              
              {copied && (
                <p className="text-green-400 text-sm">Room code copied to clipboard!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Room creation/joining view
  return (
    <div className="min-h-screen bg-[#0C0C0F] text-[#EDEDED] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-[#151518] border-b-2 border-[#B11226]/30">
        <button
          onClick={onExit}
          className="p-2 hover:bg-[#B11226]/20 rounded transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <h1 className="text-2xl font-bold">Multiplayer</h1>
        
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Player name input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#A3A3A3]">Your Name *</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              maxLength={20}
              className={`w-full px-4 py-3 border rounded focus:outline-none focus:ring-2 text-[#EDEDED] ${
                playerName.trim() 
                  ? 'bg-[#151518] border-[#B11226]/50 focus:ring-[#B11226]' 
                  : 'bg-[#151518] border-red-500/50 focus:ring-red-500'
              }`}
            />
            {!playerName.trim() && (
              <p className="text-xs text-red-400">Name is required to join a room</p>
            )}
          </div>

          {/* Create room */}
          <div className="space-y-4">
            <button
              onClick={handleCreateRoom}
              disabled={!playerName.trim() || isCreating}
              className="w-full px-6 py-3 bg-[#B11226] hover:bg-[#8B0E1D] disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold rounded-lg flex items-center justify-center gap-3"
            >
              {isCreating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Users className="w-5 h-5" />
              )}
              Create New Room
            </button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#A3A3A3]/20" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#0C0C0F] text-[#A3A3A3]">OR</span>
            </div>
          </div>

          {/* Join room */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#A3A3A3]">Room Code *</label>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Enter 6-character code"
                maxLength={6}
                className={`w-full px-4 py-3 border rounded focus:outline-none focus:ring-2 text-[#EDEDED] text-center text-xl font-mono ${
                  joinCode.trim() && joinCode.trim().length === 6
                    ? 'bg-[#151518] border-[#B11226]/50 focus:ring-[#B11226]' 
                    : 'bg-[#151518] border-red-500/50 focus:ring-red-500'
                }`}
              />
              {joinCode.trim() && joinCode.trim().length < 6 && (
                <p className="text-xs text-red-400">Room code must be 6 characters</p>
              )}
            </div>
            
            <button
              onClick={handleJoinRoom}
              disabled={!playerName.trim() || !joinCode.trim() || joinCode.trim().length < 6 || isJoining}
              className="w-full px-6 py-3 bg-[#151518] hover:bg-[#1A1A1F] border border-[#B11226]/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold rounded-lg flex items-center justify-center gap-3"
            >
              {isJoining ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Users className="w-5 h-5" />
              )}
              Join Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
