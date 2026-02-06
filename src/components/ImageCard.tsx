import React, { useEffect, useState } from 'react';
import { FileImage, X, Check, Loader2, AlertCircle, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, formatBytes } from '../lib/utils';
import type { OutputFormat } from '../utils/imageConverter';

export type ProcessingStatus = 'queued' | 'processing' | 'completed' | 'failed';

interface ImageCardProps {
    id: string;
    file: File;
    status: ProcessingStatus;
    targetFormat: OutputFormat;
    convertedBlob?: Blob;
    error?: string;
    onRemove: (id: string) => void;
    onDownload: (id: string) => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({
    id,
    file,
    status,
    targetFormat,
    convertedBlob,
    error,
    onRemove,
    onDownload
}) => {
    const [preview, setPreview] = useState<string>('');

    // Create preview on mount
    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    const statusColor = {
        queued: 'text-slate-400',
        processing: 'text-blue-400',
        completed: 'text-green-400',
        failed: 'text-red-400',
    };

    const statusIcon = {
        queued: <FileImage className="w-5 h-5 text-slate-400" />,
        processing: <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />,
        completed: <Check className="w-5 h-5 text-green-400" />,
        failed: <AlertCircle className="w-5 h-5 text-red-400" />,
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="group relative bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-3 flex items-center gap-4 hover:bg-slate-800/80 transition-colors"
        >
            {/* Preview */}
            <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-900 border border-slate-700 relative">
                {preview ? (
                    <img src={preview} alt={file.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <FileImage className="text-slate-600" />
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="font-medium text-slate-200 truncate" title={file.name}>{file.name}</h4>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700", statusColor[status])}>
                        {status}
                    </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
                    <span>{formatBytes(file.size)}</span>
                    <span>&rarr;</span>
                    <span className="uppercase text-violet-400 font-semibold">{targetFormat.split('/')[1]}</span>
                    {convertedBlob && (
                        <>
                            <span className="text-slate-600">|</span>
                            <span className="text-green-400">{formatBytes(convertedBlob.size)}</span>
                        </>
                    )}
                </div>
                {error && <p className="text-xs text-red-400 mt-1 truncate">{error}</p>}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
                {status === 'completed' && (
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onDownload(id)}
                        className="p-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors"
                        title="Download"
                    >
                        <Download className="w-5 h-5" />
                    </motion.button>
                )}

                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onRemove(id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors"
                    title="Remove"
                >
                    <X className="w-5 h-5" />
                </motion.button>
            </div>
        </motion.div>
    );
};
