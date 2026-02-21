import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"]
  }
});

// Game state storage
const rooms = new Map();
const players = new Map();

// Room management
class GameRoom {
  constructor(roomCode) {
    this.roomCode = roomCode;
    this.players = new Map();
    this.gameState = {
      currentRoom: 'menu',
      timeRemaining: 600,
      hintsRemaining: 3,
      inventory: [],
      solvedPuzzles: [],
      gameActive: false,
      startTime: null
    };
    this.timerInterval = null;
    this.createdAt = Date.now();
  }

  addPlayer(playerId, playerName) {
    const player = {
      id: playerId,
      name: playerName,
      score: 0,
      joinedAt: Date.now(),
      isReady: false
    };
    this.players.set(playerId, player);
    return player;
  }

  removePlayer(playerId) {
    this.players.delete(playerId);
    
    // Clean up timer if room is empty
    if (this.players.size === 0 && this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    
    return this.players.size === 0; // return true if room is empty
  }

  getPlayerCount() {
    return this.players.size;
  }

  updateGameState(newState) {
    this.gameState = { ...this.gameState, ...newState };
  }

  startGame() {
    this.gameState.gameActive = true;
    this.gameState.startTime = Date.now();
    this.gameState.currentRoom = 'mirror';
    this.gameState.timeRemaining = 600;
    
    // Start the server-side timer
    this.startTimer();
  }

  startTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.timerInterval = setInterval(() => {
      if (this.gameState.timeRemaining > 0) {
        this.gameState.timeRemaining -= 1;
        
        // Broadcast updated game state to all players in room
        io.to(this.roomCode).emit('game-state', this.gameState);
        
        // Also broadcast timer-specific update for immediate UI updates
        io.to(this.roomCode).emit('timer-update', {
          timeRemaining: this.gameState.timeRemaining,
          isRunning: this.gameState.gameActive
        });
        
        // Check if time is up
        if (this.gameState.timeRemaining === 0) {
          this.endGame();
          io.to(this.roomCode).emit('time-up');
        }
      } else {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    }, 1000);
  }

  endGame() {
    this.gameState.gameActive = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
}

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  // Create or join a room
  socket.on('create-room', (playerName) => {
    const roomCode = generateRoomCode();
    const room = new GameRoom(roomCode);
    const player = room.addPlayer(socket.id, playerName);
    
    rooms.set(roomCode, room);
    players.set(socket.id, { roomCode, playerName });
    
    socket.join(roomCode);
    socket.emit('room-created', { roomCode, playerId: socket.id });
    socket.emit('game-state', room.gameState);
    
    console.log(`Room ${roomCode} created by ${playerName}`);
  });

  socket.on('join-room', ({ roomCode, playerName }) => {
    const room = rooms.get(roomCode);
    
    if (!room) {
      socket.emit('error', 'Room not found');
      return;
    }

    if (room.getPlayerCount() >= 4) {
      socket.emit('error', 'Room is full');
      return;
    }

    const player = room.addPlayer(socket.id, playerName);
    players.set(socket.id, { roomCode, playerName });
    
    socket.join(roomCode);
    socket.emit('room-joined', { roomCode, playerId: socket.id });
    
    // Send comprehensive game state to rejoining player
    socket.emit('game-state', room.gameState);
    
    // Send timer status specifically
    socket.emit('timer-update', {
      timeRemaining: room.gameState.timeRemaining,
      isRunning: room.gameState.gameActive
    });
    
    // Send current room information
    socket.emit('room-info', {
      currentRoom: room.gameState.currentRoom,
      gameActive: room.gameState.gameActive,
      timeRemaining: room.gameState.timeRemaining
    });
    
    // Notify other players about the rejoining player
    socket.to(roomCode).emit('player-rejoined', {
      player: { id: socket.id, name: playerName },
      playerCount: room.getPlayerCount()
    });

    // Send current player list to everyone
    const playerList = Array.from(room.players.values()).map(p => ({
      id: p.id,
      name: p.name,
      score: p.score,
      isReady: p.isReady
    }));
    
    io.to(roomCode).emit('players-updated', playerList);
    
    console.log(`${playerName} joined room ${roomCode}`);
  });

  // Game state updates
  socket.on('update-game-state', (newState) => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const room = rooms.get(playerData.roomCode);
    if (!room) return;

    room.updateGameState(newState);
    
    // Broadcast to all players in room
    io.to(playerData.roomCode).emit('game-state', room.gameState);
  });

