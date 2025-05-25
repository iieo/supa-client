'use client';

import { Upload } from 'lucide-react';

interface DragDropOverlayProps {
  dragActive: boolean;
  selectedBucket: string;
}

export function DragDropOverlay({ dragActive, selectedBucket }: DragDropOverlayProps) {
  if (!dragActive) return null;

  return (
    <div className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary rounded-lg flex items-center justify-center z-10">
      <div className="text-center">
        <Upload className="mx-auto h-12 w-12 text-primary mb-4" />
        <p className="text-lg font-semibold text-primary">Drop files here to upload</p>
        <p className="text-muted-foreground">Release to upload files to {selectedBucket}</p>
      </div>
    </div>
  );
}
