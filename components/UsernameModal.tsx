import React, { useState, useEffect } from 'react';
import { X, User, Check } from 'lucide-react';
import { createOrUpdateUserProfile, getUserProfile } from '../services/profiles';
import { validateDisplayName } from '../utils/validation';
import { logger } from '../utils/logger';

interface UsernameModalProps {
    userId: string;
    onClose: () => void;
    onSave: (username: string) => void;
}

export const UsernameModal: React.FC<UsernameModalProps> = ({ userId, onClose, onSave }) => {
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        // Load existing username
        const loadUsername = async () => {
            try {
                const profile = await getUserProfile(userId);
                if (profile?.username) {
                    setUsername(profile.username);
                }
            } catch (error) {
                logger.error('Error loading username', error);
            } finally {
                setChecking(false);
            }
        };
        loadUsername();
    }, [userId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validate
        const validation = validateDisplayName(username);
        if (!validation.valid) {
            setError(validation.error || 'Invalid username');
            return;
        }

        if (username.length < 3) {
            setError('Username must be at least 3 characters');
            return;
        }

        if (username.length > 20) {
            setError('Username must be less than 20 characters');
            return;
        }

        setLoading(true);
        try {
            await createOrUpdateUserProfile(userId, username);
            onSave(username);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save username');
        } finally {
            setLoading(false);
        }
    };

    if (checking) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="bg-slate-900 rounded-xl p-6 border border-slate-700">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div 
                className="bg-slate-900 rounded-xl p-6 border border-slate-700 shadow-2xl w-full max-w-md mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-xl font-bold text-white">Choose Your Username</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value);
                                setError(null);
                            }}
                            placeholder="Enter your username"
                            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            maxLength={20}
                            autoFocus
                        />
                        <p className="mt-1 text-xs text-slate-500">
                            {username.length}/20 characters • 3-20 characters required
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || username.length < 3}
                            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Check className="w-4 h-4" />
                                    Save
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

