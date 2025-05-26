'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  X,
  File,
  Download,
  Copy,
  FileText,
  Image,
  Video,
  Music,
  Archive,
  Code
} from 'lucide-react';
import { useSupabase } from '@/providers/supabase-provider';
import toast from 'react-hot-toast';

type FileObject = {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata?: Record<string, any>;
};

type FilePreviewSidebarProps = {
  file: FileObject | null;
  bucket: string;
  path: string;
  onClose: () => void;
  onDownload: (fileName: string) => void;
  onCopyUrl: (fileName: string) => void;
};

const getFileIcon = (fileName: string, mimeType?: string) => {
  const extension = fileName.split('.').pop()?.toLowerCase();

  if (mimeType?.startsWith('image/')) {
    return <Image className="h-6 w-6 text-green-500" />;
  }
  if (mimeType?.startsWith('video/')) {
    return <Video className="h-6 w-6 text-purple-500" />;
  }
  if (mimeType?.startsWith('audio/')) {
    return <Music className="h-6 w-6 text-blue-500" />;
  }
  if (mimeType?.startsWith('text/') || ['txt', 'md', 'json', 'xml', 'csv'].includes(extension || '')) {
    return <FileText className="h-6 w-6 text-orange-500" />;
  }
  if (['js', 'ts', 'tsx', 'jsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'php', 'rb'].includes(extension || '')) {
    return <Code className="h-6 w-6 text-indigo-500" />;
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension || '')) {
    return <Archive className="h-6 w-6 text-amber-500" />;
  }

  return <File className="h-6 w-6 text-muted-foreground" />;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export function FilePreviewSidebar({
  file,
  bucket,
  path,
  onClose,
  onDownload,
  onCopyUrl
}: FilePreviewSidebarProps) {
  const { supabase } = useSupabase();
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (file && supabase) {
      loadPreview();
    }
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [file, supabase, bucket, path]);

  const loadPreview = async () => {
    if (!file || !supabase) return;

    setLoading(true);
    setError(null);
    setPreviewContent(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    try {
      const filePath = path ? `${path}/${file.name}` : file.name;

      // For private buckets, we need to download the file content
      const { data, error: downloadError } = await supabase.storage
        .from(bucket)
        .download(filePath);

      if (downloadError) {
        // If download fails, try to get a signed URL for private buckets
        const { data: signedUrlData, error: urlError } = await supabase.storage
          .from(bucket)
          .createSignedUrl(filePath, 3600); // 1 hour expiry

        if (urlError) {
          throw new Error(`Failed to access file: ${downloadError.message}`);
        }

        // For private buckets with signed URLs, we'll still try to fetch the content
        const response = await fetch(signedUrlData.signedUrl);
        if (!response.ok) {
          throw new Error('Failed to fetch file content');
        }

        const blob = await response.blob();
        const mimeType = file.metadata?.mimetype || blob.type || '';

        // Handle different file types with signed URL
        if (mimeType.startsWith('image/') || mimeType.startsWith('video/') || mimeType.startsWith('audio/')) {
          setPreviewUrl(signedUrlData.signedUrl);
        } else if (
          mimeType.startsWith('text/') ||
          mimeType === 'application/json' ||
          mimeType === 'application/xml' ||
          ['txt', 'md', 'json', 'xml', 'csv', 'js', 'ts', 'tsx', 'jsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'php', 'rb'].includes(
            file.name.split('.').pop()?.toLowerCase() || ''
          )
        ) {
          const text = await blob.text();
          setPreviewContent(text);
        } else {
          setError('Preview not available for this file type');
        }
        return;
      }

      const mimeType = file.metadata?.mimetype || '';

      // Handle different file types with direct download
      if (mimeType.startsWith('image/')) {
        const url = URL.createObjectURL(data);
        setPreviewUrl(url);
      } else if (mimeType.startsWith('video/')) {
        const url = URL.createObjectURL(data);
        setPreviewUrl(url);
      } else if (mimeType.startsWith('audio/')) {
        const url = URL.createObjectURL(data);
        setPreviewUrl(url);
      } else if (
        mimeType.startsWith('text/') ||
        mimeType === 'application/json' ||
        mimeType === 'application/xml' ||
        ['txt', 'md', 'json', 'xml', 'csv', 'js', 'ts', 'tsx', 'jsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'php', 'rb'].includes(
          file.name.split('.').pop()?.toLowerCase() || ''
        )
      ) {
        const text = await data.text();
        setPreviewContent(text);
      } else {
        setError('Preview not available for this file type');
      }
    } catch (err) {
      console.error('Error loading preview:', err);
      setError('Failed to load preview');
    } finally {
      setLoading(false);
    }
  };

  const renderPreview = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading preview...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <File className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{error}</p>
          </div>
        </div>
      );
    }

    if (!file) return null;

    const mimeType = file.metadata?.mimetype || '';

    // Image preview
    if (mimeType.startsWith('image/') && previewUrl) {
      return (
        <div className="p-4">
          <img
            src={previewUrl}
            alt={file.name}
            className="w-full h-auto rounded-lg border"
            style={{ maxHeight: '400px', objectFit: 'contain' }}
          />
        </div>
      );
    }

    // Video preview
    if (mimeType.startsWith('video/') && previewUrl) {
      return (
        <div className="p-4">
          <video
            src={previewUrl}
            controls
            className="w-full h-auto rounded-lg border"
            style={{ maxHeight: '400px' }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    // Audio preview
    if (mimeType.startsWith('audio/') && previewUrl) {
      return (
        <div className="p-4">
          <div className="bg-muted rounded-lg p-6 text-center">
            <Music className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-sm font-medium mb-4">{file.name}</p>
            <audio
              src={previewUrl}
              controls
              className="w-full"
            >
              Your browser does not support the audio tag.
            </audio>
          </div>
        </div>
      );
    }

    // Text preview
    if (previewContent !== null) {
      return (
        <div className="p-4">
          <div className="max-h-96 overflow-auto">
            <pre className="text-sm bg-muted p-4 rounded-lg whitespace-pre-wrap font-mono">
              {previewContent}
            </pre>
          </div>
        </div>
      );
    }

    return null;
  };

  if (!file) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">File Preview</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-292px)]">
          <div className="space-y-0">
            {/* File Info */}
            <div className="px-6 pb-4 pt-4">
              <div className="flex items-start gap-3">
                {getFileIcon(file.name, file.metadata?.mimetype)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate text-sm">{file.name}</p>
                  <div className="flex flex-col gap-1 mt-2 text-xs text-muted-foreground">
                    {file.metadata?.size && (
                      <span>{formatFileSize(file.metadata.size)}</span>
                    )}
                    {file.metadata?.mimetype && (
                      <span>{file.metadata.mimetype}</span>
                    )}
                    <span>Modified: {formatDate(file.updated_at)}</span>
                    <span>Created: {formatDate(file.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Action Buttons */}
            <div className="px-6 py-4 space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => onDownload(file.name)}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => onCopyUrl(file.name)}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy URL
              </Button>
            </div>

            <Separator />

            {/* Preview Content */}
            <div>
              {renderPreview()}
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
