'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import ThemeSwitcher from '@/components/ui/ThemeSwitcher';
import FileUploader from '@/components/ui/FileUploader';
import { useTheme } from '@/lib/themes/theme-context';

export default function Home() {
  const { theme } = useTheme();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyField, setShowApiKeyField] = useState(false);
  
  const handleFileSelect = async (file: File) => {
    if (!apiKey && !showApiKeyField) {
      setShowApiKeyField(true);
      return;
    }
    
    if (!apiKey) {
      alert('Please enter your Claude API key to proceed');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Create a FormData object to send the file
      const formData = new FormData();
      formData.append('file', file);
      
      // Upload the file
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || 'Failed to upload file');
      }
      
      const uploadData = await uploadResponse.json();
      
      // Process the PDF content
      const processResponse = await fetch('/api/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: uploadData.data.text,
          apiKey,
        }),
      });
      
      if (!processResponse.ok) {
        const errorData = await processResponse.json();
        throw new Error(errorData.error || 'Failed to process file');
      }
      
      const processData = await processResponse.json();
      
      // Store the results in sessionStorage (for demo purposes)
      // In a real application, you would store this in a database
      sessionStorage.setItem('pdfText', uploadData.data.text);
      sessionStorage.setItem('pdfMetadata', JSON.stringify(uploadData.data.info));
      sessionStorage.setItem('processedData', JSON.stringify(processData.data));
      sessionStorage.setItem('apiKey', apiKey);
      
      // Navigate to the results page
      router.push('/results');
      
    } catch (error) {
      console.error('Error processing file:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsProcessing(false);
    }
  };
  
  return (
    <main className="flex min-h-screen flex-col items-center justify-between">
      {/* Header */}
      <header className="w-full py-4 px-4 flex justify-between items-center z-10">
        <div className="flex items-center">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center mr-2"
            style={{ 
              background: theme.gradients.primary,
              boxShadow: `0 0 20px ${theme.colors.primary}50`
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3L18 7.5V16.5L12 21L6 16.5V7.5L12 3Z" fill={theme.colors.background} stroke={theme.colors.background} strokeWidth="1.5" />
              <path d="M12 8L14 9.5V14L12 16L10 14V9.5L12 8Z" fill={theme.colors.primary} />
            </svg>
          </div>
          <h1 className="text-2xl font-bold gradient-text">Xalamander</h1>
        </div>
        <ThemeSwitcher />
      </header>
      
      {/* Hero section */}
      <section className="w-full flex flex-col items-center justify-center text-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-4 gradient-text leading-tight">
            Transform Complex Documents Into Beautiful Insights
          </h1>
          <p className="text-lg mb-6 opacity-80">
            Upload your PDF and Xalamander will distill the key information into clear, 
            insightful visualizations that tell the story behind your data.
          </p>
          
          <div className="max-w-lg mx-auto">
            {showApiKeyField ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <label className="block text-left mb-2 opacity-80">
                  Claude API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your Claude API key"
                  className="w-full p-3 border focus:outline-none focus:ring-2 focus:ring-opacity-50"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${theme.colors.card} 90%, transparent)`,
                    borderColor: theme.colors.border,
                    borderRadius: 'var(--border-radius-lg)'
                  }}
                />
                <p className="text-xs mt-2 opacity-70 text-left">
                  Your API key is required to use Claude for document analysis. 
                  The key is only stored in your browser's session storage.
                </p>
              </motion.div>
            ) : null}
            
            <FileUploader onFileSelect={handleFileSelect} isProcessing={isProcessing} />
          </div>
        </motion.div>
      </section>
      
      {/* Features section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="w-full px-4 py-10"
        style={{
          backgroundColor: `color-mix(in srgb, ${theme.colors.card} 25%, transparent)`,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center gradient-text">
            Amphibious Information Distillation
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card-gradient p-4">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                style={{ 
                  background: `color-mix(in srgb, ${theme.colors.primary} 15%, transparent)`,
                  boxShadow: `0 0 12px ${theme.colors.primary}30`
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={theme.colors.primary} className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-1">Text Analysis</h3>
              <p className="text-sm opacity-80">
                Like a salamander in water, Xalamander extracts and analyzes text from PDFs with ease, 
                identifying key topics and insights.
              </p>
            </div>
            
            <div className="card-gradient p-4">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                style={{ 
                  background: `color-mix(in srgb, ${theme.colors.secondary} 15%, transparent)`,
                  boxShadow: `0 0 12px ${theme.colors.secondary}30`
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={theme.colors.secondary} className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-1">Data Visualization</h3>
              <p className="text-sm opacity-80">
                Like a salamander on land, Xalamander transforms raw data into stunning visualizations 
                that tell a compelling story.
              </p>
            </div>
            
            <div className="card-gradient p-4">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                style={{ 
                  background: `color-mix(in srgb, ${theme.colors.accent} 15%, transparent)`,
                  boxShadow: `0 0 12px ${theme.colors.accent}30`
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={theme.colors.accent} className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-1">Intelligent Summaries</h3>
              <p className="text-sm opacity-80">
                Xalamander brings together the best of both worlds, combining textual insights and visualizations 
                to create executive-level summaries.
              </p>
            </div>
          </div>
        </div>
      </motion.section>
      
      {/* Footer */}
      <footer className="w-full py-4 px-4 text-center opacity-70 text-sm">
        <p>© {new Date().getFullYear()} Xala AI. All rights reserved.</p>
      </footer>
      
      {/* Background gradient */}
      <div 
        className="fixed top-0 right-0 w-1/4 h-1/4 rounded-full blur-3xl opacity-15 -z-10"
        style={{ background: theme.gradients.primary }}
      />
      <div 
        className="fixed bottom-0 left-0 w-1/4 h-1/4 rounded-full blur-3xl opacity-15 -z-10"
        style={{ background: theme.gradients.secondary }}
      />
    </main>
  );
} 