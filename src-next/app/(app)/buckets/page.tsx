'use client';

import { useSupabase } from '@/providers/supabase-provider';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, ArrowLeft, HardDrive, LogOut } from 'lucide-react';
import { BucketGrid } from '@/components/buckets/bucket-grid';
import { FileBrowser } from '@/components/buckets/file-browser';
import { BucketBreadcrumbs } from '@/components/buckets/bucket-breadcrumbs';
import { RenameDialog, CreateFolderDialog } from '@/components/buckets/dialogs';
import { FilePreviewSidebar } from '@/components/buckets/file-preview-sidebar';
import { useBucketOperations } from '@/hooks/use-bucket-operations';

type FileObject = {
    name: string;
    id: string;
    updated_at: string;
    created_at: string;
    last_accessed_at: string;
    metadata?: Record<string, any>;
};

type Bucket = {
    id: string;
    name: string;
    owner?: string;
    created_at: string;
    updated_at: string;
    public: boolean;
};

type BreadcrumbItem = {
    name: string;
    path: string;
};

function BucketsPage() {
    const { supabase, isConnected, disconnect } = useSupabase();
    const router = useRouter();
    const bucketOps = useBucketOperations();

    // State
    const [buckets, setBuckets] = useState<Bucket[]>([]);
    const [selectedBucket, setSelectedBucket] = useState<string | null>(null);
    const [currentPath, setCurrentPath] = useState<string>('');
    const [files, setFiles] = useState<FileObject[]>([]);
    const [folders, setFolders] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    // Dialog states
    const [renameDialogOpen, setRenameDialogOpen] = useState<string | null>(null);
    const [newName, setNewName] = useState('');
    const [createFolderDialogOpen, setCreateFolderDialogOpen] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');

    // Preview state
    const [previewFile, setPreviewFile] = useState<FileObject | null>(null);

    useEffect(() => {
        if (!isConnected || !supabase) {
            router.push('/');
        } else {
            loadBuckets();
        }
    }, [isConnected, supabase, router]);

    // Data loading functions
    const loadBuckets = async () => {
        if (!supabase) return;

        setLoading(true);
        try {
            const { data, error } = await supabase.storage.listBuckets();
            if (error) {
                toast.error('Failed to load buckets: ' + error.message);
            } else {
                setBuckets(data || []);
            }
        } catch (error) {
            toast.error('Error loading buckets');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const loadBucketContents = async (bucketId: string, path: string = '') => {
        if (!supabase) return;

        setLoading(true);
        try {
            const { data, error } = await supabase.storage
                .from(bucketId)
                .list(path, {
                    limit: 100,
                    offset: 0,
                });

            if (error) {
                toast.error('Failed to load bucket contents: ' + error.message);
            } else {
                const items = data || [];
                const fileItems = items.filter(item => item.metadata);
                const folderItems = items.filter(item => !item.metadata).map(item => item.name);

                setFiles(fileItems);
                setFolders(folderItems);
                setCurrentPath(path);

                // Update breadcrumbs
                const pathParts = path ? path.split('/').filter(Boolean) : [];
                const newBreadcrumbs: BreadcrumbItem[] = [
                    { name: bucketId, path: '' }
                ];

                let currentBreadcrumbPath = '';
                pathParts.forEach(part => {
                    currentBreadcrumbPath = currentBreadcrumbPath ? `${currentBreadcrumbPath}/${part}` : part;
                    newBreadcrumbs.push({ name: part, path: currentBreadcrumbPath });
                });

                setBreadcrumbs(newBreadcrumbs);
            }
        } catch (error) {
            toast.error('Error loading bucket contents');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Navigation handlers
    const handleBucketClick = (bucketId: string) => {
        setSelectedBucket(bucketId);
        loadBucketContents(bucketId);
    };

    const handleFolderClick = (folderName: string) => {
        if (!selectedBucket) return;
        const newPath = currentPath ? `${currentPath}/${folderName}` : folderName;
        setPreviewFile(null); // Close preview when navigating
        loadBucketContents(selectedBucket, newPath);
    };

    const handleBreadcrumbClick = (path: string) => {
        if (!selectedBucket) return;
        setPreviewFile(null); // Close preview when navigating
        loadBucketContents(selectedBucket, path);
    };

    const handleBackToBuckets = () => {
        setSelectedBucket(null);
        setCurrentPath('');
        setFiles([]);
        setFolders([]);
        setBreadcrumbs([]);
    };

    // File action handlers
    const handleFileAction = async (action: string, fileName: string) => {
        if (!selectedBucket) return;

        switch (action) {
            case 'download':
                await bucketOps.downloadFile(selectedBucket, currentPath, fileName);
                break;
            case 'delete':
                const deleted = await bucketOps.deleteFile(selectedBucket, currentPath, fileName);
                if (deleted) loadBucketContents(selectedBucket, currentPath);
                break;
            case 'delete-folder':
                const folderDeleted = await bucketOps.deleteFolder(selectedBucket, currentPath, fileName);
                if (folderDeleted) loadBucketContents(selectedBucket, currentPath);
                break;
            case 'rename':
                setRenameDialogOpen(fileName);
                setNewName(fileName);
                break;
            case 'copy':
                await bucketOps.copyFileUrl(selectedBucket, currentPath, fileName);
                break;
            case 'preview':
                const file = files.find(f => f.name === fileName);
                if (file) {
                    setPreviewFile(file);
                }
                break;
        }
    };

    // Upload and folder creation handlers
    const handleCreateFolder = () => {
        setCreateFolderDialogOpen(true);
    };

    const handleUploadFiles = () => {
        document.getElementById('file-upload')?.click();
    };

    const handleUploadFilesFromDialog = async () => {
        if (!selectedBucket) return;

        setUploading(true);
        const uploaded = await bucketOps.uploadFilesFromDialog(selectedBucket, currentPath);
        setUploading(false);

        if (uploaded) {
            loadBucketContents(selectedBucket, currentPath);
        }
    };

    const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0 || !selectedBucket) return;

        setUploading(true);
        const uploaded = await bucketOps.uploadFiles(selectedBucket, currentPath, files);
        setUploading(false);

        if (uploaded) {
            loadBucketContents(selectedBucket, currentPath);
        }

        // Reset input value
        e.target.value = '';
    };

    // Drag and drop handlers
    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const droppedFiles = e.dataTransfer.files;
        if (droppedFiles.length === 0 || !selectedBucket) return;

        setUploading(true);
        const uploaded = await bucketOps.uploadFiles(selectedBucket, currentPath, droppedFiles);
        setUploading(false);

        if (uploaded) {
            loadBucketContents(selectedBucket, currentPath);
        }
    };

    // Dialog handlers
    const handleRenameConfirm = async () => {
        if (!renameDialogOpen || !selectedBucket) return;

        const renamed = await bucketOps.renameFile(selectedBucket, currentPath, renameDialogOpen, newName);
        if (renamed) {
            setRenameDialogOpen(null);
            setNewName('');
            loadBucketContents(selectedBucket, currentPath);
        }
    };

    const handleRenameCancel = () => {
        setRenameDialogOpen(null);
        setNewName('');
    };

    const handleCreateFolderConfirm = async () => {
        if (!selectedBucket) return;

        const created = await bucketOps.createFolder(selectedBucket, currentPath, newFolderName);
        if (created) {
            setCreateFolderDialogOpen(false);
            setNewFolderName('');
            loadBucketContents(selectedBucket, currentPath);
        }
    };

    const handleCreateFolderCancel = () => {
        setCreateFolderDialogOpen(false);
        setNewFolderName('');
    };

    // Preview handlers
    const handlePreviewClose = () => {
        setPreviewFile(null);
    };

    const handlePreviewDownload = (fileName: string) => {
        if (selectedBucket) {
            bucketOps.downloadFile(selectedBucket, currentPath, fileName);
        }
    };

    const handlePreviewCopyUrl = (fileName: string) => {
        if (selectedBucket) {
            bucketOps.copyFileUrl(selectedBucket, currentPath, fileName);
        }
    };

    const handleDisconnect = () => {
        disconnect();
        toast.success('Disconnected from Supabase');
        router.push('/');
    };

    if (!isConnected || !supabase) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-6">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <Database className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <CardTitle>Not Connected</CardTitle>
                        <CardDescription>
                            Please connect to Supabase first to view your buckets.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        <Button onClick={() => router.push('/')} variant="outline" className="w-full">
                            Go to Connection
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="h-screen bg-background p-6 overflow-hidden">
            <div className="max-w-7xl mx-auto h-full flex flex-col space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Storage Buckets</h1>
                        <p className="text-muted-foreground">
                            Browse and manage your Supabase storage buckets and files
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {selectedBucket && (
                            <Button onClick={handleBackToBuckets} variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Buckets
                            </Button>
                        )}
                        <Button onClick={handleDisconnect} variant="outline" size="sm">
                            <LogOut className="mr-2 h-4 w-4" />
                            Disconnect
                        </Button>
                    </div>
                </div>

                {/* Breadcrumbs */}
                <BucketBreadcrumbs
                    breadcrumbs={breadcrumbs}
                    onBackToBuckets={handleBackToBuckets}
                    onBreadcrumbClick={handleBreadcrumbClick}
                />

                {/* Main Content */}
                <div className="flex gap-6 flex-1 min-h-0">
                    {/* Buckets Sidebar */}
                    {!selectedBucket && (
                        <div className="w-64 flex-shrink-0">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <HardDrive className="h-5 w-5" />
                                        Buckets
                                    </CardTitle>
                                    <CardDescription>
                                        {buckets.length} bucket{buckets.length !== 1 ? 's' : ''} available
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    {/* Content Area */}
                    <div className="flex-1 min-w-0">
                        {!selectedBucket ? (
                            <BucketGrid
                                buckets={buckets}
                                loading={loading}
                                onBucketClick={handleBucketClick}
                            />
                        ) : (
                            <div className="flex gap-6">
                                <div className={previewFile ? "flex-1 min-w-0" : "w-full"}>
                                    <FileBrowser
                                        selectedBucket={selectedBucket}
                                        currentPath={currentPath}
                                        files={files}
                                        folders={folders}
                                        loading={loading}
                                        uploading={uploading}
                                        dragActive={dragActive}
                                        onFolderClick={handleFolderClick}
                                        onFileAction={handleFileAction}
                                        onCreateFolder={handleCreateFolder}
                                        onUploadFiles={handleUploadFiles}
                                        onUploadFilesFromDialog={handleUploadFilesFromDialog}
                                        onFileInputChange={handleFileInputChange}
                                        onDragEnter={handleDragEnter}
                                        onDragLeave={handleDragLeave}
                                        onDragOver={handleDragOver}
                                        onDrop={handleDrop}
                                    />
                                </div>
                                {previewFile && selectedBucket && (
                                    <div className="w-96 flex-shrink-0">
                                        <FilePreviewSidebar
                                            file={previewFile}
                                            bucket={selectedBucket}
                                            path={currentPath}
                                            onClose={handlePreviewClose}
                                            onDownload={handlePreviewDownload}
                                            onCopyUrl={handlePreviewCopyUrl}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Dialogs */}
                <RenameDialog
                    isOpen={!!renameDialogOpen}
                    itemName={renameDialogOpen || ''}
                    newName={newName}
                    onNewNameChange={setNewName}
                    onConfirm={handleRenameConfirm}
                    onCancel={handleRenameCancel}
                />

                <CreateFolderDialog
                    isOpen={createFolderDialogOpen}
                    folderName={newFolderName}
                    onFolderNameChange={setNewFolderName}
                    onConfirm={handleCreateFolderConfirm}
                    onCancel={handleCreateFolderCancel}
                />
            </div>
        </div>
    );
}

export default BucketsPage;
