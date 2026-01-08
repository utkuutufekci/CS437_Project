import { createContext, useContext, useState, useEffect } from 'react';

const SystemContext = createContext();

export const SystemProvider = ({ children }) => {
    // Mode: 'vulnerable' | 'patched'
    const [mode, setMode] = useState('vulnerable');
    const [user, setUser] = useState(null); // { username, role, token }

    const apiUrl = mode === 'vulnerable'
        ? 'http://localhost:3000/api'
        : 'http://localhost:3001/api';

    const toggleMode = () => {
        setMode(prev => prev === 'vulnerable' ? 'patched' : 'vulnerable');
        setUser(null); // Logout on system switch
        // Clear logs or refresh?
    };

    return (
        <SystemContext.Provider value={{ mode, setMode, toggleMode, apiUrl, user, setUser }}>
            {children}
        </SystemContext.Provider>
    );
};

export const useSystem = () => useContext(SystemContext);
