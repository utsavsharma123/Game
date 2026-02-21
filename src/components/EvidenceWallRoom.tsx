import { useState, useEffect } from 'react';
import { TopBar } from './TopBar';
import { HelpBar } from './HelpBar';
import { useGame } from '../contexts/GameContext';
import { Pin, Link2, Search, Crosshair, AlertTriangle } from 'lucide-react';

const WALL_HINTS = [
    'Connect the Estate Lawyer card to the other evidence cards by clicking two cards to draw a string between them.',
    'You need the Lawyer linked to: the Victim (Eliza), the Trust (1912), the Ledger (2735), the Meeting, and the Time of Death (3:05).',
    'Draw at least 5 connections, with at least 3 involving the Lawyer, to close the case.',
];

const FINAL_NODES = [
    { id: 'eliza', label: 'Eliza Ashford', x: 512, y: 120, info: 'Victim. Age 27. Discovered the conspiracy.' },
    { id: 'trust', label: 'Ashford Trust', x: 240, y: 280, info: 'Founded 1912. The source of the stolen funds.' },
    { id: 'ledger', label: 'Ledger 2735', x: 784, y: 280, info: 'Evidence of 2 missing records and shell companies.' },
    { id: 'meeting', label: 'April 8 Meeting', x: 240, y: 520, info: 'The board meeting Eliza planned to expose them at.' },
    { id: 'time', label: '3:05 AM - Death', x: 784, y: 520, info: 'The actual moment she was silenced.' },
    { id: 'lawyer', label: 'Estate Lawyer', x: 512, y: 400, info: 'Present in security logs from 2:48 to 3:11.', killer: true },
];

