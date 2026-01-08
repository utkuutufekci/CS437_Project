import { useState, useEffect } from 'react';
import { useSystem } from '../context/SystemContext';
import axios from 'axios';
import clsx from 'clsx';

export default function Logs() {
    const { apiUrl } = useSystem();
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                // Only vulnerable backend exposes this explicitly in my implementation log logic 
                // But patched could too. I'll assume endpoint exists.
                const res = await axios.get(`${apiUrl}/monitoring/logs`);
                setLogs(res.data);
            } catch (error) {
                // Patched might not have this monitoring endpoint enabled or different
                // or just empty
            }
        };
        const interval = setInterval(fetchLogs, 1000); // 1s refresh
        fetchLogs();
        return () => clearInterval(interval);
    }, [apiUrl]);

    const handleBlock = async (ip, reason) => {
        try {
            await axios.post(`${apiUrl}/monitoring/block`, { ip, reason });
            alert(`IP ${ip} blocked successfully.`);
        } catch (e) {
            alert("Failed to block IP");
        }
    };

    return (
        <div className="h-full flex flex-col">
            <h2 className="text-2xl font-mono text-white mb-6 flex justify-between items-center">
                <span>SECURITY MONITORING CENTER</span>
                <span className="text-xs text-slate-500 animate-pulse">LIVE FEED</span>
            </h2>

            <div className="flex-1 bg-black border border-slate-800 p-2 overflow-auto font-mono text-xs shadow-inner">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#1e293b] text-slate-300 sticky top-0">
                        <tr>
                            <th className="p-2 w-20">TIME</th>
                            <th className="p-2 w-16">METHOD</th>
                            <th className="p-2 w-32">ENDPOINT</th>
                            <th className="p-2">PAYLOAD</th>
                            <th className="p-2 w-32">CLASSIFICATION</th>
                            <th className="p-2 w-32">ACTION</th>
                            <th className="p-2 w-32">REVERSAL</th>
                        </tr>
                    </thead>
                    <tbody className="text-slate-400">
                        {logs.map(log => (
                            <tr key={log.id} className={clsx(
                                "border-b border-slate-900 transition-colors",
                                log.classification !== 'Normal' ? "bg-red-900/10 hover:bg-red-900/20" : "hover:bg-slate-900/50"
                            )}>
                                <td className="p-2 text-slate-500 text-[10px] whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                <td className="p-2 font-bold text-white text-[10px]">{log.method}</td>
                                <td className="p-2 text-cyan-500 text-[10px] truncate max-w-[100px]">{log.url}</td>
                                <td className="p-2 text-slate-400 text-[10px] font-mono break-all max-w-[150px]">
                                    {log.payload && log.payload.length > 50 ? log.payload.substring(0, 50) + "..." : log.payload}
                                </td>
                                <td className="p-2">
                                    <span className={clsx(
                                        "px-2 py-0.5 rounded text-[9px] font-bold uppercase",
                                        log.classification.includes("SQL") ? "bg-orange-900/50 text-orange-400" :
                                            log.classification.includes("XXE") ? "bg-purple-900/50 text-purple-400" :
                                                log.classification === 'Normal' ? "bg-green-900/20 text-green-500" : "bg-red-900/50 text-red-500"
                                    )}>
                                        {log.classification}
                                    </span>
                                </td>
                                <td className="p-2 text-[10px]">
                                    {log.action !== 'None' && (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-yellow-500">{log.recommended_action}</span>
                                            <button
                                                onClick={() => handleBlock(log.ip, log.classification)}
                                                className="bg-red-600 hover:bg-red-700 text-white px-2 py-0.5 rounded text-[9px] w-fit"
                                            >
                                                Execute Block
                                            </button>
                                        </div>
                                    )}
                                </td>
                                <td className="p-2 text-[10px] text-slate-500 italic">
                                    {log.reversal_action}
                                </td>
                            </tr>
                        ))}
                        {logs.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-slate-600 italic">No activity detected on sensor array...</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
