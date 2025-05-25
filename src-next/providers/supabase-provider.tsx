'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type SupabaseContextType = {
  supabase: SupabaseClient | null;
  initializeSupabase: (url: string, anonKey: string) => void;
  isConnected: boolean;
};

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const initializeSupabase = (url: string, anonKey: string) => {
    try {
      const client = createClient(url, anonKey);
      setSupabase(client);
      setIsConnected(true);
    } catch (error) {
      console.error('Failed to initialize Supabase client:', error);
      setIsConnected(false);
    }
  };

  return (
    <SupabaseContext.Provider value={{ supabase, initializeSupabase, isConnected }}>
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
