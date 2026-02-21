import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { GameState, InventoryItem, RoomName } from '../types/game';
import { useMultiplayer } from './MultiplayerContext';

interface GameContextValue {
    gameState: GameState;
    startGame: () => void;
    changeRoom: (room: RoomName) => void;
    solvePuzzle: (puzzleId: string) => void;
    addToInventory: (item: InventoryItem) => void;
    useHint: () => boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

const ROOM_TIME_LIMIT = 600; // 10 minutes per page (in seconds)

const INITIAL_STATE: GameState = {
    currentRoom: 'menu',
    timeRemaining: ROOM_TIME_LIMIT,
    hintsRemaining: 3,
    inventory: [],
    solvedPuzzles: [],
};

export function GameProvider({ children }: { children: ReactNode }) {
    const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
    const [timerActive, setTimerActive] = useState(false);
    const multiplayer = useMultiplayer();

    // Listen for multiplayer game state updates
    useEffect(() => {
        if (multiplayer.socket && multiplayer.isMultiplayer) {
            multiplayer.socket.on('game-state', (newGameState: any) => {
                // Ensure the received state matches GameState type
                const validState: GameState = {
                    currentRoom: newGameState.currentRoom || 'menu',
                    timeRemaining: newGameState.timeRemaining || 600,
                    hintsRemaining: newGameState.hintsRemaining || 3,
                    inventory: newGameState.inventory || [],
                    solvedPuzzles: newGameState.solvedPuzzles || [],
                };
                setGameState(validState);
                setTimerActive(validState.timeRemaining > 0 && newGameState.gameActive);
            });

            return () => {
                multiplayer.socket?.off('game-state');
            };
        }
    }, [multiplayer.socket, multiplayer.isMultiplayer]);

    // Sync timer with multiplayer timer updates
    useEffect(() => {
        if (multiplayer.isMultiplayer && multiplayer.timerInfo) {
            setGameState(prev => ({
                ...prev,
                timeRemaining: multiplayer.timerInfo.timeRemaining
            }));
            setTimerActive(multiplayer.timerInfo.isRunning);
        }
    }, [multiplayer.timerInfo, multiplayer.isMultiplayer]);

    // Local timer for single-player mode
    useEffect(() => {
        if (multiplayer.isMultiplayer || !timerActive || gameState.timeRemaining <= 0) return;

        const interval = setInterval(() => {
            setGameState((prev) => ({
                ...prev,
                timeRemaining: Math.max(0, prev.timeRemaining - 1),
            }));
        }, 1000);

        return () => clearInterval(interval);
    }, [timerActive, gameState.timeRemaining, multiplayer.isMultiplayer]);

    const startGame = () => {
        const newState: GameState = {
            ...INITIAL_STATE,
            currentRoom: 'mirror',
            timeRemaining: ROOM_TIME_LIMIT,
        };

        setGameState(newState);
        setTimerActive(true);

        // Sync with multiplayer if active
        if (multiplayer.isMultiplayer) {
            multiplayer.startGame();
        }
    };

    const changeRoom = (room: RoomName) => {
        const newState = {
            ...gameState,
            currentRoom: room,
            timeRemaining: room === 'menu' ? gameState.timeRemaining : ROOM_TIME_LIMIT,
        };

        setGameState(newState);

        // Sync with multiplayer if active
        if (multiplayer.isMultiplayer) {
            multiplayer.changeRoom(room);
        }
    };

    const solvePuzzle = (puzzleId: string) => {
        const alreadySolved = gameState.solvedPuzzles.includes(puzzleId);
        if (alreadySolved) return;

        const newState = {
            ...gameState,
            solvedPuzzles: [...gameState.solvedPuzzles, puzzleId],
        };

        setGameState(newState);

        // Sync with multiplayer if active
        if (multiplayer.isMultiplayer) {
            multiplayer.solvePuzzle(puzzleId);
        }
    };

    const addToInventory = (item: InventoryItem) => {
        const newState = {
            ...gameState,
            inventory: [...gameState.inventory.filter((i) => i.id !== item.id), item],
        };

        setGameState(newState);

        // Sync with multiplayer if active
        if (multiplayer.isMultiplayer) {
            multiplayer.addToInventory(item);
        }
    };

    const useHint = () => {
        let used = false;
        setGameState((prev) => {
            if (prev.hintsRemaining <= 0) return prev;
            used = true;
            return { ...prev, hintsRemaining: prev.hintsRemaining - 1 };
        });

        // Sync with multiplayer if active
        if (multiplayer.isMultiplayer && used) {
            multiplayer.sendGameUpdate({ hintsRemaining: gameState.hintsRemaining - 1 });
        }

        return used;
    };

    return (
        <GameContext.Provider value={{ gameState, startGame, changeRoom, solvePuzzle, addToInventory, useHint }}>
            {children}
        </GameContext.Provider>
    );
}

export function useGame() {
    const ctx = useContext(GameContext);
    if (!ctx) throw new Error('useGame must be used inside <GameProvider>');
    return ctx;
}