export function EvidenceWallRoom() {
    const { gameState, solvePuzzle, changeRoom, useHint } = useGame();
    const [connections, setConnections] = useState<[string, string][]>([]);
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [solved, setSolved] = useState(false);
    const [showFinale, setShowFinale] = useState(false);
    const [revealedHintIndex, setRevealedHintIndex] = useState(-1);
    const [hintMessage, setHintMessage] = useState<string | null>(null);

    const handleRevealHint = () => {
        const used = useHint();
        if (used) {
            const next = revealedHintIndex + 1;
            setRevealedHintIndex(next);
            setHintMessage(WALL_HINTS[Math.min(next, WALL_HINTS.length - 1)]);
        }
    };

    // Core connection logic: Eliza discovered corruption (Trust/Ledger) 
    // and planned to expose it (Meeting), but was killed (Time) by the Lawyer.
    // To win, the lawyer must be connected to the evidence or the victim.

    const handleNodeClick = (id: string) => {
        if (solved) return;

        if (selectedNode === null) {
            setSelectedNode(id);
        } else if (selectedNode === id) {
            setSelectedNode(null);
        } else {
            // Create connection
            const newConn: [string, string] = [selectedNode, id];

            // Check if already exists
            const exists = connections.some(c =>
                (c[0] === newConn[0] && c[1] === newConn[1]) ||
                (c[0] === newConn[1] && c[1] === newConn[0])
            );

            if (!exists) {
                setConnections(prev => [...prev, newConn]);
            }
            setSelectedNode(null);
        }
    };

    useEffect(() => {
        // Check for "The Triangle of Truth": Lawyer must be connected to specific nodes
        // or we can just require a certain number of connections that include the killer
        const lawyerConnections = connections.filter(c => c.includes('lawyer'));

        if (lawyerConnections.length >= 3 && connections.length >= 5) {
            setSolved(true);
            solvePuzzle('wall');
            setTimeout(() => setShowFinale(true), 1000);
        }
    }, [connections, solvePuzzle]);

    return (
        <div className="min-h-screen bg-[#1A120E] relative overflow-hidden font-serif flex flex-col">
            <div className="absolute inset-0 bg-[#000]/40 pointer-events-none" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cork-board.png')] opacity-30 select-none" />

            <TopBar roomTitle="Final Case — The Ashford Conspiracy" />

            {/* Clue strip - positioned below TopBar with proper spacing */}
            <div className="relative z-20 pt-24 px-6 pb-6 flex justify-center">
                <div className="w-full max-w-3xl bg-[#1A120E]/95 backdrop-blur-sm border border-[#C6A15B]/20 rounded-lg shadow-xl px-6 py-4 text-center">
                    <div className="text-[10px] text-[#C6A15B] font-semibold tracking-widest uppercase mb-2">Clue</div>
                    <p className="text-[#EDEDED] font-serif text-base leading-relaxed">
                        Connect all the clues from the mansion. The Trust founded in 1912, the Ledger Ref 2735, the Board Meeting, and the True Time of Death. Expose the one who was there.
                    </p>
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-8 pb-32 relative">
                <div className="relative w-full aspect-[16/9] max-w-6xl bg-[#3D2B1F]/40 border-[16px] border-[#2A1E16] rounded shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden">

                    {/* Strings Layer */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 transition-opacity duration-1000">
                        {connections.map((conn, idx) => {
                            const start = FINAL_NODES.find(n => n.id === conn[0])!;
                            const end = FINAL_NODES.find(n => n.id === conn[1])!;
                            return (
                                <line
                                    key={idx}
                                    x1={`${(start.x / 1024) * 100}%`}
                                    y1={`${(start.y / 768) * 100}%`}
                                    x2={`${(end.x / 1024) * 100}%`}
                                    y2={`${(end.y / 768) * 100}%`}
                                    stroke={conn.includes('lawyer') ? '#B11226' : '#8B7355'}
                                    strokeWidth={conn.includes('lawyer') ? '3' : '2'}
                                    strokeDasharray={conn.includes('lawyer') ? '0' : '4,2'}
                                    className="transition-all duration-500"
                                />
                            );
                        })}
                    </svg>

                    {/* Nodes Layer */}
                    <div className="absolute inset-0 z-20">
                        {FINAL_NODES.map(node => (
                            <div
                                key={node.id}
                                onClick={() => handleNodeClick(node.id)}
                                className={`absolute w-44 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 group
                  ${selectedNode === node.id ? 'scale-110 z-40' : 'hover:scale-105 z-30'}
                `}
                                style={{ left: `${(node.x / 1024) * 100}%`, top: `${(node.y / 768) * 100}%` }}
                            >
                                {/* Visual Card */}
                                <div className={`relative bg-[#E6D5B8] p-4 shadow-2xl border-t-8 rounded-sm
                   ${selectedNode === node.id ? 'border-[#B11226] ring-4 ring-[#B11226]/20' : 'border-[#2A1E16]/30'}
                   ${node.id === 'lawyer' ? '-rotate-1' : idxToRotation(node.id)}
                `}>
                                    <Pin className={`absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-6 drop-shadow-md transition-colors
                    ${connections.some(c => c.includes(node.id)) ? 'text-[#B11226]' : 'text-gray-400'}
                  `} />

                                    {node.id === 'lawyer' ? (
                                        <div className="w-full h-24 bg-gray-400 mb-3 grayscale overflow-hidden relative">
                                            <div className="absolute inset-0 bg-[#000]/20" />
                                            <Search className="absolute inset-0 m-auto text-white/40 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    ) : (
                                        <div className="flex justify-between items-center mb-2 border-b border-black/10 pb-1">
                                            <span className="text-[10px] font-bold text-black/40 uppercase tracking-widest">Exhibit {node.id.toUpperCase()}</span>
                                            <Link2 className="w-3 h-3 text-black/20" />
                                        </div>
                                    )}

                                    <h4 className="text-xs font-bold text-[#2A1E16] mb-1">{node.label}</h4>
                                    <p className="text-[9px] text-[#2A1E16]/70 leading-tight italic line-clamp-2">"{node.info}"</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Environmental Mood */}
                    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_40%,transparent_0%,rgba(0,0,0,0.6)_100%)] z-50" />
                </div>

                {/* Hints button + revealed hint */}
                <div className="absolute bottom-32 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                    <button
                        type="button"
                        onClick={handleRevealHint}
                        disabled={solved || gameState.hintsRemaining <= 0}
                        className="px-6 py-3 bg-[#1A120E] hover:bg-[#2A2018] text-[#C6A15B] tracking-[0.2em] font-bold text-xs uppercase border border-[#C6A15B]/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        💡 Hints ({gameState.hintsRemaining})
                    </button>
                    {hintMessage && (
                        <div className="max-w-xl px-4 py-3 bg-[#1A120E]/95 border border-[#C6A15B]/30 rounded text-center">
                            <p className="text-[#EDEDED] font-serif text-sm">💡 {hintMessage}</p>
                        </div>
                    )}
                </div>
            </div>

            <HelpBar
                disabled={solved}
                onSkip={() => changeRoom('menu')}
                nextRoomLabel="Case Closed"
                answerContent={
                    <div className="space-y-3">
                        <p className="text-[#C6A15B] font-bold">THE CONVERGENCE:</p>
                        <p className="text-xs text-[#9C9C9C]">
                            Connect the <strong>Estate Lawyer</strong> to all other evidence:
                            Victim age (27), Trust (1912), Ledger (2735), and the True Time (3:05).
                        </p>
                        <p className="text-xs text-[#9C9C9C]">You need at least 5 strings to reveal the truth.</p>
                    </div>
                }
            />

            {/* Finale Overlay */}
            {showFinale && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0B0B0E]/98 backdrop-blur-xl z-[100] animate-fade-in text-center p-12">
                    <div className="max-w-2xl">
                        <div className="flex justify-center mb-8 gap-12">
                            <Crosshair className="text-[#B11226] w-12 h-12 shadow-[0_0_20px_rgba(177,18,38,0.5)]" />
                            <AlertTriangle className="text-[#C6A15B] w-12 h-12" />
                        </div>

                        <h2 className="text-6xl text-[#EDEDED] font-bold mb-4 tracking-tighter uppercase">Case Closed</h2>
                        <div className="w-32 h-1 bg-[#B11226] mx-auto mb-12" />

                        <p className="text-xl text-[#9C9C9C] mb-8 leading-relaxed font-serif italic">
                            The red strings form a triangle pointing directly to the Lawyer...<br />
                            He forged the trust accounts. Eliza found out. He killed her at 3:05 AM and staged the ritual to hide a simple financial crime.
                        </p>

                        <div className="bg-[#1A120E] border border-[#C6A15B]/30 p-8 rounded mb-12">
                            <p className="text-[#C6A15B] text-sm tracking-[0.4em] uppercase mb-4 font-bold">Official Resolution</p>
                            <h3 className="text-3xl text-[#EDEDED] font-serif mb-2">Confirmed Homicide</h3>
                            <p className="text-[#9C9C9C] text-xs">Perpetrator: Estate Lawyer | Motive: Financial Embezzlement</p>
                        </div>

                        <div className="flex flex-col gap-6 items-center">
                            <div className="text-[#C6A15B] text-sm animate-pulse italic">“Truth survives.”</div>
                            <button
                                onClick={() => window.location.reload()}
                                className="px-16 py-5 bg-[#B11226] hover:bg-[#8B0E1D] text-[#EDEDED] text-xl font-bold tracking-[0.5em] transition-all border-2 border-white/10 hover:shadow-[0_0_50px_rgba(177,18,38,0.4)]"
                            >
                                END INVESTIGATION
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Audio/Visual Payoff Styles */}
            <style dangerouslySetInnerHTML={{
                __html: `
        @keyframes idxRotate {
          0% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
          100% { transform: rotate(-2deg); }
        }
      `}} />
        </div>
    );
}

function idxToRotation(id: string) {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return `rotate(${(hash % 6) - 3}deg)`;
}
