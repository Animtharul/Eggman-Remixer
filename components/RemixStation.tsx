import React, { useState, useRef } from 'react';
import { generateRemix } from '../services/gemini';
import { Button, Card, UploadIcon, SparklesIcon } from './UIComponents';
import { AppStatus } from '../types';

const DEFAULT_PROMPT = "Dress this character as a mining worker, give him a hammer in his hand, add a smile, and place a giant egg beside him that he is going to crack. Set the scene on a sunny beach.";

const ASPECT_RATIOS = [
  { label: "Square (1:1)", value: "1:1" },
  { label: "Landscape (16:9)", value: "16:9" },
  { label: "Portrait (9:16)", value: "9:16" },
  { label: "Standard (4:3)", value: "4:3" },
  { label: "Tall (3:4)", value: "3:4" },
];

const RemixStation: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file.");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setError("File size too large. Please upload an image under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setOriginalImage(e.target.result as string);
        setMimeType(file.type);
        setStatus(AppStatus.READY);
        setResultImage(null);
        setError(null);
      }
    };
    reader.onerror = () => setError("Failed to read file.");
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!originalImage) return;

    setStatus(AppStatus.GENERATING);
    setError(null);

    try {
      const result = await generateRemix(originalImage, mimeType, prompt, aspectRatio);
      setResultImage(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during generation.");
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8">
      <div className="text-center mb-10 space-y-4">
        <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-purple-500 pb-2">
          Character Remixer
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Upload your character and use AI to give them a new outfit, props, or environment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Input Section */}
        <Card className="flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="w-2 h-8 bg-brand-500 rounded-full"></span>
              Original Image
            </h2>
            {originalImage && (
               <button 
                onClick={() => {
                  setOriginalImage(null);
                  setStatus(AppStatus.IDLE);
                  setResultImage(null);
                }}
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
               >
                 Clear
               </button>
            )}
          </div>

          <div 
            className={`
              flex-1 border-2 border-dashed rounded-xl transition-all duration-300 relative overflow-hidden group
              ${!originalImage ? 'border-gray-700 hover:border-brand-500/50 bg-dark-900/50' : 'border-transparent'}
            `}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {originalImage ? (
              <div className="relative w-full h-full flex items-center justify-center bg-black/20">
                 <img 
                  src={originalImage} 
                  alt="Original" 
                  className="max-w-full max-h-[400px] object-contain rounded-lg shadow-xl"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    Change Image
                  </Button>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 hover:text-gray-300 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="p-4 bg-dark-800 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                  <UploadIcon />
                </div>
                <p className="font-medium">Click or drop an image here</p>
                <p className="text-sm text-gray-600 mt-2">Supports JPG, PNG (Max 5MB)</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
        </Card>

        {/* Output Section */}
        <Card className="flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <span className="w-2 h-8 bg-purple-500 rounded-full"></span>
              Remixed Result
            </h2>
            {resultImage && (
              <a 
                href={resultImage} 
                download="remixed-character.png"
                className="text-sm text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download
              </a>
            )}
          </div>

          <div className="flex-1 bg-dark-900/50 rounded-xl flex items-center justify-center overflow-hidden relative border border-gray-800">
             {status === AppStatus.GENERATING ? (
               <div className="flex flex-col items-center space-y-4 text-brand-500 animate-pulse">
                 <div className="w-16 h-16 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></div>
                 <p className="text-gray-400 font-medium">Crafting pixels...</p>
               </div>
             ) : resultImage ? (
               <img 
                src={resultImage} 
                alt="Remixed Result" 
                className="max-w-full max-h-[400px] object-contain rounded-lg shadow-2xl animate-in fade-in zoom-in duration-500"
               />
             ) : (
               <div className="text-center text-gray-600">
                 <div className="inline-block p-4 bg-dark-800 rounded-full mb-3 opacity-50">
                    <SparklesIcon />
                 </div>
                 <p>Your masterpiece will appear here</p>
               </div>
             )}
          </div>
        </Card>
      </div>

      {/* Controls */}
      <div className="max-w-3xl mx-auto">
        <Card className="space-y-6">
          {/* Prompt Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              Describe how you want to change the image
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., Turn him into a cyborg in a neon city..."
                className="w-full bg-dark-900 border border-gray-700 rounded-xl p-4 text-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none resize-none min-h-[100px] transition-all"
                disabled={status === AppStatus.GENERATING}
              />
              {prompt === DEFAULT_PROMPT && (
                <div className="absolute top-2 right-2">
                  <span className="text-xs bg-brand-900/50 text-brand-300 px-2 py-1 rounded border border-brand-500/30">
                    Default Prompt
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Aspect Ratio Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              Output Aspect Ratio
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.value}
                  onClick={() => setAspectRatio(ratio.value)}
                  disabled={status === AppStatus.GENERATING}
                  className={`
                    px-3 py-2.5 rounded-xl text-sm font-medium transition-all border flex items-center justify-center
                    ${
                      aspectRatio === ratio.value
                        ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-900/20 ring-1 ring-brand-400/50'
                        : 'bg-dark-900 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-200 hover:bg-dark-800'
                    }
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Error Display */}
          {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Action Button */}
          <div className="flex justify-end pt-2">
            <Button 
              onClick={handleGenerate} 
              disabled={!originalImage || !prompt.trim()}
              isLoading={status === AppStatus.GENERATING}
              className="w-full md:w-auto text-lg"
            >
              <SparklesIcon />
              Generate Remix
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RemixStation;