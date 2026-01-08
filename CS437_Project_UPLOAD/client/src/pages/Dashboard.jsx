import { useState, useEffect } from 'react';
import { useSystem } from '../context/SystemContext';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Dashboard() {
    const { apiUrl } = useSystem();
    const [metrics, setMetrics] = useState({ rpm: 0, pressure: 0, power: 0, mode: 'AUTO' });
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get(`${apiUrl}/data`);
                const now = new Date().toLocaleTimeString();

                setMetrics(res.data);

                setHistory(prev => {
                    const next = [...prev, { time: now, ...res.data }];
                    if (next.length > 20) next.shift();
                    return next;
                });
            } catch (error) {
                console.error("Failed to fetch pump data", error);
            }
        };

        const interval = setInterval(fetchData, 2000);
        fetchData();
        return () => clearInterval(interval);
    }, [apiUrl]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* KPI Cards */}
            <div className="bg-industrial-panel border-l-4 border-neon-cyan p-6 shadow-lg">
                <h3 className="text-slate-400 text-xs uppercase mb-1">Pump Speed</h3>
                <div className="text-4xl font-mono font-bold text-white flex items-end">
                    {metrics.rpm} <span className="text-sm ml-2 text-slate-500 mb-1">RPM</span>
                </div>
            </div>

            <div className="bg-industrial-panel border-l-4 border-neon-green p-6 shadow-lg">
                <h3 className="text-slate-400 text-xs uppercase mb-1">Line Pressure</h3>
                <div className="text-4xl font-mono font-bold text-white flex items-end">
                    {metrics.pressure} <span className="text-sm ml-2 text-slate-500 mb-1">BAR</span>
                </div>
            </div>

            <div className="bg-industrial-panel border-l-4 border-neon-alert p-6 shadow-lg">
                <h3 className="text-slate-400 text-xs uppercase mb-1">Power Draw</h3>
                <div className="text-4xl font-mono font-bold text-white flex items-end">
                    {metrics.power} <span className="text-sm ml-2 text-slate-500 mb-1">kW</span>
                </div>
            </div>

            {/* Charts */}
            <div className="col-span-1 lg:col-span-2 bg-industrial-panel p-6 shadow-lg border border-slate-700">
                <h3 className="text-white font-mono text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 bg-neon-cyan rounded-full"></span> REAL-TIME PRESSURE
                </h3>
                <div className="h-64 rounded bg-slate-900/50 p-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={history}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tick={{ fill: '#94a3b8' }} />
                            <YAxis domain={[0, 15]} stroke="#94a3b8" fontSize={10} tick={{ fill: '#94a3b8' }} />
                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} />
                            <Line type="monotone" dataKey="pressure" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-industrial-panel p-6 shadow-lg border border-slate-700">
                <h3 className="text-white font-mono text-lg mb-4">CONTROLS</h3>

                <div className="space-y-6">
                    <div>
                        <label className="text-xs text-slate-400 uppercase block mb-2">Operation Mode</label>
                        <div className="flex bg-slate-900 rounded p-1 border border-slate-700">
                            <button className="flex-1 py-1 text-xs font-bold bg-neon-green text-black rounded shadow">AUTO</button>
                            <button className="flex-1 py-1 text-xs font-bold text-slate-500 hover:text-white">MANUAL</button>
                            <button className="flex-1 py-1 text-xs font-bold text-slate-500 hover:text-white">MAINTENANCE</button>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-slate-400 uppercase block mb-2">Target RPM Setpoint</label>
                        <input type="range" min="0" max="3000" className="w-full accent-neon-cyan" />
                        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                            <span>0</span>
                            <span>1500</span>
                            <span>3000</span>
                        </div>
                    </div>

                    <button className="w-full py-3 bg-red-900/20 border border-red-500/50 text-red-500 font-mono text-sm hover:bg-red-900/40 transition-colors uppercase tracking-wider">
                        Emergency Stop
                    </button>
                </div>
            </div>
        </div>
    );
}
