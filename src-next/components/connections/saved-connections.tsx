'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, Edit2, Clock, Check, X } from 'lucide-react';
import { getSavedConnections, deleteConnection, updateConnectionName, type SavedConnection } from '@/lib/connection-store';
import toast from 'react-hot-toast';

type SavedConnectionsProps = {
  onConnectionSelect: (connection: SavedConnection) => void;
};

export function SavedConnections({ onConnectionSelect }: SavedConnectionsProps) {
  const [connections, setConnections] = useState<SavedConnection[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadConnections = async () => {
    try {
      setIsLoading(true);
      const savedConnections = await getSavedConnections();
      // Sort by last used, then by created date
      const sortedConnections = savedConnections.sort((a, b) => {
        if (a.lastUsed && b.lastUsed) {
          return new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime();
        }
        if (a.lastUsed) return -1;
        if (b.lastUsed) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setConnections(sortedConnections);
    } catch (error) {
      console.error('Failed to load connections:', error);
      toast.error('Failed to load saved connections');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConnections();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteConnection(id);
      setConnections(prev => prev.filter(conn => conn.id !== id));
      toast.success('Connection deleted');
    } catch (error) {
      console.error('Failed to delete connection:', error);
      toast.error('Failed to delete connection');
    }
  };

  const handleStartEdit = (connection: SavedConnection) => {
    setEditingId(connection.id);
    setEditingName(connection.name);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editingName.trim()) return;

    try {
      await updateConnectionName(editingId, editingName.trim());
      setConnections(prev => 
        prev.map(conn => 
          conn.id === editingId 
            ? { ...conn, name: editingName.trim() }
            : conn
        )
      );
      setEditingId(null);
      setEditingName('');
      toast.success('Connection name updated');
    } catch (error) {
      console.error('Failed to update connection name:', error);
      toast.error('Failed to update connection name');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getConnectionDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Saved Connections</CardTitle>
          <CardDescription>Loading saved connections...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (connections.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Saved Connections</CardTitle>
          <CardDescription>
            No saved connections yet. Connect to a Supabase project to save it for future use.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved Connections</CardTitle>
        <CardDescription>
          Click on a connection to use it, or manage your saved connections below.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 max-h-60 overflow-y-auto">
        {connections.map((connection) => (
          <div
            key={connection.id}
            className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
            onClick={() => onConnectionSelect(connection)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  {editingId === connection.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit();
                          if (e.key === 'Escape') handleCancelEdit();
                        }}
                        className="flex-1"
                        onClick={(e) => e.stopPropagation()}
                        autoFocus
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveEdit();
                        }}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelEdit();
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-semibold text-foreground truncate">{connection.name}</h3>
                      {connection.lastUsed && (
                        <Badge variant="secondary" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Recent
                        </Badge>
                      )}
                    </>
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground truncate mb-1">
                  {getConnectionDomain(connection.url)}
                </p>
                
                <div className="text-xs text-muted-foreground">
                  {connection.lastUsed ? (
                    <span>Last used: {formatDate(connection.lastUsed)}</span>
                  ) : (
                    <span>Created: {formatDate(connection.createdAt)}</span>
                  )}
                </div>
              </div>

              {editingId !== connection.id && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartEdit(connection);
                    }}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(connection.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
