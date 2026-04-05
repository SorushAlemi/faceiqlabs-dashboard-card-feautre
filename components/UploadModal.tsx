'use client';

import { useRef } from 'react';

export function UploadModal({
  isDragging,
  isAnalyzing,
  onClose,
  onDragStateChange,
  onUpload,
}: {
  isDragging: boolean;
  isAnalyzing: boolean;
  onClose: () => void;
  onDragStateChange: (dragging: boolean) => void;
  onUpload: (file: File) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <div
        className="fixed inset-0 z-40 overlay-enter"
        style={{
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(4px)',
        }}
        onClick={() => {
          if (!isAnalyzing) onClose();
        }}
      />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center modal-enter"
        onClick={() => {
          if (!isAnalyzing) onClose();
        }}
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            onDragStateChange(true);
          }}
          onDragLeave={() => onDragStateChange(false)}
          onDrop={(e) => {
            e.preventDefault();
            onDragStateChange(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onUpload(f);
          }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: isDragging ? '#fefce8' : '#f5f5f5',
            border: isDragging
              ? '2px dashed #C9A227'
              : '1px solid rgba(255,255,255,0.85)',
            boxShadow: isDragging
              ? '0 8px 40px rgba(201,162,39,0.2), 0 0 0 4px rgba(201,162,39,0.1)'
              : '0 8px 40px rgba(0,0,0,0.18), 0 2px 12px rgba(0,0,0,0.08)',
            borderRadius: '2rem',
            width: '420px',
            padding: '44px 36px',
            transition: 'all 0.25s ease',
            transform: isDragging ? 'scale(1.02)' : 'scale(1)',
          }}
          className="flex flex-col items-center gap-6"
        >
          {isAnalyzing ? (
            <>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-zinc-100">
                <div
                  className="h-8 w-8 rounded-full border-2 border-zinc-200 animate-spin"
                  style={{ borderTopColor: '#C9A227' }}
                />
              </div>
              <div className="text-center">
                <p className="text-xl font-semibold text-zinc-900">
                  Analyzing changes...
                </p>
                <p className="text-base text-zinc-500 mt-2">
                  Comparing with your previous scans
                </p>
              </div>
            </>
          ) : (
            <>
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm border transition-all duration-250"
                style={{
                  background: isDragging ? '#fef9c3' : '#ffffff',
                  borderColor: isDragging
                    ? '#C9A227'
                    : 'rgba(244,244,245,1)',
                }}
              >
                <svg
                  className="h-8 w-8 transition-transform duration-250"
                  style={{
                    color: '#C9A227',
                    transform: isDragging
                      ? 'translateY(-4px)'
                      : 'translateY(0)',
                  }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                  />
                </svg>
              </div>

              <div className="text-center">
                <p
                  className="text-xl font-semibold transition-colors duration-250"
                  style={{ color: isDragging ? '#92400e' : '#18181b' }}
                >
                  {isDragging ? 'Drop your image here' : 'Upload a new scan'}
                </p>
                <p className="text-base text-zinc-500 mt-2">
                  Drag and drop your image here, or browse to select a file
                  from your device.
                </p>
              </div>

              <p className="text-sm text-zinc-400">
                Supported formats: PNG, JPEG, JPG, WEBP
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f);
                  e.target.value = '';
                }}
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-base font-semibold bg-white border border-zinc-200 rounded-xl px-8 py-3 hover:bg-zinc-50 hover:border-zinc-300 hover:shadow-sm active:scale-95 transition-all duration-200 cursor-pointer"
                style={{ color: '#C9A227' }}
              >
                Browse Files
              </button>

              <button
                onClick={onClose}
                className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
