import { useGame } from '../contexts/GameContext';

export function MenuScreen() {
    const { startGame } = useGame();

    return (
        <div className="min-h-screen bg-[#0B0B0E] text-[#EDEDED] flex flex-col items-center justify-center relative overflow-hidden">
            {/* Atmospheric background glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#B11226]/10 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#6A0F1B]/10 blur-[120px] rounded-full animate-pulse delay-700" />
            <div className="absolute inset-0 bg-[url('/images/pic.jpeg')] bg-cover bg-center opacity-10" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0E]/60 via-transparent to-[#0B0B0E]" />

            {/* Content */}
            <div className="relative z-10 text-center px-8 max-w-3xl">
                {/* Logo */}
                <div className="mb-4 text-[#B11226]/60 font-serif tracking-[0.4em] text-sm uppercase">
                    A Murder Mystery
                </div>
                <h1
                    className="text-8xl font-bold mb-4 tracking-tight font-serif"
                    style={{ textShadow: '0 0 60px rgba(177,18,38,0.4)' }}
                >
                    CIPHER
                </h1>
                <div className="w-32 h-px bg-gradient-to-r from-transparent via-[#C6A15B] to-transparent mx-auto mb-8" />

                <p className="text-[#9C9C9C] font-serif italic text-lg mb-12 leading-relaxed">
                    Eliza Ashford is dead. The official report says suicide.<br />
                    The truth is buried in her mansion.<br />
                    You have 15 minutes.
                </p>

                {/* Puzzle preview */}
                <div className="grid grid-cols-5 gap-3 mb-14">
                    {[
                        { icon: '🪞', label: 'Mirror' },
                        { icon: '🎹', label: 'Piano' },
                        { icon: '🪑', label: 'Furniture' },
                        { icon: '🕰️', label: 'Clock' },
                        { icon: '🔎', label: 'Wall' },
                    ].map((room) => (
                        <div
                            key={room.label}
                            className="bg-[#141419]/60 border border-[#C6A15B]/10 p-3 rounded-lg backdrop-blur-sm"
                        >
                            <div className="text-xl mb-1">{room.icon}</div>
                            <div className="text-[#EDEDED] font-serif text-[10px] uppercase tracking-tighter">{room.label}</div>
                        </div>
                    ))}
                </div>

                {/* Meta info */}
                <div className="flex gap-8 justify-center text-sm text-[#9C9C9C] font-serif mb-10">
                    <span>⏱ Time Limit: 15:00</span>
                    <span className="text-[#C6A15B]/40">|</span>
                    <span>💡 Hints: 3</span>
                    <span className="text-[#C6A15B]/40">|</span>
                    <span>🔍 Rooms: 5</span>
                </div>

                <button
                    onClick={startGame}
                    className="px-14 py-4 bg-[#B11226] hover:bg-[#8B0E1D] text-[#EDEDED] font-serif text-lg tracking-widest
                     transition-all duration-300 hover:shadow-[0_0_40px_rgba(177,18,38,0.5)]
                     border border-[#C6A15B]/10"
                >
                    BEGIN INVESTIGATION
                </button>

                <p className="mt-6 text-[#9C9C9C]/50 font-serif text-xs tracking-widest">
                    THE ASHFORD CONSPIRACY
                </p>
            </div>
        </div>
    );
}
