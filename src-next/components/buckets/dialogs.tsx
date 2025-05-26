'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RenameDialogProps {
  isOpen: boolean;
  itemName: string;
  newName: string;
  onNewNameChange: (name: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

interface CreateFolderDialogProps {
  isOpen: boolean;
  folderName: string;
  onFolderNameChange: (name: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RenameDialog({
  isOpen,
  itemName,
  newName,
  onNewNameChange,
  onConfirm,
  onCancel
}: RenameDialogProps) {
  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onConfirm();
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Rename {itemName.includes('.') ? 'File' : 'Folder'}</CardTitle>
          <CardDescription>
            Enter a new name for &quot;{itemName}&quot;
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="newName">New name</Label>
            <Input
              id="newName"
              value={newName}
              onChange={(e) => onNewNameChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter new name"
              className="w-full"
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={!newName.trim() || newName === itemName}
            >
              Rename
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function CreateFolderDialog({
  isOpen,
  folderName,
  onFolderNameChange,
  onConfirm,
  onCancel
}: CreateFolderDialogProps) {
  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onConfirm();
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create New Folder</CardTitle>
          <CardDescription>
            Enter a name for the new folder
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="folderName">Folder name</Label>
            <Input
              id="folderName"
              value={folderName}
              onChange={(e) => onFolderNameChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter folder name"
              className="w-full"
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={!folderName.trim()}
            >
              Create Folder
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
