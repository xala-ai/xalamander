'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import ThemeSwitcher from '@/components/ui/ThemeSwitcher';
import D3Visualization from '@/components/visualizations/D3Visualization';
import { useTheme } from '@/lib/themes/theme-context';
import { TopicAnalysisResult, Topic } from '@/lib/utils/claude-utils';
import { VisualizationType } from '@/lib/utils/visualization-utils';
import { generateVisualizationContext } from '@/lib/utils/claude-utils';

interface Visualization {
  id: string;
  title: string;
  type: VisualizationType;
  data: any[];
  context?: string;
  topic: Topic;
  isAugmented: boolean;
}

export default function Results() {
  const { theme } = useTheme();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState('');
  const [processedData, setProcessedData] = useState<any | null>(null);
  const [visualizations, setVisualizations] = useState<Visualization[]>([]);
  const [activeTab, setActiveTab] = useState('summary');
  const [finalSummary, setFinalSummary] = useState('');
  const [apiKey, setApiKey] = useState('');
  
  useEffect(() => {
    // Check if we have the processed data in session storage
    const pdfText = sessionStorage.getItem('pdfText');
    const processedDataStr = sessionStorage.getItem('processedData');
    const apiKeyFromStorage = sessionStorage.getItem('apiKey');
    
    if (!pdfText || !processedDataStr || !apiKeyFromStorage) {
      // If not, redirect back to the home page
      router.push('/');
      return;
    }
    
    // Parse the processed data
    const parsedData = JSON.parse(processedDataStr);
    setProcessedData(parsedData);
    setApiKey(apiKeyFromStorage);
    
    // Extract the initial summary
    if (parsedData.topicAnalysis && parsedData.topicAnalysis.summary) {
      setSummary(parsedData.topicAnalysis.summary);
    }
    
    // Process the topics to create visualizations
    processTopics(parsedData.topicAnalysis, apiKeyFromStorage);
    
  }, [router]);
  
  const processTopics = async (topicAnalysis: TopicAnalysisResult, apiKey: string) => {
    if (!topicAnalysis || !topicAnalysis.topics) {
      setIsLoading(false);
      return;
    }
    
    try {
      // Filter topics that have numerical data
      const visualizableTopics = topicAnalysis.topics.filter(topic => 
        topic.hasNumericalData || topic.suggestedVisualization
      );
      
      // Create visualizations for each topic
      const newVisualizations: Visualization[] = [];
      
      for (const topic of visualizableTopics) {
        // Generate mock data if not available
        const mockData = generateMockDataForTopic(topic);
        
        // Determine if we should augment the data
        const shouldAugment = topic.needsDataAugmentation;
        
        // Generate the visualization configuration
        try {
          const response = await fetch('/api/visualize', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              topic,
              data: mockData,
              shouldAugment,
            }),
          });
          
          if (response.ok) {
            const result = await response.json();
            
            if (result.status === 'success') {
              const vizData = result.data;
              
              // Generate context for the visualization
              const context = await generateVisualizationContext(
                topic,
                vizData.data,
                vizData.isAugmented
              );
              
              newVisualizations.push({
                id: `viz-${newVisualizations.length}`,
                title: topic.name,
                type: vizData.type as VisualizationType,
                data: vizData.data,
                context,
                topic,
                isAugmented: vizData.isAugmented,
              });
            }
          }
        } catch (error) {
          console.error('Error generating visualization:', error);
        }
      }
      
      setVisualizations(newVisualizations);
      
      // Generate the final summary
      try {
        const response = await fetch('/api/summarize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: sessionStorage.getItem('pdfText'),
            topics: visualizableTopics,
            visualizations: newVisualizations,
            apiKey,
          }),
        });
        
        if (response.ok) {
          const result = await response.json();
          
          if (result.status === 'success') {
            setFinalSummary(result.data.finalSummary);
          }
        }
      } catch (error) {
        console.error('Error generating final summary:', error);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error processing topics:', error);
      setIsLoading(false);
    }
  };
  
  // Generate mock data for visualization based on topic
  const generateMockDataForTopic = (topic: Topic): any[] => {
    const mockData: any[] = [];
    
    // Different data structures for different visualization types
    if (topic.suggestedVisualization?.includes('bar') || 
        topic.suggestedVisualization?.includes('pie')) {
      // Category-based data
      const categories = topic.keywords.slice(0, 5);
      categories.forEach(category => {
        mockData.push({
          category,
          value: Math.floor(Math.random() * 90) + 10,
        });
      });
    } else if (topic.suggestedVisualization?.includes('line')) {
      // Time series data
      const years = ['2018', '2019', '2020', '2021', '2022'];
      years.forEach(year => {
        mockData.push({
          year,
          value: Math.floor(Math.random() * 90) + 10,
        });
      });
    } else if (topic.suggestedVisualization?.includes('scatter')) {
      // Correlation data
      for (let i = 0; i < 10; i++) {
        mockData.push({
          x: Math.floor(Math.random() * 100),
          y: Math.floor(Math.random() * 100),
        });
      }
    } else {
      // Default to simple category data
      const categories = ['Category A', 'Category B', 'Category C', 'Category D'];
      categories.forEach(category => {
        mockData.push({
          category,
          value: Math.floor(Math.random() * 90) + 10,
        });
      });
    }
    
    return mockData;
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="w-full py-6 px-8 flex justify-between items-center z-10">
        <div className="flex items-center cursor-pointer" onClick={() => router.push('/')}>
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
      
      {/* Main content */}
      <main className="flex-1 px-6 py-8 max-w-7xl mx-auto w-full">
        {isLoading ? (
          <div className="w-full h-64 flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mb-4"
                 style={{ borderColor: `${theme.colors.primary} transparent transparent transparent` }} />
            <p className="text-lg font-medium">Analyzing document and generating visualizations...</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex border-b mb-8"
                 style={{ borderColor: theme.colors.border }}>
              <button 
                className={`px-4 py-2 font-medium ${activeTab === 'summary' ? 'border-b-2 gradient-text' : 'opacity-70'}`}
                style={{ borderColor: activeTab === 'summary' ? theme.colors.primary : 'transparent' }}
                onClick={() => setActiveTab('summary')}
              >
                Executive Summary
              </button>
              <button 
                className={`px-4 py-2 font-medium ${activeTab === 'visualizations' ? 'border-b-2 gradient-text' : 'opacity-70'}`}
                style={{ borderColor: activeTab === 'visualizations' ? theme.colors.primary : 'transparent' }}
                onClick={() => setActiveTab('visualizations')}
              >
                Visualizations
              </button>
              <button 
                className={`px-4 py-2 font-medium ${activeTab === 'details' ? 'border-b-2 gradient-text' : 'opacity-70'}`}
                style={{ borderColor: activeTab === 'details' ? theme.colors.primary : 'transparent' }}
                onClick={() => setActiveTab('details')}
              >
                Document Details
              </button>
            </div>
            
            {/* Tab content */}
            {activeTab === 'summary' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="card mb-8">
                  <h2 className="text-2xl font-bold mb-4 gradient-text">Executive Summary</h2>
                  <div 
                    className="prose max-w-none"
                    style={{ color: theme.colors.foreground }}
                    dangerouslySetInnerHTML={{ __html: finalSummary.replace(/\n/g, '<br />') }}
                  />
                </div>
                
                {/* Featured visualizations */}
                {visualizations.length > 0 && (
                  <div className="mt-12">
                    <h3 className="text-xl font-bold mb-6">Key Insights</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {visualizations.slice(0, 2).map(viz => (
                        <div key={viz.id} className="card">
                          <D3Visualization
                            type={viz.type}
                            data={viz.data}
                            title={viz.title}
                            isAugmented={viz.isAugmented}
                            context={viz.context}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
            
            {activeTab === 'visualizations' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <h2 className="text-2xl font-bold mb-6 gradient-text">Data Visualizations</h2>
                
                {visualizations.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {visualizations.map(viz => (
                      <div key={viz.id} className="card">
                        <D3Visualization
                          type={viz.type}
                          data={viz.data}
                          title={viz.title}
                          isAugmented={viz.isAugmented}
                          context={viz.context}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card p-8 text-center">
                    <p className="opacity-70">No visualizable data found in this document.</p>
                  </div>
                )}
              </motion.div>
            )}
            
            {activeTab === 'details' && processedData && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <h2 className="text-2xl font-bold mb-6 gradient-text">Document Analysis</h2>
                
                <div className="card mb-8">
                  <h3 className="text-xl font-bold mb-4">Document Summary</h3>
                  <p className="whitespace-pre-line">{summary}</p>
                </div>
                
                {processedData.topicAnalysis && processedData.topicAnalysis.topics && (
                  <div className="card mb-8">
                    <h3 className="text-xl font-bold mb-4">Key Topics</h3>
                    <div className="space-y-4">
                      {processedData.topicAnalysis.topics.map((topic: Topic, index: number) => (
                        <div 
                          key={index} 
                          className="p-4"
                          style={{ 
                            backgroundColor: `color-mix(in srgb, ${theme.colors.card} 50%, transparent)`,
                            borderRadius: 'var(--border-radius-lg)'
                          }}
                        >
                          <h4 className="text-lg font-medium mb-1">{topic.name}</h4>
                          <p className="text-sm opacity-80 mb-2">{topic.description}</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {topic.keywords.map((keyword, kIndex) => (
                              <span 
                                key={kIndex} 
                                className="px-2 py-1 rounded-full text-xs"
                                style={{ 
                                  backgroundColor: `color-mix(in srgb, ${theme.colors.primary} 15%, transparent)`,
                                  border: `1px solid ${theme.colors.primary}30`
                                }}
                              >
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {processedData.sections && Object.keys(processedData.sections).length > 0 && (
                  <div className="card">
                    <h3 className="text-xl font-bold mb-4">Document Structure</h3>
                    <div className="space-y-4">
                      {Object.entries(processedData.sections).map(([sectionTitle, content]: [string, any], index) => (
                        <div key={index} className="mb-4">
                          <h4 className="text-lg font-medium mb-2">{sectionTitle}</h4>
                          <p className="text-sm opacity-80">
                            {typeof content === 'string' 
                              ? (content.length > 200 ? content.substring(0, 200) + '...' : content)
                              : 'Content not available'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
      </main>
      
      {/* Footer */}
      <footer className="w-full py-8 px-6 text-center opacity-70">
        <p>© {new Date().getFullYear()} Xala AI. All rights reserved.</p>
      </footer>
      
      {/* Background gradient */}
      <div 
        className="fixed top-0 right-0 w-1/3 h-1/3 rounded-full blur-3xl opacity-20 -z-10"
        style={{ background: theme.gradients.primary }}
      />
      <div 
        className="fixed bottom-0 left-0 w-1/3 h-1/3 rounded-full blur-3xl opacity-20 -z-10"
        style={{ background: theme.gradients.secondary }}
      />
    </div>
  );
} 