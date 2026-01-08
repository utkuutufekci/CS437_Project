import { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import axios from 'axios';

export default function Upload() {
    const { apiUrl, mode } = useSystem();
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setError(null);
            setResult(null);
            const res = await axios.post(`${apiUrl}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || err.message);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-mono text-white mb-6">SYSTEM DOCUMENTATION UPLOAD</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Upload Form */}
                <div className="bg-industrial-panel p-6 border border-slate-700 shadow-lg h-fit">
                    <p className="text-sm text-slate-400 mb-4">
                        Upload system schematic (SVG format). The system will parse the file to extract metadata such as dimensions and description tags for indexing.
                    </p>

                    <form onSubmit={handleUpload} className="space-y-4">
                        <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-neon-cyan transition-colors">
                            <input
                                type="file"
                                accept=".svg"
                                onChange={e => setFile(e.target.files[0])}
                                className="hidden"
                                id="fileItem"
                            />
                            <label htmlFor="fileItem" className="cursor-pointer">
                                <span className="block text-slate-500 font-mono mb-2">
                                    {file ? file.name : "Select SVG File"}
                                </span>
                                <span className="px-4 py-2 bg-slate-800 text-xs text-neon-cyan uppercase font-bold rounded">
                                    Browse Files
                                </span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={!file}
                            className="w-full py-3 bg-neon-cyan text-black font-bold uppercase disabled:opacity-50 hover:bg-cyan-400 transition-colors"
                        >
                            Upload & Parse
                        </button>
                    </form>

                    <div className="mt-6 p-4 bg-slate-900 border border-slate-800 text-xs text-slate-500 font-mono">
                        <p className="mb-2 uppercase font-bold">Vulnerability Note (XXE):</p>
                        {mode === 'vulnerable' ? (
                            <p>
                                The parser is currently configured to <strong>ALLOW</strong> external entities.
                                Uploading an SVG with <code className="text-neon-red">{'<!ENTITY xxe SYSTEM "file:///...">'}</code>
                                will cause the server to read the file and return it in the metadata.
                            </p>
                        ) : (
                            <p>
                                The parser is <strong>SECURED</strong>. External entities are disabled. Malicious SVGs will be rejected or sanitized.
                            </p>
                        )}
                    </div>
                </div>

                {/* Results View */}
                <div className="bg-slate-900 p-6 border border-slate-700 shadow-inner font-mono text-sm overflow-auto max-h-[600px]">
                    <h3 className="text-white border-b border-slate-700 pb-2 mb-4">PARSER OUTPUT</h3>

                    {error && (
                        <div className="text-red-400">
                            [ERROR] {error}
                        </div>
                    )}

                    {result ? (
                        <div className="space-y-4">
                            <div>
                                <span className="text-green-500">[SUCCESS]</span> File Processed.
                            </div>

                            <div className="space-y-2">
                                <div className="text-slate-400 uppercase text-xs">Extracted Description:</div>
                                <div className="p-3 bg-black border border-slate-800 text-neon-alert whitespace-pre-wrap">
                                    {result.metadata.description}
                                </div>
                            </div>

                            {/* Show full object for debugging/educational purposes */}
                            <div className="text-slate-400 uppercase text-xs mt-4">Full Response:</div>
                            <pre className="text-[10px] text-slate-500">
                                {JSON.stringify(result, null, 2)}
                            </pre>
                        </div>
                    ) : (
                        <div className="text-slate-600 italic">Waiting for input...</div>
                    )}
                </div>
            </div>
        </div>
    );
}
