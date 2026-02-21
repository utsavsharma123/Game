import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { Timer } from '../components/Timer';
import { Inventory } from '../components/Inventory';
import { ClueCard } from '../components/ClueCard';
import { Modal } from '../components/Modal';
import { ChatPanel } from '../components/Multiplayer/ChatPanel';
import { PlayerList } from '../components/Multiplayer/PlayerList';
import { Leaderboard } from '../components/Multiplayer/Leaderboard';
import { useMultiplayer } from '../contexts/MultiplayerContext';
import { useGame } from '../contexts/GameContext';

function MirrorRoom() {
  const navigate = useNavigate();
  const { isMultiplayer } = useMultiplayer();
  const { solvePuzzle } = useGame();
  const [viewMode, setViewMode] = useState<'normal' | 'comparison'>('normal');
  const [code, setCode] = useState(['', '', '', '']);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [solved, setSolved] = useState(false);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const correctCode = ['2', '7', '3', '5'];

  const handleCodeInput = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);

      if (value && index < 3) {
        const nextInput = document.getElementById(`code-${index + 1}`);
        nextInput?.focus();
      }
    }
  };

  const checkCode = () => {
    if (code.every((digit, idx) => digit === correctCode[idx])) {
      setSolved(true);
      setShowCodeModal(false);
      solvePuzzle('mirror-room-code');
    } else {
      setWrongAttempt(true);
      setTimeout(() => {
        setWrongAttempt(false);
        setCode(['', '', '', '']);
      }, 1000);
    }
  };

  const toggleMirror = () => {
    setViewMode(prev => prev === 'normal' ? 'comparison' : 'normal');
  };

  return (
    <div className="min-h-screen bg-[#0C0C0F] text-[#EDEDED] flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 bg-[#151518] border-b-2 border-[#B11226]/30">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-[#B11226]/20 rounded transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <ClueCard text="Truth hides where reality bends." />
        </div>

        <Timer />
      </div>

      <div className="flex-1 relative overflow-hidden">
        {viewMode === 'normal' ? (
          <div className="relative h-full bg-gradient-to-b from-[#151518] via-[#0C0C0F] to-[#0C0C0F]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-full max-w-6xl aspect-[16/10] mx-auto px-8">
                <div className="absolute top-1/4 right-1/4 w-12 h-32 bg-[#C6A15B] rounded-full blur-2xl opacity-30" />

                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[400px] h-[600px] border-8 border-black rounded-lg bg-gradient-to-br from-[#1A1A1F] to-[#0C0C0F] shadow-2xl">
                  <div className="absolute inset-4 border-4 border-[#C6A15B]/20 rounded" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      onClick={toggleMirror}
                      className="px-8 py-4 bg-[#B11226]/20 border-2 border-[#B11226] hover:bg-[#B11226]/40 transition-all rounded font-semibold text-lg flex items-center gap-3"
                    >
                      <Eye className="w-6 h-6" />
                      View Reflection
                    </button>
                  </div>
                </div>

                <div className="absolute bottom-16 left-16 w-32 h-32 bg-[#141419] rounded-lg border-2 border-[#C6A15B]/30 flex items-center justify-center">
                  <span className="text-sm text-[#A3A3A3]">Chair</span>
                </div>

                <div className="absolute top-16 left-32 w-24 h-24 bg-[#C6A15B]/10 rounded-full blur-xl" />
              </div>
            </div>

            {solved && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-[#B11226] text-white px-12 py-8 rounded-lg text-3xl font-bold shadow-[0_0_50px_rgba(177,18,38,0.8)] animate-pulse">
                  COORDINATE FRAGMENT: 17.4
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full grid grid-cols-2">
            <div className="relative bg-gradient-to-b from-[#151518] to-[#0C0C0F] border-r-2 border-[#B11226]">
              <div className="absolute top-4 left-4 px-4 py-2 bg-[#C6A15B]/20 border border-[#C6A15B] rounded text-sm font-semibold">
                REAL VIEW
              </div>

              <div className="h-full flex flex-col items-center justify-center p-8 space-y-8">
                <div className="flex gap-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-4 h-16 bg-[#C6A15B] rounded-full blur-sm" />
                  ))}
                </div>

                <div className="w-32 h-32 bg-[#141419] rounded-full border-4 border-[#EDEDED]/20 flex items-center justify-center">
                  <span className="text-4xl font-bold">9:15</span>
                </div>

                <div className="w-48 h-48 bg-[#1A1A1F] border-2 border-[#A3A3A3]/30 flex items-center justify-center">
                  <span className="text-sm text-[#A3A3A3]">Wall Clean</span>
                </div>
              </div>
            </div>

            <div className="relative bg-gradient-to-b from-[#1A1A2F] to-[#0C0C1F]">
              <div className="absolute top-4 left-4 px-4 py-2 bg-[#B11226]/20 border border-[#B11226] rounded text-sm font-semibold">
                REFLECTION
              </div>

              <div className="h-full flex flex-col items-center justify-center p-8 space-y-8">
                <div className="flex gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-4 h-16 bg-[#C6A15B] rounded-full blur-sm" />
                  ))}
                </div>

                <div className="w-32 h-32 bg-[#141419] rounded-full border-4 border-[#B11226] flex items-center justify-center animate-pulse">
                  <span className="text-4xl font-bold text-[#B11226]">9:51</span>
                </div>

                <div className="w-48 h-48 bg-[#1A1A1F] border-2 border-[#B11226]/50 flex items-center justify-center relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[#B11226] font-bold text-lg transform -rotate-12">
                      COUNT WHAT ISN'T THERE
                    </span>
                  </div>
                  <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#B11226] flex items-center justify-center font-bold">
                    3
                  </div>
                </div>

                <div className="text-center text-[#B11226] font-semibold text-sm">
                  Hidden number under chair: 7
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="absolute bottom-24 right-6 flex flex-col gap-3">
          {viewMode === 'comparison' && (
            <>
              <button
                onClick={toggleMirror}
                className="px-6 py-3 bg-[#141419] border-2 border-[#B11226]/50 hover:bg-[#B11226]/20 transition-all"
              >
                Exit Comparison
              </button>
              <button
                onClick={() => setShowCodeModal(true)}
                className="px-6 py-3 bg-[#B11226] hover:bg-[#8B0E1D] transition-all font-semibold"
              >
                Enter Code
              </button>
            </>
          )}
        </div>
      </div>

      <Inventory />

      <Modal
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        title="Enter Code"
      >
        {showCodeModal && (
          <div className={`space-y-6 ${wrongAttempt ? 'animate-shake' : ''}`}>
            <div className="flex justify-center gap-4">
              {code.map((digit, idx) => (
                <input
                  key={idx}
                  id={`code-${idx}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeInput(idx, e.target.value)}
                  className="w-16 h-20 text-center text-3xl font-bold bg-[#0B0B0E] border-2 border-[#B11226] rounded focus:outline-none focus:ring-2 focus:ring-[#B11226] text-[#EDEDED]"
                />
              ))}
            </div>

            {wrongAttempt && (
              <p className="text-center text-[#B11226] font-semibold">
                The reflection rejects you.
              </p>
            )}

            <div className="flex justify-center">
              <button
                onClick={checkCode}
                disabled={code.some(d => d === '')}
                className="px-8 py-3 bg-[#B11226] hover:bg-[#8B0E1D] disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold rounded"
              >
                Submit Code
              </button>
            </div>

            <div className="text-center text-sm text-[#A3A3A3] space-y-1">
              <p>Hints:</p>
              <p>Candle difference: 2</p>
              <p>Hidden number: 7</p>
              <p>Wall symbol: 3</p>
              <p>Clock reversed: 5</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Multiplayer Components */}
      {isMultiplayer && (
        <>
          <PlayerList />
          <Leaderboard />
          <ChatPanel isOpen={showChat} onToggle={() => setShowChat(!showChat)} />
        </>
      )}
    </div>
  );
}

export default MirrorRoom;
