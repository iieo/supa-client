'use client';

import { useState } from 'react';
import { useSupabase } from '@/providers/supabase-provider';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SavedConnections } from '@/components/connections/saved-connections';
import { SaveConnectionDialog } from '@/components/connections/save-connection-dialog';
import { SettingsDialog } from '@/components/settings-dialog';
import type { SavedConnection } from '@/lib/connection-store';

function StartPage() {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<{ url: string; anonKey: string } | null>(null);
  const { initializeSupabase, isConnected } = useSupabase();
  const router = useRouter();

  const handleConnectionSelect = async (connection: SavedConnection) => {
    setIsLoading(true);
    try {
      await initializeSupabase(connection.url, connection.anonKey, connection.id);
      toast.success(`Connected to ${connection.name}!`);
      router.push('/buckets');
    } catch (error) {
      toast.error('Failed to connect to Supabase');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url || !anonKey) {
      toast.error('Please fill in both Supabase URL and Anon Key');
      return;
    }

    setIsLoading(true);

    try {
      await initializeSupabase(url, anonKey);
      toast.success('Supabase client initialized successfully!');
      
      // Store the connection details to potentially save later
      setPendingConnection({ url, anonKey });
      setShowSaveDialog(true);
    } catch (error) {
      toast.error('Failed to initialize Supabase client');
      console.error(error);
      setIsLoading(false);
    }
  };

  const handleSaveConnection = () => {
    setShowSaveDialog(false);
    setPendingConnection(null);
    setIsLoading(false);
    router.push('/buckets');
  };

  const handleSkipSave = () => {
    setShowSaveDialog(false);
    setPendingConnection(null);
    setIsLoading(false);
    router.push('/buckets');
  };

  return (
    <div className="h-screen bg-background flex flex-col justify-center py-12 px-6 overflow-hidden">
      <div className="mx-auto w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="relative text-center space-y-2">
          <div className="absolute top-0 right-0">
            <SettingsDialog />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Supabase Client</h1>
          <p className="text-muted-foreground">
            Connect to your Supabase project to get started
          </p>
        </div>

        {/* Saved Connections */}
        <SavedConnections onConnectionSelect={handleConnectionSelect} />

        <Card className="border-border">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-semibold">New Connection</CardTitle>
            <CardDescription>
              Enter your Supabase project credentials to create a new connection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="url">Project URL</Label>
                <Input
                  id="url"
                  name="url"
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://your-project.supabase.co"
                  className="transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="anonKey">Anonymous Key</Label>
                <Input
                  id="anonKey"
                  name="anonKey"
                  type="password"
                  required
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="transition-colors"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full"
                size="lg"
              >
                {isLoading ? 'Connecting...' : 'Connect to Supabase'}
              </Button>
            </form>

            {isConnected && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg dark:bg-green-950 dark:border-green-800 dark:text-green-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <span className="font-medium">Successfully connected to Supabase!</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Need help? Check the{' '}
            <a
              href="https://supabase.com/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              Supabase documentation
            </a>{' '}
            for more information.
          </p>
        </div>
      </div>

      {/* Save Connection Dialog */}
      {showSaveDialog && pendingConnection && (
        <SaveConnectionDialog
          url={pendingConnection.url}
          anonKey={pendingConnection.anonKey}
          onSave={handleSaveConnection}
          onCancel={handleSkipSave}
        />
      )}
    </div>
  );
}

export default StartPage;
