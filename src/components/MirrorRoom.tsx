import { useState } from 'react';
import { TopBar } from './TopBar';
import { HelpBar } from './HelpBar';
import { useGame } from '../contexts/GameContext';

const MIRROR_HINTS = [
    'Count what appears in the reflection but not in reality.',
    'Missing Candles: 2 · Hidden Number: 7 · Wall Cracks: 3 · Clock Hint: 5',
    'The 4-digit code is built from those four numbers in order: 2, 7, 3, 5.',
];

export function MirrorRoom() {
    const { gameState, solvePuzzle, addToInventory, changeRoom, useHint } = useGame();
    const [solved, setSolved] = useState(false);
    const [inputCode, setInputCode] = useState('');
    const [showCodeModal, setShowCodeModal] = useState(false);
    const [revealedHintIndex, setRevealedHintIndex] = useState(-1);
    const [hintMessage, setHintMessage] = useState<string | null>(null);

    const CORRECT_CODE = '2735';

    const handleRevealHint = () => {
        const used = useHint();
        if (used) {
            const next = revealedHintIndex + 1;
            setRevealedHintIndex(next);
            setHintMessage(MIRROR_HINTS[Math.min(next, MIRROR_HINTS.length - 1)]);
        }
    };

    const handleCheckCode = () => {
        if (inputCode === CORRECT_CODE) {
            setSolved(true);
            solvePuzzle('mirror');
            addToInventory({ id: 'ledger-clue', name: 'Ledger Ref: 2735', icon: '📝' });
            setTimeout(() => {
                setShowCodeModal(true);
            }, 500);
        } else {
            setInputCode('');
        }
    };

    return (
        <div className="min-h-screen bg-[#0B0B0E] relative overflow-hidden font-serif">
            <TopBar roomTitle="Mirror Room — The False Narrative" />

            {/* Clue strip: dedicated row so it never overlaps Physical Reality or Reflection */}
            <div className="absolute top-20 left-0 right-0 z-10 px-6 flex justify-center">
                <div className="w-full max-w-2xl bg-[#1A120E]/95 backdrop-blur-sm border border-[#C6A15B]/20 rounded-lg shadow-xl px-5 py-3 text-center">
                    <div className="text-[10px] text-[#C6A15B] font-semibold tracking-widest uppercase mb-1">Clue</div>
                    <p className="text-[#EDEDED] font-serif text-sm leading-snug">
                        Reality is manipulated. Look at the reflection and find the counts that don&apos;t match. What is the 4-digit code (LEAD-REF) hidden in the reflection?
                    </p>
                </div>
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center pt-44 pb-32 px-8">
                <div className="flex gap-12 w-full max-w-7xl h-full items-center justify-center">

                    {/* Reality Side */}
                    <div className="flex-1 flex flex-col items-center">
                        <div className="relative w-full aspect-[16/10] bg-gradient-to-b from-[#1A120E] to-[#0B0B0E] border-2 border-[#C6A15B]/20 rounded-lg p-10 shadow-2xl overflow-hidden">
                            <div className="relative h-full flex items-center justify-center gap-12 text-6xl">
                                {/* Group 1: Candles (0 in reality, 2 in mirror) - empty candelabra */}
                                <div className="p-4 border border-dashed border-[#C6A15B]/20 rounded h-32 w-24 flex flex-col items-center justify-center gap-1">
                                    <span className="text-4xl opacity-50">🕯️</span>
                                    <span className="text-[10px] uppercase tracking-tighter text-[#9C9C9C]">Empty Candelabra</span>
                                </div>

                                {/* Group 2: Portrait (reality) */}
                                <div className="p-4 border border-[#C6A15B]/20 rounded h-32 w-24 flex flex-col items-center justify-center gap-1">
                                    <span className="text-4xl text-[#C6A15B]/60">🖼️</span>
                                    <span className="text-[10px] text-[#9C9C9C]">Portrait of Ashford</span>
                                </div>

                                {/* Group 3: Wall (0 cracks in reality) */}
                                <div className="p-4 border border-[#C6A15B]/20 rounded h-32 w-32 flex flex-col items-center justify-center gap-1">
                                    <span className="text-3xl text-[#6B6B6B]">⬜</span>
                                    <span className="text-[10px] text-[#9C9C9C] text-center">Pristine Wall</span>
                                </div>

                                {/* Group 4: Clock (reality) */}
                                <div className="p-4 border border-[#C6A15B]/20 rounded h-32 w-24 flex flex-col items-center justify-center gap-1">
                                    <span className="text-4xl">🕰️</span>
                                    <span className="text-[10px] text-[#9C9C9C] text-center">Mantel Clock</span>
                                </div>
                            </div>
                            <div className="absolute inset-4 border border-[#C6A15B]/5 pointer-events-none" />
                        </div>
                        <p className="mt-3 text-[#EDEDED] font-semibold tracking-[0.25em] uppercase text-sm">Physical Reality</p>
                    </div>

                    {/* The Mirror Divide */}
                    <div className="w-1 h-[60%] bg-gradient-to-b from-transparent via-[#C6A15B]/40 to-transparent" />

                    {/* Reflection Side */}
                    <div className="flex-1 flex flex-col items-center">
                        <div className="relative w-full aspect-[16/10] bg-gradient-to-b from-[#0B0B0E] to-[#1A120E] border-4 border-[#B11226]/30 rounded-lg p-10 shadow-[0_0_50px_rgba(177,18,38,0.2)] overflow-hidden">
                            <div className="absolute inset-0 bg-[#B11226]/5 pointer-events-none z-10" />

                            <div className="relative h-full flex items-center justify-center gap-12 text-6xl opacity-80 blur-[0.4px]">
                                {/* Group 1: Candles - 2 show here */}
                                <div className="flex gap-2">
                                    <span>🕯️</span><span>🕯️</span>
                                </div>

                                {/* Group 2: Number 7 hidden in portrait */}
                                <div className="relative group">
                                    <span className="text-[#C6A15B]/40">👤</span>
                                    <div className="absolute inset-0 flex items-center justify-center text-xl text-[#B11226]/80 font-bold">7</div>
                                </div>

                                {/* Group 3: 3 cracks show here */}
                                <div className="flex flex-col gap-1 text-2xl text-[#C6A15B]/20">
                                    <span className="translate-x-2">⚡</span>
                                    <span className="-translate-x-2">⚡</span>
                                    <span className="translate-x-4">⚡</span>
                                </div>

                                {/* Group 4: Reversed Clock hint showing '5' */}
                                <div className="relative">
                                    <span className="text-4xl">🕰️</span>
                                    <div className="absolute -bottom-6 left-0 right-0 text-center text-lg text-[#B11226]">V</div>
                                </div>
                            </div>
                            <div className="absolute inset-4 border border-[#B11226]/10 pointer-events-none" />
                        </div>
                        <p className="mt-3 text-[#B11226] font-semibold tracking-[0.25em] uppercase text-sm">The Reflection</p>
                    </div>
                </div>

                {/* Input area */}
                <div className="mt-12 flex flex-col items-center gap-6">
                    <div className="flex flex-col items-center gap-2">
                        <p className="text-[#9C9C9C] text-xs tracking-[0.4em] uppercase mb-2">Enter Reflection Code</p>
                        <div className="flex gap-4">
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} className="w-12 h-1 bg-[#C6A15B]/20 rounded-full" />
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4 items-center flex-wrap justify-center">
                        <input
                            type="text"
                            maxLength={4}
                            value={inputCode}
                            onChange={(e) => setInputCode(e.target.value)}
                            disabled={solved}
                            placeholder="0000"
                            className="w-48 h-16 bg-[#1A120E] border-2 border-[#C6A15B]/30 rounded text-center text-3xl tracking-[0.3em] text-[#C6A15B] focus:border-[#C6A15B] outline-none transition-all placeholder:opacity-20"
                        />
                        <button
                            onClick={handleCheckCode}
                            disabled={solved}
                            className="px-10 py-4 bg-[#6A0F1B] hover:bg-[#B11226] text-[#EDEDED] tracking-[0.3em] font-bold text-xs uppercase border border-[#C6A15B]/30 transition-all hover:shadow-[0_0_20px_rgba(177,18,38,0.4)] disabled:opacity-50"
                        >
                            WITNESS
                        </button>
                        <button
                            type="button"
                            onClick={handleRevealHint}
                            disabled={solved || gameState.hintsRemaining <= 0}
                            className="px-6 py-4 bg-[#1A120E] hover:bg-[#2A2018] text-[#C6A15B] tracking-[0.2em] font-bold text-xs uppercase border border-[#C6A15B]/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            💡 Hints ({gameState.hintsRemaining})
                        </button>
                    </div>
                    {hintMessage && (
                        <div className="mt-4 w-full max-w-xl mx-auto px-4 py-3 bg-[#1A120E]/90 border border-[#C6A15B]/30 rounded text-center">
                            <p className="text-[#EDEDED] font-serif text-sm">💡 {hintMessage}</p>
                        </div>
                    )}
                    <p className="text-[#9C9C9C]/50 text-[10px] tracking-widest mt-4">LEAD-REF: CONSPIRACY LEDGER</p>
                </div>
            </div>

            <HelpBar
                disabled={solved}
                onSkip={() => changeRoom('piano')}
                nextRoomLabel="Piano Room"
                answerContent={
                    <div className="space-y-4">
                        <h4 className="text-[#C6A15B] font-bold">THE MIRROR LOGIC:</h4>
                        <ul className="text-sm space-y-2 text-[#9C9C9C]">
                            <li className="flex justify-between"><span>Missing Candles:</span> <span className="text-[#EDEDED]">2</span></li>
                            <li className="flex justify-between"><span>Hidden Number:</span> <span className="text-[#EDEDED]">7</span></li>
                            <li className="flex justify-between"><span>Wall Cracks:</span> <span className="text-[#EDEDED]">3</span></li>
                            <li className="flex justify-between"><span>Clock Hint:</span> <span className="text-[#EDEDED]">5</span></li>
                        </ul>
                        <div className="pt-4 border-t border-[#C6A15B]/20 text-center">
                            <p className="text-xs mb-1 uppercase tracking-widest">Final Mirror Code:</p>
                            <p className="text-2xl text-[#C6A15B] font-bold">2735</p>
                        </div>
                    </div>
                }
            />

            {/* Solved Overlay */}
            {showCodeModal && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0B0B0E]/95 backdrop-blur-sm z-50 animate-fade-in">
                    <div className="bg-[#1A120E] border-2 border-[#C6A15B] p-12 rounded-lg text-center max-w-lg shadow-[0_0_100px_rgba(177,18,38,0.2)]">
                        <h2 className="text-3xl text-[#EDEDED] mb-6 tracking-widest uppercase font-bold">Reality Revealed</h2>
                        <div className="w-16 h-1 bg-[#C6A15B] mx-auto mb-6" />
                        <p className="text-[#9C9C9C] mb-8 leading-relaxed italic">
                            "The code 2735... it isn't a date. It's a ledger reference.\n2 missing records, 7 forged signatures, 3 fake transfers, 5 shell companies.\nThe estate finances were being bled dry."
                        </p>
                        <p className="text-[#C6A15B] text-sm mb-10 font-bold uppercase tracking-widest">Motive Established: Financial Corruption</p>
                        <button
                            onClick={() => changeRoom('piano')}
                            className="px-12 py-4 bg-[#B11226] hover:bg-[#8B0E1D] text-[#EDEDED] tracking-widest font-bold border border-[#C6A15B]/40 transition-all uppercase text-sm"
                        >
                            Proceed to Music Room
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}
