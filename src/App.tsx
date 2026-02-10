import React, { useState, useEffect } from 'react';
 
declare global {
  namespace JSX {
    interface IntrinsicElements { [elemName: string]: any }
  }
}
import { sdk } from './client';
import type { User } from './types/api-definition';

export default function App() {
  const [user, setUser] = useState(null as User | null);
  const [loading, setLoading] = useState(false as boolean);
  const [log, setLog] = useState([] as string[]);
 
  const addLog = (msg: string) => setLog((prev: string[]) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
 
  useEffect(() => {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    console.log = (...args: any[]) => {
      const msg = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
      addLog(msg);
      originalLog(...args);
    };

    console.error = (...args: any[]) => {
      const msg = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
      addLog(`❌ ${msg}`);
      originalError(...args);
    };

    console.warn = (...args: any[]) => {
      const msg = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
      addLog(`⚠️ ${msg}`);
      originalWarn(...args);
    };

    return () => {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
    };
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    addLog("Starting login process...");

    try {
       
      const response = await sdk.request("/auth/login", "POST", {
        body: { email: "dev@example.com", password: "password123" }
      });

      setUser(response.user);
      addLog("✅ Login Successful! User object received.");
    } catch (err: any) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      addLog(`❌ Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', backgroundColor: '#121212', color: 'white', minHeight: '100vh' }}>
      <h1>TypeScript Type-Safe SDK</h1>
      
      <button 
        onClick={handleLogin} 
        disabled={loading}
        style={{ padding: '12px 24px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
      >
        {loading ? "Connecting..." : "Simulate Login"}
      </button>

      <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
        
        <div style={{ flex: 1, border: '1px solid #333', padding: '20px', borderRadius: '8px' }}>
          <h3>Front-end User Data</h3>
          {user ? (
            <pre style={{ background: '#222', padding: '10px', maxHeight: '300px', overflowY: 'auto' }}>
              {JSON.stringify(user, null, 2)}
            </pre>
          ) : <p>No user logged in.</p>}
        </div>


        <div style={{ flex: 1, border: '1px solid #333', padding: '20px', borderRadius: '8px', background: '#000' }}>
          <h3>Console (UI Logs)</h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {log.length === 0 ? (
              <p style={{ color: '#666' }}>Waiting for logs...</p>
            ) : (
              log.map((entry: string, i: number) => (
                <p key={i} style={{ fontSize: '12px', borderBottom: '1px solid #222', margin: '3px 0', padding: '3px 0', fontFamily: 'monospace' }}>{entry}</p>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}