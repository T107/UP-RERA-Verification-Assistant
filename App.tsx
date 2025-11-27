import React, { useState, useCallback } from 'react';
import { VerificationStatus } from './types';
import { extractReraNumber } from './services/geminiService';
import FileUpload from './components/FileUpload';
import ResultCard from './components/ResultCard';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<VerificationStatus>(VerificationStatus.Idle);
  const [resultText, setResultText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setImageFile(null);
    if(imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageUrl(null);
    setStatus(VerificationStatus.Idle);
    setResultText('');
    setError(null);
  }, [imageUrl]);

  const handleFileChange = useCallback(async (file: File | null) => {
    resetState();
    if (!file) {
      return;
    }
    
    if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file (PNG, JPG, etc.).');
        setStatus(VerificationStatus.Error);
        return;
    }

    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setStatus(VerificationStatus.Scanning);
    setError(null);

    try {
      const extractedNumber = await extractReraNumber(file);

      if (extractedNumber === 'NOT_FOUND') {
        setStatus(VerificationStatus.NotFound);
        setResultText('UP RERA number not found in the image');
      } else {
        setStatus(VerificationStatus.Extracted);
        setResultText(extractedNumber);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while processing the image. Please check your API key and try again.');
      setStatus(VerificationStatus.Error);
    }
  }, [resetState]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            UP-RERA Verification Assistant
          </h1>
          <p className="text-slate-600 mt-2 text-lg">
            Upload a document image to automatically extract its UP-RERA number.
          </p>
        </header>

        <main className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-slate-200">
          <FileUpload onFileChange={handleFileChange} imageUrl={imageUrl} onReset={resetState}/>
          <ResultCard status={status} resultText={resultText} error={error} />
        </main>
        
        <footer className="text-center mt-8 text-slate-500 text-sm">
            <p>&copy; {new Date().getFullYear()} UP-RERA Verification Assistant. For demonstration purposes only.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;