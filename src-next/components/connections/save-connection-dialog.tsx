'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, X } from 'lucide-react';
import { saveConnection } from '@/lib/connection-store';
import toast from 'react-hot-toast';

type SaveConnectionDialogProps = {
  url: string;
  anonKey: string;
  onSave: () => void;
  onCancel: () => void;
};

export function SaveConnectionDialog({ url, anonKey, onSave, onCancel }: SaveConnectionDialogProps) {
  const [connectionName, setConnectionName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Auto-generate a default name based on the URL
  const generateDefaultName = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      const projectName = hostname.split('.')[0];
      return projectName.charAt(0).toUpperCase() + projectName.slice(1);
    } catch {
      return 'My Supabase Project';
    }
  };

  const handleSave = async () => {
    const name = connectionName.trim() || generateDefaultName(url);

    if (!name) {
      toast.error('Please enter a connection name');
      return;
    }

    setIsSaving(true);

    try {
      await saveConnection({
        name,
        url,
        anonKey,
      });

      toast.success('Connection saved successfully!');
      onSave();
    } catch (error) {
      console.error('Failed to save connection:', error);
      toast.error('Failed to save connection');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Save Connection</CardTitle>
              <CardDescription>
                Give this connection a name for easy access later
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="connectionName">Connection Name</Label>
            <Input
              id="connectionName"
              value={connectionName}
              onChange={(e) => setConnectionName(e.target.value)}
              placeholder={generateDefaultName(url)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') onCancel();
              }}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to use the default name: &quot;{generateDefaultName(url)}&quot;
            </p>
          </div>

          <div className="space-y-2">
            <Label>Project URL</Label>
            <div className="text-sm text-muted-foreground bg-muted p-2 rounded border">
              {url}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel} disabled={isSaving}>
              Skip & Continue
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Connection'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
