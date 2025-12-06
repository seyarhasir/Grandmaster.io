import React from 'react';
import { FirestoreGame, User } from '../types';
import { Activity, Clock, Swords, Zap, MonitorSmartphone, Trophy, Timer, User as UserIcon, Crown, Settings } from 'lucide-react';

interface LobbyViewProps {
    user: User;
    lobbyGames: FirestoreGame[];
    onCreateGame: () => void;
    onQuickJoin: () => void;
    onStartLocal: () => void;
    onJoinGame: (gameId: string) => void;
    userProfile: { username: string } | null;
    onEditProfile: () => void;
}

const getTimeAgo = (timestamp: number) => {
    if (!timestamp) return 'Just now';
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return '1d+ ago';
};

export const LobbyView: React.FC<LobbyViewProps> = ({
    user,
    lobbyGames,
    onCreateGame,
    onQuickJoin,
    onStartLocal,
    onJoinGame,
    userProfile,
    onEditProfile,
}) => {
    return (
        <div className="min-h-screen bg-[#0f172a] text-white font-sans selection:bg-blue-500/30">
            {/* Background Decoration */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-[500px] bg-blue-900/20" />
            </div>

            <header className="relative z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Crown className="w-6 h-6 text-blue-500" />
                        <h1 className="text-xl font-bold font-cinzel tracking-wider">GRANDMASTER.IO</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="hidden md:inline text-sm font-medium text-slate-300">
                            {user.isOffline ? 'Guest Mode' : (userProfile?.username || 'Player')}
                        </span>
                        {!user.isOffline && (
                            <button
                                onClick={onEditProfile}
                                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center border border-slate-700 transition-colors"
                                title="Edit Profile"
                            >
                                <Settings className="w-4 h-4 text-slate-400" />
                            </button>
                        )}
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                            <UserIcon className="w-4 h-4 text-slate-400" />
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
                {/* Hero */}
                <div className="text-center py-8 md:py-12">
                    <h2 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight">
                        Play <span className="text-blue-500">Chess</span> Online
                    </h2>
                    <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto mb-6">
                        Challenge players worldwide or practice offline. Real-time multiplayer chess with full rule validation.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        {!user.isOffline && (
                            <>
                                <button 
                                    onClick={onCreateGame}
                                    aria-label="Create a new online game"
                                    className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 flex items-center justify-center gap-2.5 group text-base"
                                >
                                    <Swords className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    Create Game
                                </button>
                                <button 
                                    onClick={onQuickJoin}
                                    disabled={lobbyGames.length === 0}
                                    className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg font-semibold transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 flex items-center justify-center gap-2.5 group text-base disabled:cursor-not-allowed"
                                >
                                    <Zap className="w-5 h-5 fill-current group-hover:scale-110 transition-transform" />
                                    {lobbyGames.length > 0 ? 'Quick Join' : 'No Games'}
                                </button>
                            </>
                        )}
                        <button 
                            onClick={onStartLocal}
                            className="w-full sm:w-auto px-8 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold transition-all border border-slate-700 hover:border-slate-600 flex items-center justify-center gap-2.5 text-base"
                        >
                            <MonitorSmartphone className="w-5 h-5" />
                            {user.isOffline ? 'Play Offline' : 'Pass & Play'}
                        </button>
                    </div>
                </div>

                {/* Games List */}
                {!user.isOffline && (
                    <div className="mt-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-3 text-white">
                                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                                    <Activity className="w-5 h-5 text-emerald-400" />
                                </div>
                                Open Games
                            </h3>
                            <span className="text-sm bg-blue-600/20 text-blue-400 px-3 py-1.5 rounded-lg border border-blue-500/30 font-semibold">{lobbyGames.length} Available</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {lobbyGames.length === 0 ? (
                                <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30 backdrop-blur-sm">
                                    <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-700">
                                        <Clock className="w-8 h-8 text-slate-500" />
                                    </div>
                                    <h4 className="text-xl font-bold text-slate-300 mb-3">No Active Games</h4>
                                    <p className="text-slate-500 text-base">The lobby is quiet. Be the first to start a match!</p>
                                </div>
                            ) : (
                                lobbyGames.map(game => (
                                    <div key={game.id} className="bg-slate-900/90 border-2 border-slate-800 p-6 rounded-2xl hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all flex flex-col justify-between group backdrop-blur-sm">
                                        <div>
                                            <div className="flex justify-between items-start mb-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center border-2 border-slate-700 shadow-lg relative overflow-hidden">
                                                        <div className="absolute inset-0 bg-blue-500/10"></div>
                                                        <UserIcon className="w-7 h-7 text-blue-400 relative z-10" />
                                                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-slate-900 rounded-full shadow-lg"></div>
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-lg text-white mb-1">
                                                            {game.playerWhiteName || (game.playerWhiteId ? `Player ${game.playerWhiteId.substring(0, 6)}...` : 'Unknown Player')}
                                                        </p>
                                                        <div className="flex items-center gap-3 text-xs text-slate-400">
                                                            <span className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg text-yellow-400 border border-yellow-500/20">
                                                                <Trophy className="w-3.5 h-3.5"/> 1200
                                                            </span>
                                                            <span className="flex items-center gap-1.5">
                                                                <Timer className="w-3.5 h-3.5"/> {getTimeAgo(game.createdAt)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="mb-5">
                                                <div className="flex items-center gap-2.5 text-sm text-slate-300 bg-slate-950/70 p-3 rounded-lg border border-slate-800/50">
                                                    <span className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.6)] animate-pulse"></span>
                                                    <span className="font-semibold">Playing as White</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <button 
                                            onClick={() => game.id && onJoinGame(game.id)}
                                            className="w-full py-3.5 bg-slate-800 hover:bg-emerald-600 hover:text-white text-emerald-400 rounded-xl text-base font-bold transition-all flex items-center justify-center gap-2.5 border-2 border-slate-700 hover:border-emerald-500 shadow-lg hover:shadow-emerald-500/20 group-hover:scale-[1.02]"
                                        >
                                            Accept Challenge
                                            <Swords className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

