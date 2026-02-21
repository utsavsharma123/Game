import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { TopBar } from './TopBar';
import { ClueCard } from './ClueCard';
import { Inventory } from './Inventory';
import { HelpBar } from './HelpBar';
import { useGame } from '../contexts/GameContext';
import { Move } from 'lucide-react';

type PuzzlePiece = {
    id: string;
    x: number;
    y: number;
    row: number;
    col: number;
};

const GRID_SIZE = 360;
const GRID_ROWS = 3;
const GRID_COLS = 3;
const CELL_SIZE = GRID_SIZE / GRID_COLS;
const ALIGN_TOLERANCE = 40;
/** Image from images folder that is broken into pieces for the puzzle */
const PUZZLE_IMAGE = '/images/pic.jpeg';

const createInitialPieces = (): PuzzlePiece[] => {
    const pieces: PuzzlePiece[] = [];
    for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
            pieces.push({
                id: `piece-${row}-${col}`,
                x: Math.random() * 400 + 50,  // Random scattered positions
                y: Math.random() * 300 + 300, // Below the frame
                row,
                col,
            });
        }
    }
    return pieces;
};

export function FurnitureRoom() {
    const { solvePuzzle, addToInventory, changeRoom } = useGame();
    const [pieces, setPieces] = useState<PuzzlePiece[]>(() => createInitialPieces());
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [solved, setSolved] = useState(false);
    const [showCode, setShowCode] = useState(false);
    const [frameOrigin, setFrameOrigin] = useState<{ x: number; y: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ startX: number; startY: number; itemX: number; itemY: number } | null>(
        null
    );

    useLayoutEffect(() => {
        const measure = () => {
            if (!containerRef.current || !frameRef.current) return;
            const cr = containerRef.current.getBoundingClientRect();
            const fr = frameRef.current.getBoundingClientRect();
            const origin = { x: fr.left - cr.left, y: fr.top - cr.top };
            setFrameOrigin(origin);
            setPieces((prev) => {
                if (prev.some((p) => p.x !== 0 || p.y !== 0)) return prev;
                return prev.map((piece) => ({
                    ...piece,
                    x: origin.x + piece.col * CELL_SIZE + (Math.random() * 120 - 60),
                    y: origin.y + GRID_SIZE + 40 + Math.random() * 40,
                }));
            });
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);

    const handleMouseDown = (e: React.MouseEvent, id: string) => {
        if (solved) return;
        const piece = pieces.find((p) => p.id === id);
        if (!piece) return;

        setDraggingId(id);
        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            itemX: piece.x,
            itemY: piece.y,
        };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!draggingId || !dragRef.current) return;

        const deltaX = e.clientX - dragRef.current.startX;
        const deltaY = e.clientY - dragRef.current.startY;

        setPieces((prev) =>
            prev.map((piece) =>
                piece.id === draggingId
                    ? {
                          ...piece,
                          x: dragRef.current!.itemX + deltaX,
                          y: dragRef.current!.itemY + deltaY,
                      }
                    : piece
            )
        );
    };

    const handleMouseUp = () => {
        setDraggingId(null);
        dragRef.current = null;
    };

    useEffect(() => {
        if (solved || !frameOrigin) return;

        const allAligned = pieces.every((piece) => {
            const targetX = frameOrigin.x + piece.col * CELL_SIZE;
            const targetY = frameOrigin.y + piece.row * CELL_SIZE;
            return (
                Math.abs(piece.x - targetX) < ALIGN_TOLERANCE &&
                Math.abs(piece.y - targetY) < ALIGN_TOLERANCE
            );
        });

        if (allAligned) {
            setSolved(true);
            setTimeout(() => {
                setShowCode(true);
                solvePuzzle('furniture');
                addToInventory({ id: 'code-48', name: 'Code: 4.8', icon: '🧩' });
            }, 600);
        }
    }, [pieces, solved, frameOrigin, solvePuzzle, addToInventory]);

    const getPieceStyle = (piece: PuzzlePiece) => {
        // 3×3 grid: each tile is one ninth; position (col,row) = (col*50)%, (row*50)%
        const backgroundPositionX = piece.col * 50;
        const backgroundPositionY = piece.row * 50;

        return {
            left: `${piece.x}px`,
            top: `${piece.y}px`,
            width: `${CELL_SIZE - 8}px`,
            height: `${CELL_SIZE - 8}px`,
            backgroundImage: `url(${PUZZLE_IMAGE})`,
            backgroundSize: `${GRID_COLS * 100}% ${GRID_ROWS * 100}%`,
            backgroundPosition: `${backgroundPositionX}% ${backgroundPositionY}%`,
        } as React.CSSProperties;
    };

    return (
        <div
            className="min-h-screen bg-[#0B0B0E] relative overflow-hidden"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            <TopBar roomTitle="The Order of Shadows" />

            <ClueCard text="The image is broken. Restore what was hidden." />

            <div className="absolute inset-0 flex items-center justify-center">
                <div
                    ref={containerRef}
                    className="relative w-full max-w-4xl h-[600px] bg-[#121217]/50 border border-[#2A1E16] mx-8 rounded-lg overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(198,161,91,0.25)_0,_transparent_55%)]" />

                    {/* Puzzle grid area — frame position is measured for alignment check */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div
                            ref={frameRef}
                            className="relative border border-[#C6A15B]/40 rounded-lg shadow-inner overflow-hidden bg-[#050608]"
                            style={{ width: GRID_SIZE, height: GRID_SIZE }}
                        >
                            {/* Faint full image in frame so player sees what they are assembling */}
                            <div
                                className="absolute inset-0 opacity-20"
                                style={{
                                    backgroundImage: `url(${PUZZLE_IMAGE})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                }}
                            />
                            {/* Grid lines over the target area */}
                            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 border border-[#C6A15B]/20">
                                {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, i) => (
                                    <div key={i} className="border border-[#C6A15B]/25" />
                                ))}
                            </div>
                        </div>
                        <p className="mt-4 text-[#9C9C9C] text-xs font-serif tracking-wider text-center pointer-events-auto">
                            Drag each fragment into the frame above until the broken image becomes whole.
                        </p>
                    </div>

                    {/* Draggable pieces */}
                    <div className="absolute inset-0 pointer-events-none">
                        {pieces.map((piece) => (
                            <button
                                key={piece.id}
                                type="button"
                                className={`absolute rounded-sm border border-[#C6A15B]/30 shadow-lg cursor-move transition-transform duration-150 pointer-events-auto overflow-hidden
                                    ${draggingId === piece.id ? 'scale-105 z-40 ring-2 ring-[#C6A15B]/50' : 'z-20 hover:scale-[1.02]'}`}
                                style={getPieceStyle(piece)}
                                onMouseDown={(e) => handleMouseDown(e, piece.id)}
                            >
                                <span className="absolute bottom-0 right-0 p-1 bg-black/30 rounded-tl text-[#EDEDED]/40">
                                    <Move className="w-3 h-3" />
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Solved overlay and move to next room */}
            {showCode && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0B0B0E]/90 backdrop-blur-sm z-40">
                    <div className="bg-[#1A120E] border-2 border-[#C6A15B] p-12 rounded-lg shadow-2xl text-center max-w-lg">
                        <h2 className="text-3xl font-serif text-[#EDEDED] mb-6 tracking-widest">
                            Image Restored
                        </h2>
                        <p className="text-[#9C9C9C] font-serif mb-6 leading-relaxed">
                            Every fragment falls into place. The pattern resolves into a single, undeniable
                            truth.
                        </p>
                        <div className="text-4xl font-serif text-[#C6A15B] tracking-wider mb-8 drop-shadow-[0_0_12px_rgba(198,161,91,0.6)]">
                            4.8
                        </div>
                        <button
                            onClick={() => changeRoom('clock')}
                            className="px-8 py-3 bg-[#6A0F1B] hover:bg-[#B11226] text-[#EDEDED] font-serif transition-colors duration-300 border border-[#C6A15B]/30"
                        >
                            Continue to Final Room
                        </button>
                    </div>
                </div>
            )}

            <HelpBar
                disabled={solved}
                onSkip={() => changeRoom('clock')}
                nextRoomLabel="Clock Room"
                answerContent={
                    <div>
                        <p className="text-[#9C9C9C] mb-4 text-sm">
                            Each square belongs somewhere inside the central 3×3 frame.
                        </p>
                        <p className="text-[#9C9C9C] mb-2 text-sm">
                            When every fragment is close to its matching position, the full image (and the
                            number 4.8) appears and the room will let you pass.
                        </p>
                    </div>
                }
            />

            <div className="absolute bottom-32 left-0 right-0 flex justify-center pointer-events-none">
                <Inventory />
            </div>
        </div>
    );
}
