import { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, X } from 'lucide-react';
import { useMultiplayer } from '../../contexts/MultiplayerContext';

interface ChatPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function ChatPanel({ isOpen, onToggle }: ChatPanelProps) {
  const { messages, sendMessage, players } = useMultiplayer();
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim()) {
      sendMessage(inputMessage);
      setInputMessage('');
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-4 right-4 p-3 bg-[#B11226] hover:bg-[#8B0E1D] transition-all rounded-full shadow-lg z-40"
      >
        <MessageCircle className="w-6 h-6" />
        {messages.length > 0 && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full" />
        )}
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 h-96 bg-[#151518] border border-[#B11226]/50 rounded-lg shadow-xl z-40 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-[#B11226]/30">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-[#B11226]" />
          <h3 className="font-semibold">Team Chat</h3>
          <span className="text-xs text-[#A3A3A3]">({players.length} players)</span>
        </div>
        <button
          onClick={onToggle}
          className="p-1 hover:bg-[#B11226]/20 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.length === 0 ? (
          <p className="text-center text-[#A3A3A3] text-sm py-4">
            No messages yet. Start a conversation!
          </p>
        ) : (
          messages.map((message) => {
            const isSystem = message.playerId === 'system';
            const player = players.find(p => p.id === message.playerId);
            
            return (
              <div key={message.id} className="space-y-1">
                {isSystem ? (
                  <div className="text-center">
                    <span className="text-xs text-[#A3A3A3] italic">
                      {message.message}
                    </span>
                    <span className="text-xs text-[#A3A3A3] block">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#B11226]">
                        {player?.name || 'Unknown'}
                      </span>
                      <span className="text-xs text-[#A3A3A3]">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-[#EDEDED] break-words">
                      {message.message}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-[#B11226]/30">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a message..."
            maxLength={200}
            className="flex-1 px-3 py-2 bg-[#0C0C0F] border border-[#A3A3A3]/20 rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#B11226] text-[#EDEDED]"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="p-2 bg-[#B11226] hover:bg-[#8B0E1D] disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
