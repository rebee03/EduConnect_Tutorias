import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface PdfUploadProps {
  label: string;
  onChange: (file: File | null) => void;
  required?: boolean;
  error?: string;
  helperText?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const PdfUpload: React.FC<PdfUploadProps> = ({
  label,
  onChange,
  required,
  error,
  helperText,
}) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error('El documento no puede pesar más de 5MB');
      return;
    }
    
    setFileName(file.name);
    onChange(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation(); // Evitar abrir el explorador de archivos
    setFileName(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  // Eventos de Drag & Drop
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        processFile(file);
      } else {
        toast.error('Por favor, suelta un archivo PDF válido');
      }
    }
  };

  return (
    <div className="flex flex-col gap-1 text-left w-full">
      <label className="text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div 
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mt-1 border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer transition-colors
          ${isDragging ? 'border-blue-500 bg-blue-50' : error ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}
        `}
      >
        <input
          type="file"
          accept="application/pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          required={required && !fileName}
        />
        
        {fileName ? (
          <div className="relative group flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-md w-full justify-center">
            <FileText className="text-blue-500 w-8 h-8" />
            <span className="text-sm font-medium text-gray-700 truncate max-w-[150px] sm:max-w-[200px]">{fileName}</span>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 focus:outline-none"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="text-center pointer-events-none">
            <Upload className={`mx-auto h-8 w-8 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`} />
            <p className="mt-2 text-xs text-gray-500">
              <span className="font-semibold text-[#2fa582]">Haz clic para subir</span> o arrastra y suelta
            </p>
            <p className="text-xs text-gray-400 mt-1">PDF (Max 5MB)</p>
          </div>
        )}
      </div>
      
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-gray-500 mt-1">{helperText}</p>
      )}
    </div>
  );
};