  // Puzzle solving
  socket.on('solve-puzzle', (puzzleId) => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const room = rooms.get(playerData.roomCode);
    if (!room) return;

    if (!room.gameState.solvedPuzzles.includes(puzzleId)) {
      room.gameState.solvedPuzzles.push(puzzleId);
      
      // Update player score
      const player = room.players.get(socket.id);
      if (player) {
        player.score += 100;
      }

      io.to(playerData.roomCode).emit('puzzle-solved', {
        puzzleId,
        playerId: socket.id,
        solvedPuzzles: room.gameState.solvedPuzzles
      });

      io.to(playerData.roomCode).emit('game-state', room.gameState);
    }
  });

  // Inventory updates
  socket.on('add-to-inventory', (item) => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const room = rooms.get(playerData.roomCode);
    if (!room) return;

    // Remove existing item with same ID, then add new one
    room.gameState.inventory = room.gameState.inventory.filter(i => i.id !== item.id);
    room.gameState.inventory.push(item);

    io.to(playerData.roomCode).emit('inventory-updated', room.gameState.inventory);
    io.to(playerData.roomCode).emit('game-state', room.gameState);
  });

  // Room navigation
  socket.on('change-room', (newRoom) => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const room = rooms.get(playerData.roomCode);
    if (!room) return;

    room.gameState.currentRoom = newRoom;
    if (newRoom !== 'menu') {
      room.gameState.timeRemaining = 600; // Reset timer for new room
    }

    io.to(playerData.roomCode).emit('game-state', room.gameState);
    io.to(playerData.roomCode).emit('room-changed', { newRoom, playerId: socket.id });
  });

  // Start game
  socket.on('start-game', () => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const room = rooms.get(playerData.roomCode);
    if (!room) return;

    console.log(`Starting game in room ${playerData.roomCode}`);
    
    room.startGame();
    
    // Broadcast game started event
    io.to(playerData.roomCode).emit('game-started');
    
    // Broadcast initial game state
    io.to(playerData.roomCode).emit('game-state', room.gameState);
    
    // Broadcast timer status to ensure all clients are synchronized
    io.to(playerData.roomCode).emit('timer-update', {
      timeRemaining: room.gameState.timeRemaining,
      isRunning: room.gameState.gameActive
    });
    
    console.log(`Game started in room ${playerData.roomCode}, timer: ${room.gameState.timeRemaining}s`);
  });

  // Chat system
  socket.on('send-message', (message) => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const messageData = {
      id: uuidv4(),
      playerId: socket.id,
      playerName: playerData.playerName,
      message,
      timestamp: Date.now()
    };

    io.to(playerData.roomCode).emit('new-message', messageData);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    
    const playerData = players.get(socket.id);
    if (playerData) {
      const room = rooms.get(playerData.roomCode);
      
      if (room) {
        const shouldDeleteRoom = room.removePlayer(socket.id);
        
        if (shouldDeleteRoom) {
          rooms.delete(playerData.roomCode);
          console.log(`Room ${playerData.roomCode} deleted (empty)`);
        } else {
          // Notify other players
          socket.to(playerData.roomCode).emit('player-left', {
            playerId: socket.id,
            playerCount: room.getPlayerCount()
          });

          // Send updated player list
          const playerList = Array.from(room.players.values()).map(p => ({
            id: p.id,
            name: p.name,
            score: p.score,
            isReady: p.isReady
          }));
          
          io.to(playerData.roomCode).emit('players-updated', playerList);
        }
      }
      
      players.delete(socket.id);
    }
  });
});

// Helper function to generate room codes
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

// REST API endpoints
app.get('/api/rooms', (req, res) => {
  const roomList = Array.from(rooms.values()).map(room => ({
    code: room.id,
    playerCount: room.getPlayerCount(),
    gameActive: room.gameState.gameActive,
    createdAt: room.createdAt
  }));
  
  res.json(roomList);
});

app.get('/api/rooms/:code', (req, res) => {
  const room = rooms.get(req.params.code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  
  res.json({
    code: room.id,
    playerCount: room.getPlayerCount(),
    gameActive: room.gameState.gameActive,
    gameState: room.gameState
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Multiplayer server running on port ${PORT}`);
});
