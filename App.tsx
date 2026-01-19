
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Player, GameState, MatchResult } from './types';
import { checkWin, getInitialState } from './logic';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(getInitialState());
  const [history, setHistory] = useState<MatchResult[]>([]);
  const [notes, setNotes] = useState<string>("");

  useEffect(() => {
    const savedHistory = localStorage.getItem('ult_ttt_history_v4');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Data error");
      }
    }
    const savedNotes = localStorage.getItem('ult_ttt_notes_v4');
    if (savedNotes) setNotes(savedNotes);
  }, []);

  useEffect(() => {
    localStorage.setItem('ult_ttt_notes_v4', notes);
  }, [notes]);

  const handleMove = useCallback((boardIdx: number, cellIdx: number) => {
    setGameState(prev => {
      const { boards, currentPlayer, nextBoardIndex, winner } = prev;

      if (winner) return prev; 
      if (nextBoardIndex !== null && boardIdx !== nextBoardIndex) return prev; 
      if (boards[boardIdx].winner !== null) return prev; 
      if (boards[boardIdx].cells[cellIdx] !== null) return prev; 

      const newBoards = boards.map((b, i) => {
        if (i !== boardIdx) return b;
        const newCells = [...b.cells];
        newCells[cellIdx] = currentPlayer;
        return {
          ...b,
          cells: newCells,
          winner: checkWin(newCells)
        };
      });

      const globalWinner = checkWin(newBoards.map(b => b.winner));

      let nextTargetIdx: number | null = cellIdx;
      if (newBoards[nextTargetIdx].winner !== null) {
        nextTargetIdx = null;
      }

      const nextPlayer: Player = currentPlayer === 'X' ? 'O' : 'X';

      if (globalWinner) {
        const result: MatchResult = {
          id: crypto.randomUUID(),
          winner: globalWinner,
          timestamp: Date.now()
        };
        const updatedHistory = [result, ...history].slice(0, 15);
        setHistory(updatedHistory);
        localStorage.setItem('ult_ttt_history_v4', JSON.stringify(updatedHistory));
      }

      return {
        boards: newBoards,
        currentPlayer: nextPlayer,
        nextBoardIndex: nextTargetIdx,
        winner: globalWinner
      };
    });
  }, [history]);

  const resetGame = () => {
    setGameState(getInitialState());
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('ult_ttt_history_v4');
  };

  const isFreeMove = gameState.nextBoardIndex === null && !gameState.winner;

  return (
    <div className="min-h-screen bg-[#020208] text-white p-4 lg:p-8 font-['Plus_Jakarta_Sans'] overflow-x-hidden">
      
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-40">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-600/10 blur-[200px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2"></div>
      </div>

      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
        
        <div className="flex flex-col items-center">
          <header className="w-full mb-10 text-center lg:text-left flex flex-col lg:flex-row justify-between items-end gap-6">
            <div>
              <h1 className="text-6xl font-black tracking-tighter italic uppercase text-white leading-none">
                NEON <span className="text-purple-500">GRID</span>
              </h1>
              <p className="text-[10px] font-bold tracking-[0.5em] text-slate-500 mt-2">CONTRAST MODE: LIGHTY ACTIVE</p>
            </div>
            
            <div className="flex gap-4 w-full lg:w-auto">
              <div className="flex-1 lg:w-48 glass-card rounded-2xl p-4 border-l-4 border-l-purple-500 flex flex-col">
                <span className="text-[9px] font-black uppercase text-purple-400 tracking-widest mb-1">PHASE</span>
                <span className={`text-xl font-black ${gameState.currentPlayer === 'X' ? 'glow-x' : 'glow-o'}`}>
                  PLAYER {gameState.currentPlayer}
                </span>
              </div>
              <button 
                onClick={resetGame}
                className="px-8 bg-white text-black font-black uppercase italic tracking-widest rounded-2xl hover:bg-purple-500 hover:text-white transition-all transform active:scale-95 shadow-lg"
              >
                REBOOT
              </button>
            </div>
          </header>

          <div className={`w-full mb-6 py-3 px-6 rounded-2xl border flex items-center gap-4 transition-all duration-700 ${
            isFreeMove 
              ? 'bg-purple-500/10 border-purple-500/40 opacity-100 shadow-[0_0_20px_rgba(168,85,247,0.2)]' 
              : 'bg-transparent border-transparent opacity-0 translate-y-2'
          }`}>
            <div className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse shadow-[0_0_10px_#a855f7]"></div>
            <span className="text-[11px] font-black text-purple-400 tracking-[0.3em] uppercase">UNIVERSAL ACCESS: ANY SECTOR AVAILABLE</span>
          </div>

          {/* MAIN GRID */}
          <div className="relative aspect-square w-full max-w-[800px] grid grid-cols-3 grid-rows-3 p-3 bg-black rounded-[2rem] border-[3px] neon-border-purple">
            {gameState.boards.map((board, bIdx) => {
              const isTarget = gameState.nextBoardIndex === bIdx || gameState.nextBoardIndex === null;
              const isActive = !gameState.winner && isTarget && board.winner === null;
              
              return (
                <div 
                  key={bIdx}
                  className={`relative m-2 rounded-3xl overflow-hidden transition-all duration-500 flex items-center justify-center border-2 ${
                    isActive 
                      ? 'neon-border-active bg-purple-900/10 scale-[1.02] z-10 active-board-glow active-board' 
                      : 'border-white/5 bg-transparent opacity-30'
                  } ${board.winner ? 'opacity-100 border-purple-500/30' : ''}`}
                >
                  {/* SECTOR CAPTURED OVERLAY */}
                  {board.winner && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none backdrop-blur-[2px]">
                      <span className={`text-9xl font-black select-none transition-all duration-500 ${
                        board.winner === 'X' ? 'glow-x scale-110' : 
                        board.winner === 'O' ? 'glow-o scale-110' : 'text-slate-500 opacity-60'
                      }`}>
                        {board.winner === 'DRAW' ? '—' : board.winner}
                      </span>
                    </div>
                  )}

                  {/* INNER 3X3 GRID WITH NEON LINES */}
                  <div className="relative grid grid-cols-3 grid-rows-3 w-full h-full p-4 gap-0 neon-grid-inner">
                    {/* Glowing Grid Lines */}
                    <div className="neon-grid-line-h top-[33.33%]" />
                    <div className="neon-grid-line-h top-[66.66%]" />
                    <div className="neon-grid-line-v left-[33.33%]" />
                    <div className="neon-grid-line-v left-[66.66%]" />

                    {board.cells.map((cell, cIdx) => (
                      <button
                        key={cIdx}
                        disabled={!isActive || cell !== null}
                        onClick={() => handleMove(bIdx, cIdx)}
                        className={`relative z-10 flex items-center justify-center text-2xl sm:text-5xl font-black transition-all duration-300 ${
                          !cell && isActive 
                            ? 'hover:bg-purple-500/10 hover:scale-105 active:scale-90' 
                            : 'bg-transparent'
                        } ${
                          cell === 'X' ? 'glow-x' : 
                          cell === 'O' ? 'glow-o' : 'text-transparent'
                        }`}
                      >
                        {cell || " "}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="flex flex-col gap-8 pt-10 lg:pt-32">
          <div className="glass-card rounded-[2rem] border border-white/10 p-8 flex flex-col h-[480px] shadow-2xl relative overflow-hidden bg-black/40">
            <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-5">
              <h3 className="text-[12px] font-black tracking-[0.4em] text-purple-400 uppercase">MISSION LOG</h3>
              <button onClick={clearHistory} className="text-[10px] font-bold text-slate-500 hover:text-purple-400 uppercase tracking-widest">WIPE</button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <table className="w-full text-left text-[11px]">
                <tbody className="divide-y divide-white/5">
                  {history.length === 0 ? (
                    <tr><td className="py-24 text-center text-slate-700 italic font-medium">No history...</td></tr>
                  ) : (
                    history.map((h) => (
                      <tr key={h.id} className="hover:bg-purple-500/5 transition-colors">
                        <td className="py-5">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black ${
                            h.winner === 'X' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 
                            h.winner === 'O' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 
                            'bg-slate-800 text-slate-400 border border-white/10'
                          }`}>{h.winner === 'DRAW' ? '—' : h.winner}</div>
                        </td>
                        <td className="py-5 font-bold text-slate-300">Player {h.winner} Won</td>
                        <td className="py-5 text-right text-slate-500 font-mono text-[10px]">
                          {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card rounded-[2rem] border border-white/10 p-8 flex flex-col flex-1 min-h-[350px] shadow-2xl bg-black/60">
            <h3 className="text-[12px] font-black tracking-[0.4em] text-purple-400 uppercase mb-6">TACTICAL INTEL</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="INPUT STRATEGIC NOTES..."
              className="w-full h-full bg-transparent border-none focus:ring-0 text-[14px] text-purple-100 placeholder:text-slate-800 resize-none font-mono leading-relaxed"
            />
          </div>
        </aside>
      </div>

      {gameState.winner && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-3xl animate-in fade-in duration-700 p-6">
          <div className="flex flex-col items-center p-14 lg:p-24 glass-card rounded-[4rem] border-2 border-purple-500/20 shadow-[0_0_150px_rgba(168,85,247,0.3)] animate-in zoom-in-95 duration-500 max-w-2xl w-full text-center">
            <h2 className="text-7xl lg:text-9xl font-black italic tracking-tighter text-white mb-6 uppercase">
              {gameState.winner === 'DRAW' ? 'DRAW' : `WINNER ${gameState.winner}`}
            </h2>
            <div className={`text-[12rem] font-black leading-none mb-12 ${
              gameState.winner === 'X' ? 'glow-x' : 
              gameState.winner === 'O' ? 'glow-o' : 'text-slate-800'
            }`}>
              {gameState.winner === 'DRAW' ? '=' : gameState.winner}
            </div>
            <button 
              onClick={resetGame}
              className="w-full py-8 bg-white text-black font-black text-3xl tracking-[0.2em] rounded-[2rem] hover:bg-purple-600 hover:text-white transition-all shadow-xl uppercase italic"
            >
              NEW MISSION
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
