import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import type { GameState, InventoryItem, RoomName } from '../types/game';

interface Player {
  id: string;
  name: string;
  score: number;
  isReady: boolean;
}

interface Message {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
}

interface MultiplayerContextValue {
  socket: Socket | null;
  isConnected: boolean;
  roomCode: string | null;
  players: Player[];
  messages: Message[];
  isMultiplayer: boolean;
  connectionError: string | null;
  timerInfo: { timeRemaining: number; isRunning: boolean } | null;
  
  // Room management
  createRoom: (playerName: string) => Promise<string>;
  joinRoom: (roomCode: string, playerName: string) => Promise<boolean>;
  leaveRoom: () => void;
  
  // Game actions
  startGame: () => void;
  sendGameUpdate: (newState: Partial<GameState>) => void;
  solvePuzzle: (puzzleId: string) => void;
  addToInventory: (item: InventoryItem) => void;
  changeRoom: (room: RoomName) => void;
  
  // Communication
  sendMessage: (message: string) => void;
}

const MultiplayerContext = createContext<MultiplayerContextValue | null>(null);

export function MultiplayerProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [timerInfo, setTimerInfo] = useState<{ timeRemaining: number; isRunning: boolean } | null>(null);

  useEffect(() => {
    try {
      // Initialize socket connection
      const newSocket = io(process.env.NODE_ENV === 'production' 
        ? 'https://multiplayer-escape-room-backend.onrender.com' 
        : 'http://localhost:3001');
      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Connected to multiplayer server');
        setIsConnected(true);
        setConnectionError(null);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from multiplayer server');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnectionError('Failed to connect to multiplayer server');
        setIsConnected(false);
      });

    // Room events
    newSocket.on('room-created', ({ roomCode }: { roomCode: string }) => {
      setRoomCode(roomCode);
      setIsMultiplayer(true);
    });

    newSocket.on('room-joined', ({ roomCode }: { roomCode: string }) => {
      setRoomCode(roomCode);
      setIsMultiplayer(true);
    });

    newSocket.on('error', (error: string) => {
      console.error('Socket error:', error);
      // Handle error (show toast, notification, etc.)
    });

    // Player events
    newSocket.on('players-updated', (playerList: Player[]) => {
      setPlayers(playerList);
    });

    newSocket.on('player-joined', ({ player }: { player: Player }) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        playerId: 'system',
        playerName: 'System',
        message: `${player.name} joined the room`,
        timestamp: Date.now()
      }]);
    });

    newSocket.on('player-left', ({ playerId }: { playerId: string }) => {
      const player = players.find(p => p.id === playerId);
      if (player) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          playerId: 'system',
          playerName: 'System',
          message: `${player.name} left the room`,
          timestamp: Date.now()
        }]);
      }
    });

    // Game events
    newSocket.on('game-state', (gameState: GameState) => {
      // This will be handled by the GameContext
      console.log('Received game state update:', gameState);
    });

    newSocket.on('puzzle-solved', ({ playerId }: { puzzleId: string, playerId: string }) => {
      const player = players.find(p => p.id === playerId);
      if (player) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          playerId: 'system',
          playerName: 'System',
          message: `${player.name} solved a puzzle!`,
          timestamp: Date.now()
        }]);
      }
    });

    newSocket.on('inventory-updated', (inventory: InventoryItem[]) => {
      console.log('Inventory updated:', inventory);
    });

    newSocket.on('room-changed', ({ newRoom, playerId }: { newRoom: string, playerId: string }) => {
      const player = players.find(p => p.id === playerId);
      if (player) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          playerId: 'system',
          playerName: 'System',
          message: `${player.name} moved to ${newRoom}`,
          timestamp: Date.now()
        }]);
      }
    });

    newSocket.on('game-started', () => {
      console.log('Game started event received!');
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        playerId: 'system',
        playerName: 'System',
        message: 'Game started! Good luck!',
        timestamp: Date.now()
      }]);
    });

    newSocket.on('time-up', () => {
      console.log('Time up event received!');
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        playerId: 'system',
        playerName: 'System',
        message: "⏰ Time's up! Game over.",
        timestamp: Date.now()
      }]);
    });

    // Timer updates for real-time synchronization
    newSocket.on('timer-update', (timerData: { timeRemaining: number; isRunning: boolean }) => {
      console.log('Timer update received:', timerData);
      setTimerInfo(timerData);
    });

    // Room information for rejoining players
    newSocket.on('room-info', (roomData: { currentRoom: string; gameActive: boolean; timeRemaining: number }) => {
      console.log('Room info received:', roomData);
      // This can be used to update UI when player rejoins
    });

    // Player rejoined event
    newSocket.on('player-rejoined', (data: { player: { id: string; name: string }; playerCount: number }) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        playerId: 'system',
        playerName: 'System',
        message: `${data.player.name} rejoined the game`,
        timestamp: Date.now()
      }]);
    });

    // Chat events
    newSocket.on('new-message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      newSocket.close();
    };
    } catch (error) {
      console.error('Failed to initialize multiplayer:', error);
      setConnectionError('Failed to initialize multiplayer connection');
    }
  }, []);

  const createRoom = async (playerName: string): Promise<string> => {
    if (!socket) throw new Error('Socket not connected');
    
    return new Promise((resolve, reject) => {
      socket.emit('create-room', playerName);
      
      socket.once('room-created', ({ roomCode }: { roomCode: string }) => {
        resolve(roomCode);
      });
      
      socket.once('error', (error: string) => {
        reject(new Error(error));
      });
      
      // Timeout after 5 seconds
      setTimeout(() => {
        reject(new Error('Failed to create room'));
      }, 5000);
    });
  };

  const joinRoom = async (roomCode: string, playerName: string): Promise<boolean> => {
    if (!socket) throw new Error('Socket not connected');
    
    return new Promise((resolve, reject) => {
      socket.emit('join-room', { roomCode, playerName });
      
      socket.once('room-joined', () => {
        resolve(true);
      });
      
      socket.once('error', (error: string) => {
        reject(new Error(error));
      });
      
      // Timeout after 5 seconds
      setTimeout(() => {
        reject(new Error('Failed to join room'));
      }, 5000);
    });
  };

  const leaveRoom = () => {
    if (socket) {
      socket.emit('leave-room');
    }
    setRoomCode(null);
    setPlayers([]);
    setMessages([]);
    setIsMultiplayer(false);
  };

  const startGame = () => {
    if (socket && roomCode) {
      socket.emit('start-game');
    }
  };

  const sendGameUpdate = (newState: Partial<GameState>) => {
    if (socket && roomCode) {
      socket.emit('update-game-state', newState);
    }
  };

  const solvePuzzle = (puzzleId: string) => {
    if (socket && roomCode) {
      socket.emit('solve-puzzle', puzzleId);
    }
  };

  const addToInventory = (item: InventoryItem) => {
    if (socket && roomCode) {
      socket.emit('add-to-inventory', item);
    }
  };

  const changeRoom = (room: RoomName) => {
    if (socket && roomCode) {
      socket.emit('change-room', room);
    }
  };

  const sendMessage = (message: string) => {
    if (socket && roomCode && message.trim()) {
      socket.emit('send-message', message.trim());
    }
  };

  const value: MultiplayerContextValue = {
    socket,
    isConnected,
    roomCode,
    players,
    messages,
    isMultiplayer,
    connectionError,
    timerInfo,
    createRoom,
    joinRoom,
    leaveRoom,
    startGame,
    sendGameUpdate,
    solvePuzzle,
    addToInventory,
    changeRoom,
    sendMessage,
  };

  return (
    <MultiplayerContext.Provider value={value}>
      {children}
    </MultiplayerContext.Provider>
  );
}

export function useMultiplayer() {
  const ctx = useContext(MultiplayerContext);
  if (!ctx) throw new Error('useMultiplayer must be used inside <MultiplayerProvider>');
  return ctx;
}
