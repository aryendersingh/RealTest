'use client';

import { useCallback, useState } from 'react';

interface FileUploadProps {
  label: string;
  accept?: string;
  onFileContent: (content: string) => void;
  error?: string;
}

export function FileUpload({ label, accept = '.csv', onFileContent, error }: FileUploadProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onFileContent(content);
      };
      reader.readAsText(file);
    },
    [onFileContent]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const isUseCases = label.toLowerCase().includes('use case');

  return (
    <div className="w-full">
      <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-3">
        <span className={`w-2 h-2 rounded-full ${isUseCases ? 'bg-indigo-500' : 'bg-pink-500'}`} />
        {label}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`upload-zone ${isDragging ? 'dragging' : ''} ${fileName ? 'success' : ''}`}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
          id={`file-upload-${label}`}
        />
        <label htmlFor={`file-upload-${label}`} className="cursor-pointer block">
          {fileName ? (
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[var(--success)]/20 flex items-center justify-center mb-3">
                <svg
                  className="w-7 h-7 text-[var(--success)]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <span className="font-medium text-[var(--success)]">{fileName}</span>
              <span className="text-xs text-[var(--text-muted)] mt-1">Click to replace</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className={`w-14 h-14 rounded-full ${isUseCases ? 'bg-indigo-500/10' : 'bg-pink-500/10'} flex items-center justify-center mb-3 transition-transform ${isDragging ? 'scale-110' : ''}`}>
                <svg
                  className={`w-7 h-7 ${isUseCases ? 'text-indigo-400' : 'text-pink-400'}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <span className="text-[var(--text-secondary)] font-medium">
                Drop your CSV here
              </span>
              <span className="text-xs text-[var(--text-muted)] mt-1">
                or click to browse files
              </span>
            </div>
          )}
        </label>
      </div>
      {error && (
        <div className="mt-3 flex items-start gap-2 text-sm text-red-400">
          <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
