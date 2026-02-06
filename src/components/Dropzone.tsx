import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

interface DropzoneProps {
    onDrop: (files: File[]) => void;
    className?: string;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onDrop, className }) => {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/jpeg': [],
            'image/png': [],
            'image/webp': [],
            'image/heic': ['.heic', '.HEIC'],
            // Add more if needed
        }
    });

    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            {...getRootProps()}
            className={cn(
                "border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300",
                isDragActive ? "border-violet-500 bg-violet-500/10" : "border-slate-700 hover:border-violet-400 hover:bg-slate-800/50",
                className
            )}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center space-y-4">
                <div className={cn("p-4 rounded-full bg-slate-800", isDragActive && "bg-violet-500/20")}>
                    {isDragActive ? <Upload className="w-10 h-10 text-violet-400" /> : <ImageIcon className="w-10 h-10 text-slate-400" />}
                </div>
                <div className="space-y-1">
                    <p className="text-xl font-medium text-slate-200">
                        {isDragActive ? "Drop the images here" : "Drag & drop images here"}
                    </p>
                    <p className="text-sm text-slate-400">
                        or click to select files (JPEG, PNG, WebP, HEIC)
                    </p>
                </div>
            </div>
        </motion.div>
    );
};
