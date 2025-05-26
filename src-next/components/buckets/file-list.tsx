'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { 
  Folder, 
  File, 
  MoreVertical,
  Download,
  Trash2,
  Edit,
  Copy,
  Eye
} from 'lucide-react';

type FileObject = {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata?: Record<string, any>;
};

interface FileListProps {
  files: FileObject[];
  folders: string[];
  onFolderClick: (folderName: string) => void;
  onFileAction: (action: string, fileName: string) => void;
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export function FileList({ files, folders, onFolderClick, onFileAction }: FileListProps) {
  return (
    <div className="divide-y">
      {/* Folders */}
      {folders.map((folder) => (
        <div
          key={folder}
          className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors group"
        >
          <Folder className="h-5 w-5 text-blue-500" />
          <div 
            className="flex-1 cursor-pointer"
            onClick={() => onFolderClick(folder)}
          >
            <p className="font-medium">{folder}</p>
            <p className="text-sm text-muted-foreground">Folder</p>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onFileAction('rename', folder);
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onFileAction('delete-folder', folder);
                  }}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
      
      {/* Files */}
      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors group"
        >
          <File className="h-5 w-5 text-muted-foreground" />
          <div 
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => onFileAction('preview', file.name)}
          >
            <p className="font-medium truncate">{file.name}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {file.metadata?.size && (
                <span>{formatFileSize(file.metadata.size)}</span>
              )}
              {file.metadata?.mimetype && (
                <>
                  <span>•</span>
                  <span>{file.metadata.mimetype}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-sm text-muted-foreground">
              {formatDate(file.updated_at)}
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => onFileAction('preview', file.name)}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Preview
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onFileAction('download', file.name)}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onFileAction('copy', file.name)}
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Copy URL
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onFileAction('rename', file.name)}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onFileAction('delete', file.name)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
