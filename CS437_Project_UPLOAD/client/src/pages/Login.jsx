import { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

export default function Login() {
    const { apiUrl, setUser, mode } = useSystem();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('operator'); // 'operator' | 'admin'

    const [formData, setFormData] = useState({ username: '', password: '' });
    const [status, setStatus] = useState({ loading: false, error: null, success: null });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, error: null, success: null });

        const endpoint = activeTab === 'operator' ? '/user/login' : '/admin/login';

        try {
            const res = await axios.post(`${apiUrl}${endpoint}`, formData);
            if (res.data.success) {
                setStatus({ loading: false, error: null, success: res.data.message });
                // Short delay to show success message
                setTimeout(() => {
                    setUser({
                        username: formData.username,
                        role: res.data.role,
                        token: res.data.token
                    });
                    navigate('/');
                }, 1000);
            }
        } catch (err) {
            const msg = err.response?.data?.error || err.message;
            setStatus({ loading: false, error: msg, success: null });
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-[70vh]">
            <div className="w-full max-w-md bg-industrial-panel border border-slate-700 p-8 shadow-2xl relative">
                {/* Decor */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>

                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-mono font-bold text-white mb-2">ACCESS CONTROL</h2>
                    <p className="text-xs text-slate-400 uppercase tracking-widest">Restricted Area // Authorized Personnel Only</p>
                </div>

                <div className="flex mb-6 border-b border-slate-700">
                    <button
                        onClick={() => setActiveTab('operator')}
                        className={clsx("flex-1 pb-2 text-sm font-bold uppercase transition-colors", activeTab === 'operator' ? "text-neon-cyan border-b-2 border-neon-cyan" : "text-slate-500 hover:text-slate-300")}
                    >Operator</button>
                    <button
                        onClick={() => setActiveTab('admin')}
                        className={clsx("flex-1 pb-2 text-sm font-bold uppercase transition-colors", activeTab === 'admin' ? "text-neon-red border-b-2 border-neon-red" : "text-slate-500 hover:text-slate-300")}
                    >Administrator</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs uppercase text-slate-500 mb-1">Username / ID</label>
                        <input
                            type="text"
                            className="w-full bg-slate-900 border border-slate-700 p-3 text-white focus:outline-none focus:border-neon-cyan transition-colors font-mono"
                            value={formData.username}
                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs uppercase text-slate-500 mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full bg-slate-900 border border-slate-700 p-3 text-white focus:outline-none focus:border-neon-cyan transition-colors font-mono"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>

                    {status.error && (
                        <div className="p-3 bg-red-900/20 border border-red-500/50 text-red-200 text-xs font-mono">
                            ERROR: {status.error}
                        </div>
                    )}
                    {status.success && (
                        <div className="p-3 bg-green-900/20 border border-green-500/50 text-green-200 text-xs font-mono">
                            SUCCESS: {status.success}
                        </div>
                    )}

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={status.loading}
                            className={clsx(
                                "w-full p-4 font-bold uppercase tracking-wider text-black transition-all transform active:scale-95 disabled:opacity-50",
                                activeTab === 'operator'
                                    ? "bg-neon-cyan hover:bg-cyan-400 box-shadow-cyan"
                                    : "bg-neon-red hover:bg-red-500 box-shadow-red"
                            )}
                        >
                            {status.loading ? "Authenticating..." : "Initiate Handshake"}
                        </button>
                    </div>
                </form>

                <div className="mt-8 text-center">
                    <div className="text-[10px] text-slate-600">
                        {mode === 'vulnerable' ? (
                            <span>SYSTEM STATUS: <span className="text-red-500">VULNERABLE</span> (SQLi in User, No Rate Limit in Admin)</span>
                        ) : (
                            <span>SYSTEM STATUS: <span className="text-green-500">PATCHED</span> (Secure Auth)</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
