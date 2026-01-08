/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'industrial-bg': '#0f172a', // Slate 900
                'industrial-panel': '#1e293b', // Slate 800
                'neon-cyan': '#06b6d4', // Cyan 500
                'neon-green': '#10b981', // Emerald 500
                'neon-red': '#ef4444', // Red 500
                'neon-alert': '#f59e0b', // Amber 500
            },
            fontFamily: {
                mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
            }
        },
    },
    plugins: [],
}
