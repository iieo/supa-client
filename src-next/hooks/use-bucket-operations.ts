"use client";

import { useSupabase } from "@/providers/supabase-provider";
import toast from "react-hot-toast";
import { save, open } from "@tauri-apps/plugin-dialog";
import { writeFile, readFile } from "@tauri-apps/plugin-fs";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { open as shellOpen } from "@tauri-apps/plugin-shell";
import { ask } from "@tauri-apps/plugin-dialog";

export function useBucketOperations() {
  const { supabase } = useSupabase();

  const downloadFile = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;

    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { data, error } = await supabase.storage.from(selectedBucket).download(filePath);

      if (error) {
        toast.error("Failed to download file: " + error.message);
        return;
      }

      // Use Tauri's file save dialog
      const savePath = await save({
        defaultPath: fileName,
        title: "Save file as...",
      });

      if (savePath) {
        // Convert blob to array buffer
        const arrayBuffer = await data.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        // Write file using Tauri's fs API
        await writeFile(savePath, uint8Array);
        toast.success("File downloaded successfully");
      }
    } catch (error) {
      toast.error("Error downloading file");
      console.error(error);
    }
  };

  const deleteFile = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;

    const confirmed = await ask(`Are you sure you want to delete "${fileName}"?`, {
      title: "Confirm Deletion",
      kind: "warning",
    });

    if (!confirmed) return;

    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { error } = await supabase.storage.from(selectedBucket).remove([filePath]);

      if (error) {
        toast.error("Failed to delete file: " + error.message);
        return;
      }

      toast.success("File deleted successfully");
      return true;
    } catch (error) {
      toast.error("Error deleting file");
      console.error(error);
      return false;
    }
  };

  const deleteFolder = async (selectedBucket: string, currentPath: string, folderName: string) => {
    if (!supabase || !selectedBucket) return;

    const confirmed = await ask(`Are you sure you want to delete the folder "${folderName}" and all its contents?`, {
      title: "Confirm Folder Deletion",
      kind: "warning",
    });

    if (!confirmed) return;

    try {
      const folderPath = currentPath ? `${currentPath}/${folderName}` : folderName;

      // List all files in the folder recursively
      const { data: fileList, error: listError } = await supabase.storage.from(selectedBucket).list(folderPath, {
        limit: 1000,
        offset: 0,
      });

      if (listError) {
        toast.error("Failed to list folder contents: " + listError.message);
        return;
      }

      // Delete all files in the folder
      if (fileList && fileList.length > 0) {
        const filePaths = fileList.map((file) => `${folderPath}/${file.name}`);
        const { error: deleteError } = await supabase.storage.from(selectedBucket).remove(filePaths);

        if (deleteError) {
          toast.error("Failed to delete folder contents: " + deleteError.message);
          return;
        }
      }

      toast.success("Folder deleted successfully");
      return true;
    } catch (error) {
      toast.error("Error deleting folder");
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
      const { error } = await supabase.storage.from(selectedBucket).move(oldPath, newPath);

      if (error) {
        toast.error("Failed to rename file: " + error.message);
        return;
      }

      toast.success("File renamed successfully");
      return true;
    } catch (error) {
      toast.error("Error renaming file");
      console.error(error);
      return false;
    }
  };

  const copyFileUrl = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;

    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { data: publicUrl } = supabase.storage.from(selectedBucket).getPublicUrl(filePath);

      // Use Tauri's clipboard API
      await writeText(publicUrl.publicUrl);
      toast.success("File URL copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy file URL");
      console.error(error);
    }
  };

  const previewFile = async (selectedBucket: string, currentPath: string, fileName: string) => {
    if (!supabase || !selectedBucket) return;

    try {
      const filePath = currentPath ? `${currentPath}/${fileName}` : fileName;
      const { data } = supabase.storage.from(selectedBucket).getPublicUrl(filePath);

      // Use Tauri's shell API to open the URL
      await shellOpen(data.publicUrl);
    } catch (error) {
      toast.error("Error opening file preview");
      console.error(error);
    }
  };

  // Keep uploadFiles for drag & drop functionality (uses FileList from drag events)
  const uploadFiles = async (selectedBucket: string, currentPath: string, files: FileList) => {
    if (!supabase || !selectedBucket || files.length === 0) return;

    const uploadPromises = Array.from(files).map(async (file: File) => {
      try {
        const filePath = currentPath ? `${currentPath}/${file.name}` : file.name;
        const { data, error } = await supabase.storage.from(selectedBucket).upload(filePath, file);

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
      toast.success(`${successCount} file${successCount !== 1 ? "s" : ""} uploaded successfully`);
    }
    if (failCount > 0) {
      toast.error(`${failCount} file${failCount !== 1 ? "s" : ""} failed to upload`);
    }

    return successCount > 0;
  };

  const uploadFilesFromDialog = async (selectedBucket: string, currentPath: string) => {
    if (!supabase || !selectedBucket) return;

    try {
      // Use Tauri's file open dialog to select files
      const selectedFiles = await open({
        title: "Select files to upload",
        multiple: true,
        directory: false,
      });

      if (!selectedFiles || selectedFiles.length === 0) return;

      const uploadPromises = selectedFiles.map(async (filePath: string) => {
        try {
          // Extract filename from path
          const fileName = filePath.split("/").pop() || filePath.split("\\").pop() || "unknown";
          const targetPath = currentPath ? `${currentPath}/${fileName}` : fileName;

          // Read file using Tauri's fs API
          const fileData = await readFile(filePath);

          // Upload to Supabase
          const { data, error } = await supabase.storage.from(selectedBucket).upload(targetPath, fileData);

          if (error) {
            toast.error(`Failed to upload ${fileName}: ${error.message}`);
            return false;
          }
          return true;
        } catch (error) {
          const fileName = filePath.split("/").pop() || filePath.split("\\").pop() || "unknown";
          toast.error(`Error uploading ${fileName}`);
          console.error(error);
          return false;
        }
      });

      const results = await Promise.all(uploadPromises);
      const successCount = results.filter(Boolean).length;
      const failCount = selectedFiles.length - successCount;

      if (successCount > 0) {
        toast.success(`${successCount} file${successCount !== 1 ? "s" : ""} uploaded successfully`);
      }
      if (failCount > 0) {
        toast.error(`${failCount} file${failCount !== 1 ? "s" : ""} failed to upload`);
      }

      return successCount > 0;
    } catch (error) {
      toast.error("Error selecting files for upload");
      console.error(error);
      return false;
    }
  };

  const createFolder = async (selectedBucket: string, currentPath: string, folderName: string) => {
    if (!supabase || !selectedBucket || !folderName.trim()) return;

    try {
      // Create a .folder placeholder file to simulate folder creation
      const folderPath = currentPath ? `${currentPath}/${folderName}/.folder` : `${folderName}/.folder`;
      const { error } = await supabase.storage
        .from(selectedBucket)
        .upload(folderPath, new Blob([""], { type: "text/plain" }));

      if (error) {
        toast.error("Failed to create folder: " + error.message);
        return;
      }

      toast.success("Folder created successfully");
      return true;
    } catch (error) {
      toast.error("Error creating folder");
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
    uploadFilesFromDialog,
    createFolder,
  };
}
