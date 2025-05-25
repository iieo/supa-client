'use client';

import { useSupabase } from '@/providers/supabase-provider';
import toast from 'react-hot-toast';

export function useBucketOperations() {
  const { supabase } = useSupabase();

  const downloadFile = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;
    
    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { data, error } = await supabase.storage
        .from(selectedBucket)
        .download(filePath);

      if (error) {
        toast.error('Failed to download file: ' + error.message);
        return;
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('File downloaded successfully');
    } catch (error) {
      toast.error('Error downloading file');
      console.error(error);
    }
  };

  const deleteFile = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;
    
    const confirmed = window.confirm(`Are you sure you want to delete "${fileName}"?`);
    if (!confirmed) return;

    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { error } = await supabase.storage
        .from(selectedBucket)
        .remove([filePath]);

      if (error) {
        toast.error('Failed to delete file: ' + error.message);
        return;
      }

      toast.success('File deleted successfully');
      return true;
    } catch (error) {
      toast.error('Error deleting file');
      console.error(error);
      return false;
    }
  };

  const deleteFolder = async (selectedBucket: string, currentPath: string, folderName: string) => {
    if (!supabase || !selectedBucket) return;
    
    const confirmed = window.confirm(`Are you sure you want to delete the folder "${folderName}" and all its contents?`);
    if (!confirmed) return;

    try {
      const folderPath = currentPath ? `${currentPath}/${folderName}` : folderName;
      
      // List all files in the folder recursively
      const { data: fileList, error: listError } = await supabase.storage
        .from(selectedBucket)
        .list(folderPath, {
          limit: 1000,
          offset: 0,
        });

      if (listError) {
        toast.error('Failed to list folder contents: ' + listError.message);
        return;
      }

      // Delete all files in the folder
      if (fileList && fileList.length > 0) {
        const filePaths = fileList.map(file => `${folderPath}/${file.name}`);
        const { error: deleteError } = await supabase.storage
          .from(selectedBucket)
          .remove(filePaths);

        if (deleteError) {
          toast.error('Failed to delete folder contents: ' + deleteError.message);
          return;
        }
      }

      toast.success('Folder deleted successfully');
      return true;
    } catch (error) {
      toast.error('Error deleting folder');
      console.error(error);
      return false;
    }
  };

  const renameFile = async (selectedBucket: string, currentPath: string, oldName: string, newName: string) => {
    if (!supabase || !selectedBucket || !newName.trim()) return;
    
    try {
      const oldPath = currentPath ? `${currentPath}/${oldName}` : oldName;
      const newPath = currentPath ? `${currentPath}/${newName}` : newName;

      // Move file to new path (this is how you rename in Supabase Storage)
      const { error } = await supabase.storage
        .from(selectedBucket)
        .move(oldPath, newPath);

      if (error) {
        toast.error('Failed to rename file: ' + error.message);
        return;
      }

      toast.success('File renamed successfully');
      return true;
    } catch (error) {
      toast.error('Error renaming file');
      console.error(error);
      return false;
    }
  };

  const copyFileUrl = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;
    
    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { data: publicUrl } = supabase.storage
        .from(selectedBucket)
        .getPublicUrl(filePath);

      await navigator.clipboard.writeText(publicUrl.publicUrl);
      toast.success('File URL copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy file URL');
      console.error(error);
    }
  };

  const previewFile = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;
    
    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { data } = supabase.storage
        .from(selectedBucket)
        .getPublicUrl(filePath);

      window.open(data.publicUrl, '_blank');
    } catch (error) {
      toast.error('Error opening file preview');
      console.error(error);
    }
  };

  const uploadFiles = async (selectedBucket: string, currentPath: string, files: FileList) => {
    if (!supabase || !selectedBucket || files.length === 0) return;
    
    const uploadPromises = Array.from(files).map(async (file) => {
      try {
        const filePath = currentPath ? `${currentPath}/${file.name}` : file.name;
        const { data, error } = await supabase.storage
          .from(selectedBucket)
          .upload(filePath, file);

        if (error) {
          toast.error(`Failed to upload ${file.name}: ${error.message}`);
          return false;
        }
        return true;
      } catch (error) {
        toast.error(`Error uploading ${file.name}`);
        console.error(error);
        return false;
      }
    });

    const results = await Promise.all(uploadPromises);
    const successCount = results.filter(Boolean).length;
    const failCount = files.length - successCount;

    if (successCount > 0) {
      toast.success(`${successCount} file${successCount !== 1 ? 's' : ''} uploaded successfully`);
    }
    if (failCount > 0) {
      toast.error(`${failCount} file${failCount !== 1 ? 's' : ''} failed to upload`);
    }

    return successCount > 0;
  };

  const createFolder = async (selectedBucket: string, currentPath: string, folderName: string) => {
    if (!supabase || !selectedBucket || !folderName.trim()) return;
    
    try {
      // Create a .folder placeholder file to simulate folder creation
      const folderPath = currentPath ? `${currentPath}/${folderName}/.folder` : `${folderName}/.folder`;
      const { error } = await supabase.storage
        .from(selectedBucket)
        .upload(folderPath, new Blob([''], { type: 'text/plain' }));

      if (error) {
        toast.error('Failed to create folder: ' + error.message);
        return;
      }

      toast.success('Folder created successfully');
      return true;
    } catch (error) {
      toast.error('Error creating folder');
      console.error(error);
      return false;
    }
  };

  return {
    downloadFile,
    deleteFile,
    deleteFolder,
    renameFile,
    copyFileUrl,
    previewFile,
    uploadFiles,
    createFolder,
  };
}
