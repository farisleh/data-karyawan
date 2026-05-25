import { createFileRoute } from '@tanstack/react-router';
import { useState, useRef } from 'react';
import { ocrApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Upload, ImageIcon } from 'lucide-react';

export const Route = createFileRoute('/ocr')({
  component: OcrPage,
});

interface OcrResult {
  plate_text: string;
  confidence: number;
  provider: string;
  processing_ms: number;
}

function OcrPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<OcrResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSubmit() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await ocrApi.plate(file);
      setResult(data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'OCR request failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Car Plate OCR</h2>

      <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
        {/* Upload area */}
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-blue-400 transition-colors"
          onClick={() => inputRef.current?.click()}
        >
          {preview ? (
            <img src={preview} alt="plate preview" className="max-h-48 rounded object-contain" />
          ) : (
            <>
              <ImageIcon className="h-12 w-12 text-gray-300" />
              <p className="text-gray-500 text-sm">Click to upload a car plate image (jpg/png, max 5MB)</p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {file && (
          <p className="text-sm text-gray-500 truncate">{file.name}</p>
        )}

        <Button
          onClick={handleSubmit}
          disabled={!file || loading}
          className="w-full"
        >
          <Upload className="h-4 w-4 mr-2" />
          {loading ? 'Processing...' : 'Recognize Plate'}
        </Button>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-green-50 border border-green-200 rounded p-4 space-y-2">
            <div className="text-2xl font-bold text-center text-green-800 tracking-widest">
              {result.plate_text}
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 text-center">
              <div>
                <div className="font-medium">Confidence</div>
                <div>{(result.confidence * 100).toFixed(0)}%</div>
              </div>
              <div>
                <div className="font-medium">Provider</div>
                <div>{result.provider}</div>
              </div>
              <div>
                <div className="font-medium">Time</div>
                <div>{result.processing_ms}ms</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
