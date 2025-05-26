'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { updateConnectionLastUsed } from '@/lib/connection-store';

type SupabaseContextType = {
  supabase: SupabaseClient | null;
  initializeSupabase: (url: string, anonKey: string, connectionId?: string) => void;
  disconnect: () => void;
  isConnected: boolean;
  currentConnection: { url: string; anonKey: string; connectionId?: string } | null;
};

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentConnection, setCurrentConnection] = useState<{ url: string; anonKey: string; connectionId?: string } | null>(null);

  const initializeSupabase = async (url: string, anonKey: string, connectionId?: string) => {
    try {
      const client = createClient(url, anonKey);
      setSupabase(client);
      setIsConnected(true);
      setCurrentConnection({ url, anonKey, connectionId });

      // Update last used timestamp if this is a saved connection
      if (connectionId) {
        try {
          await updateConnectionLastUsed(connectionId);
        } catch (error) {
          console.error('Failed to update connection last used timestamp:', error);
        }
      }
    } catch (error) {
      console.error('Failed to initialize Supabase client:', error);
      setIsConnected(false);
      setCurrentConnection(null);
    }
  };

  const disconnect = () => {
    setSupabase(null);
    setIsConnected(false);
    setCurrentConnection(null);
  };

  return (
    <SupabaseContext.Provider value={{ supabase, initializeSupabase, disconnect, isConnected, currentConnection }}>
      {children}
    </SupabaseContext.Provider>
  );
}

export function useSupabase() {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
}
