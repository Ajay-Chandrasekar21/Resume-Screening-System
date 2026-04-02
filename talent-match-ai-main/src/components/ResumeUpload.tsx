import { useCallback, useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

interface ResumeUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
}

export function ResumeUpload({ files, onFilesChange, disabled }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(f =>
      f.type === 'application/pdf' || f.name.endsWith('.docx')
    );
    onFilesChange([...files, ...dropped]);
  }, [files, onFilesChange]);

  const handleSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files).filter(f =>
        f.type === 'application/pdf' || f.name.endsWith('.docx')
      );
      onFilesChange([...files, ...selected]);
    }
  }, [files, onFilesChange]);

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="glass-card flex flex-col items-center justify-center gap-3 p-8 cursor-pointer border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors"
      >
        <div className="rounded-full bg-primary/10 p-3">
          <Upload className="h-6 w-6 text-primary" />
        </div>
        <div className="text-center">
          <p className="font-heading font-semibold text-foreground">Drop resumes here</p>
          <p className="text-sm text-muted-foreground">PDF & DOCX supported</p>
        </div>
        <Button variant="outline" size="sm" disabled={disabled} type="button">
          Browse Files
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          multiple
          onChange={handleSelect}
          className="hidden"
        />
      </div>

      <AnimatePresence>
        {files.map((file, i) => (
          <motion.div
            key={file.name + i}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
          >
            <FileText className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm truncate flex-1">{file.name}</span>
            <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)}KB</span>
            <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
