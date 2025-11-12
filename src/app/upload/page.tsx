'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, File, X, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { useToast } from '@/hooks/use-toast';
import { analyzeUploadedMusic } from '@/ai/flows/analyze-uploaded-music';
import { Progress } from '@/components/ui/progress';

type FileUploadState = 'idle' | 'uploading' | 'analyzing' | 'error';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<FileUploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [isDragActive, setIsDragActive] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      const selectedFile = files[0];
      if (!['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/mp3'].includes(selectedFile.type)) {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload an MP3, WAV, or FLAC file.',
          variant: 'destructive',
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
    handleFileSelect(event.dataTransfer.files);
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isProcessing) setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleBrowseClick = () => {
    if (!isProcessing) {
      document.getElementById('file-input')?.click();
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentLoaded = Math.round((event.loaded / event.total) * 100);
        setProgress(percentLoaded);
      }
    };

    reader.onload = async () => {
      setStatus('analyzing');
      setProgress(100);
      try {
        const musicDataUri = reader.result as string;
        const analysisResult = await analyzeUploadedMusic({ musicDataUri });

        localStorage.setItem('analysisResult', JSON.stringify(analysisResult));

        router.push('/analysis-results');
      } catch (error) {
        console.error('Analysis failed:', error);
        toast({
          title: 'Analysis Failed',
          description: 'Something went wrong while analyzing your music. Please try again.',
          variant: 'destructive',
        });
        setStatus('error');
      }
    };

    reader.onerror = () => {
      console.error('File reading failed');
      toast({
        title: 'File Read Error',
        description: 'Could not read the selected file. Please try again.',
        variant: 'destructive',
      });
      setStatus('error');
    };
  };

  const removeFile = () => {
    setFile(null);
    setStatus('idle');
    setProgress(0);
  };

  const isProcessing = status === 'uploading' || status === 'analyzing';

  return (
    <div className="flex-1">
      <Header title="Upload Music" />
      <main className="container mx-auto max-w-4xl py-12 px-4 md:px-6">
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">
              Upload Your Track
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-muted-foreground md:text-xl/relaxed">
              Drag & drop your music file or browse to upload. Supported formats: MP3, WAV.
            </p>
          </div>

          {!file ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={handleBrowseClick}
              className={`relative flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
                isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
              }`}
            >
              <input
                id="file-input"
                type="file"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
                accept="audio/mpeg,audio/wav,audio/flac,audio/mp3"
                disabled={isProcessing}
              />
              <UploadCloud className="h-16 w-16 text-muted-foreground" />
              <p className="mt-4 text-lg font-semibold text-foreground">
                {isDragActive ? 'Drop your file here' : 'Drag & drop or click to upload'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your file is analyzed securely by our AI system.
              </p>
            </div>
          ) : (
            <div className="w-full space-y-4 rounded-lg border bg-card p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <File className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-semibold">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{Math.round(file.size / 1024)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={removeFile} disabled={isProcessing}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              {isProcessing && (
                <div className="space-y-2">
                  <Progress value={status === 'analyzing' ? 100 : progress} className="w-full" />
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{status === 'uploading' ? 'Uploading...' : 'Analyzing your sound...'}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={handleUpload}
              disabled={!file || isProcessing}
              className="font-semibold"
            >
              {isProcessing ? 'Processing...' : 'Analyze My Music'}
              {isProcessing && <Loader2 className="ml-2 h-5 w-5 animate-spin" />}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
