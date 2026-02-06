import React, { useState, useCallback } from 'react';
import { Dropzone } from './components/Dropzone';
import { ImageCard, type ProcessingStatus } from './components/ImageCard';
import { processImage, type OutputFormat } from './utils/imageConverter';
import { Settings, Play, Trash2, Download, Archive, Zap, Loader2 } from 'lucide-react';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { motion, AnimatePresence } from 'framer-motion';

interface FileItem {
  id: string;
  file: File;
  status: ProcessingStatus;
  convertedBlob?: Blob;
  error?: string;
}

function App() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [targetFormat, setTargetFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState<number>(0.8);
  const [scale, setScale] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const addFiles = useCallback((newFiles: File[]) => {
    const newItems = newFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      status: 'queued' as ProcessingStatus
    }));
    setFiles(prev => [...prev, ...newItems]);
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const clearAll = () => {
    if (window.confirm("Are you sure you want to clear all images?")) {
      setFiles([]);
    }
  };

  const convertAll = async () => {
    setIsProcessing(true);

    // Process one by one or in parallel? Parallel is faster but might lag UI.
    // Let's do a limited concurrency or just all for now.

    const queue = files.filter(f => f.status === 'queued' || f.status === 'failed');

    if (queue.length === 0) {
      setIsProcessing(false);
      return;
    }

    // Update status to processing
    setFiles(prev => prev.map(f => queue.find(q => q.id === f.id) ? { ...f, status: 'processing' } : f));

    // Process
    for (const item of queue) {
      try {
        const blob = await processImage(item.file, {
          format: targetFormat,
          quality,
          scale
        });

        setFiles(prev => prev.map(f => f.id === item.id ? {
          ...f,
          status: 'completed',
          convertedBlob: blob
        } : f));
      } catch (err: any) {
        console.error(err);
        setFiles(prev => prev.map(f => f.id === item.id ? {
          ...f,
          status: 'failed',
          error: err.message || "Unknown error"
        } : f));
      }
    }

    setIsProcessing(false);
  };

  const downloadFile = (id: string) => {
    const item = files.find(f => f.id === id);
    if (item && item.convertedBlob) {
      const ext = targetFormat.split('/')[1];
      const name = item.file.name.substring(0, item.file.name.lastIndexOf('.')) + `_converted.${ext}`;
      saveAs(item.convertedBlob, name);
    }
  };

  const downloadAll = async () => {
    const completed = files.filter(f => f.status === 'completed' && f.convertedBlob);
    if (completed.length === 0) return;

    if (completed.length === 1) {
      downloadFile(completed[0].id);
      return;
    }

    const zip = new JSZip();
    completed.forEach(item => {
      if (item.convertedBlob) {
        const ext = targetFormat.split('/')[1];
        const name = item.file.name.substring(0, item.file.name.lastIndexOf('.')) + `_converted.${ext}`;
        zip.file(name, item.convertedBlob);
      }
    });

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "converted_images.zip");
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-100 selection:bg-violet-500/30">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-violet-500/10 mb-4"
          >
            <Zap className="w-8 h-8 text-violet-400" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-4xl md:text-6xl font-black tracking-tight"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
              Antigravity
            </span> Converter
          </motion.h1>
          <p className="text-slate-400 text-lg">
            Convert, resize, and optimize your images locally. Secured & fast.
          </p>
        </div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-900/50 p-6 rounded-3xl border border-slate-800 backdrop-blur-md"
        >
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
              <Settings className="w-4 h-4" /> Output Format
            </label>
            <select
              value={targetFormat}
              onChange={(e) => setTargetFormat(e.target.value as OutputFormat)}
              className="w-full bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-violet-500 text-slate-200 outline-none hover:bg-slate-700 transition"
            >
              <option value="image/webp">WebP (Best Compression)</option>
              <option value="image/jpeg">JPEG (Standard)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400">Quality: {Math.round(quality * 100)}%</label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))}
              className="w-full accent-violet-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400">Resize: {Math.round(scale * 100)}%</label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-full accent-violet-500"
            />
          </div>
        </motion.div>

        {/* Dropzone */}
        <Dropzone onDrop={addFiles} />

        {/* Actions & List */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-semibold">Your Images ({files.length})</h2>
                <div className="flex gap-2">
                  <button
                    onClick={clearAll}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-red-900/20 hover:text-red-400 transition text-slate-400"
                  >
                    <Trash2 className="w-4 h-4" /> Clear
                  </button>
                  <button
                    onClick={downloadAll}
                    disabled={!files.some(f => f.status === 'completed')}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Archive className="w-4 h-4" /> Download All
                  </button>
                  <button
                    onClick={convertAll}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-medium transition shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                    {isProcessing ? 'Converting...' : 'Convert All'}
                  </button>
                </div>
              </div>

              <div className="grid gap-3">
                {files.map(file => (
                  <ImageCard
                    key={file.id}
                    {...file}
                    targetFormat={targetFormat}
                    onRemove={removeFile}
                    onDownload={downloadFile}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {files.length === 0 && (
          <div className="text-center text-slate-600 mt-12">
            <p>No images selected yet.</p>
          </div>
        )}

      </div>
    </div>
  );
}



export default App;
