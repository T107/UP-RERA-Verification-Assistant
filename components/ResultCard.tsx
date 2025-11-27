import React, { useState } from 'react';
import { VerificationStatus } from '../types';
import Spinner from './Spinner';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';


interface ResultCardProps {
  status: VerificationStatus;
  resultText: string;
  error: string | null;
}

const StatusIndicator: React.FC<{ status: VerificationStatus }> = ({ status }) => {
  switch (status) {
    case VerificationStatus.Scanning:
      return (
        <div className="flex items-center space-x-3">
          <Spinner />
          <span className="text-lg font-medium text-slate-700 capitalize">Scanning...</span>
        </div>
      );
    case VerificationStatus.Extracted:
       return (
        <div className="flex items-center space-x-3 text-green-600">
          <CheckIcon className="w-7 h-7" />
          <span className="text-lg font-medium">Number Extracted</span>
        </div>
      );
    case VerificationStatus.NotFound:
    case VerificationStatus.Error:
       return (
        <div className="flex items-center space-x-3 text-red-600">
          <XIcon className="w-7 h-7" />
          <span className="text-lg font-medium">Process Failed</span>
        </div>
      );
    default:
      return null;
  }
};


const ResultCard: React.FC<ResultCardProps> = ({ status, resultText, error }) => {
  const [copied, setCopied] = useState(false);

  if (status === VerificationStatus.Idle) {
    return null;
  }

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(resultText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    });
  };

  const handleVerifyRedirect = () => {
    window.open('https://www.up-rera.in/verify', '_blank', 'noopener,noreferrer');
  };


  return (
    <div className="mt-6 w-full p-6 bg-slate-50 border border-slate-200 rounded-lg">
      <div className="flex justify-center mb-6">
        <StatusIndicator status={status} />
      </div>
      
      {status === VerificationStatus.Extracted && (
        <div className="text-center">
            <p className="text-slate-600 mb-4">We found the following UP-RERA number in your document:</p>
            <div className="relative bg-white p-4 rounded-md border border-slate-200 mb-6 flex items-center justify-center">
                <pre className="text-lg sm:text-xl font-bold text-slate-800 font-mono tracking-wider">
                    {resultText}
                </pre>
                <button 
                  onClick={handleCopyToClipboard} 
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors p-1"
                  aria-label="Copy number"
                >
                  {copied ? <CheckIcon className="w-5 h-5 text-green-500"/> : <ClipboardIcon className="w-5 h-5"/>}
                </button>
            </div>
            <button
                onClick={handleVerifyRedirect}
                className="bg-indigo-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm w-full sm:w-auto"
            >
                Proceed to UP-RERA Website
            </button>
             <p className="text-xs text-slate-500 mt-3">You will need to manually enter the number and captcha on the official website.</p>
        </div>
      )}


      {status === VerificationStatus.NotFound && (
        <pre className="text-center text-sm text-slate-700 bg-white p-4 rounded-md border border-slate-200 whitespace-pre-wrap font-mono">
          {resultText}
        </pre>
      )}

      {status === VerificationStatus.Error && (
        <div className="text-center text-sm text-red-700 bg-red-100 p-4 rounded-md border border-red-200">
            {error}
        </div>
      )}
    </div>
  );
};

export default ResultCard;