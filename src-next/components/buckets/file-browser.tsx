'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    FolderOpen,
    Upload,
    FolderPlus,
    File as FileIcon
} from 'lucide-react';
import { FileList } from './file-list';
import { DragDropOverlay } from './drag-drop-overlay';



type FileObject = {
    name: string;
    id: string;
    updated_at: string;
    created_at: string;
    last_accessed_at: string;
    metadata?: Record<string, any>;
};

interface FileBrowserProps {
    selectedBucket: string;
    currentPath: string;
    files: FileObject[];
    folders: string[];
    loading: boolean;
    uploading: boolean;
    dragActive: boolean;
    onFolderClick: (folderName: string) => void;
    onFileAction: (action: string, fileName: string) => void;
    onCreateFolder: () => void;
    onUploadFiles: () => void;
    onUploadFilesFromDialog: () => void;
    onFileInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onDragEnter: (e: React.DragEvent) => void;
    onDragLeave: (e: React.DragEvent) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent) => void;
}

export function FileBrowser({
    selectedBucket,
    currentPath,
    files,
    folders,
    loading,
    uploading,
    dragActive,
    onFolderClick,
    onFileAction,
    onCreateFolder,
    onUploadFiles,
    onUploadFilesFromDialog,
    onFileInputChange,
    onDragEnter,
    onDragLeave,
    onDragOver,
    onDrop
}: FileBrowserProps) {
    const isEmpty = folders.length === 0 && files.length === 0;

    return (
        <div
            className={`relative ${dragActive ? 'opacity-50 bg-muted/50' : ''}`}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex-1 min-w-0">
                            <CardTitle className="flex items-center gap-2">
                                <FolderOpen className="h-5 w-5" />
                                <span className="truncate">{selectedBucket}</span>
                                {currentPath && (
                                    <span className="text-muted-foreground truncate">/ {currentPath}</span>
                                )}
                            </CardTitle>
                            <CardDescription>
                                {folders.length + files.length} item{folders.length + files.length !== 1 ? 's' : ''}
                                {folders.length > 0 && ` (${folders.length} folder${folders.length !== 1 ? 's' : ''})`}
                                {files.length > 0 && ` (${files.length} file${files.length !== 1 ? 's' : ''})`}
                            </CardDescription>
                        </div>
                        <div className="flex flex-wrap gap-2 lg:flex-nowrap">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onCreateFolder}
                                disabled={uploading}
                                className="flex-1 lg:flex-none"
                            >
                                <FolderPlus className="mr-2 h-4 w-4" />
                                <span className="hidden sm:inline">New Folder</span>
                                <span className="sm:hidden">Folder</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onUploadFiles}
                                disabled={uploading}
                                className="flex-1 lg:flex-none"
                            >
                                <Upload className="mr-2 h-4 w-4" />
                                <span className="hidden sm:inline">{uploading ? 'Uploading...' : 'Upload Files'}</span>
                                <span className="sm:hidden">{uploading ? 'Upload...' : 'Upload'}</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onUploadFilesFromDialog}
                                disabled={uploading}
                                className="flex-1 lg:flex-none"
                            >
                                <Upload className="mr-2 h-4 w-4" />
                                <span className="hidden sm:inline">{uploading ? 'Uploading...' : 'Browse Files'}</span>
                                <span className="sm:hidden">{uploading ? 'Browse...' : 'Browse'}</span>
                            </Button>
                            <input
                                id="file-upload"
                                type="file"
                                multiple
                                className="hidden"
                                onChange={onFileInputChange}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <ScrollArea className="h-[calc(100vh-300px)]">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                    <p className="text-muted-foreground">Loading contents...</p>
                                </div>
                            </div>
                        ) : isEmpty ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="text-center">
                                    <FileIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">Empty bucket</h3>
                                    <p className="text-muted-foreground mb-4">
                                        This bucket doesn't contain any files or folders yet.
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Drag and drop files here or use the upload button
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <FileList
                                files={files}
                                folders={folders}
                                onFolderClick={onFolderClick}
                                onFileAction={onFileAction}
                            />
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>

            <DragDropOverlay
                dragActive={dragActive}
                selectedBucket={selectedBucket}
            />
        </div>
    );
}
