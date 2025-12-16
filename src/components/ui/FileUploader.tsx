'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/lib/themes/theme-context';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing?: boolean;
}

export default function FileUploader({ onFileSelect, isProcessing = false }: FileUploaderProps) {
  const { theme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        alert('Please upload a PDF file');
      }
    }
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        alert('Please upload a PDF file');
      }
    }
  };
  
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  
  return (
    <div className="w-full">
      <input 
        type="file" 
        accept=".pdf" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileChange}
        disabled={isProcessing}
      />
      
      <motion.div
        className={`w-full h-36 flex flex-col items-center justify-center cursor-pointer border-2 border-dashed transition-colors ${
          isDragging ? 'border-opacity-100' : 'border-opacity-40'
        }`}
        style={{
          borderColor: theme.colors.primary,
          backgroundColor: isDragging 
            ? `color-mix(in srgb, ${theme.colors.primary} 10%, transparent)` 
            : `color-mix(in srgb, ${theme.colors.card} 60%, transparent)`
        }}
        whileHover={{ scale: 1.01, borderColor: theme.colors.accent }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-3 border-t-transparent rounded-full animate-spin mb-3"
                 style={{ borderColor: `${theme.colors.primary} transparent transparent transparent` }} />
            <p className="text-base font-medium">Processing...</p>
          </div>
        ) : (
          <>
            <div 
              className="w-12 h-12 flex items-center justify-center rounded-full mb-3"
              style={{ 
                background: `color-mix(in srgb, ${theme.colors.primary} 15%, transparent)`,
                boxShadow: `0 0 20px ${theme.colors.primary}30`
              }}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                fill="none" 
                viewBox="0 0 24 24" 
                strokeWidth={1.5} 
                stroke="currentColor" 
                className="w-6 h-6"
                style={{ color: theme.colors.primary }}
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" 
                />
              </svg>
            </div>
            
            <p className="text-base font-medium mb-1">
              {selectedFile ? selectedFile.name : 'Upload your PDF document'}
            </p>
            
            <p className="text-xs opacity-70">
              {selectedFile 
                ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                : 'Drag & drop or click to browse'
              }
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
} 