import { NextRequest, NextResponse } from 'next/server';
import { extractSections, detectTables, extractNumericalData } from '@/lib/utils/pdf-utils';
import { analyzeTopics, TopicAnalysisResult, initializeClaudeClient } from '@/lib/utils/claude-utils';

export const maxDuration = 60; // Set max duration to 60 seconds

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, apiKey } = body;
    
    if (!text) {
      return NextResponse.json(
        { error: 'No text provided' }, 
        { status: 400 }
      );
    }
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required' }, 
        { status: 400 }
      );
    }
    
    // Initialize Claude client with the provided API key
    initializeClaudeClient(apiKey);
    
    // Extract sections from the text
    const sections = extractSections(text);
    
    // Detect tables that might have useful data
    const tables = detectTables(text);
    
    // Extract numerical data that might be used for visualizations
    const numericalData = extractNumericalData(text);
    
    // Use Claude to analyze the text and extract topics
    const topicAnalysis: TopicAnalysisResult = await analyzeTopics(text);
    
    // Return the processed data
    return NextResponse.json({
      status: 'success',
      data: {
        sections,
        tables,
        numericalData,
        topicAnalysis
      }
    });
    
  } catch (error) {
    console.error('Error processing text:', error);
    return NextResponse.json(
      { error: 'Failed to process the text' }, 
      { status: 500 }
    );
  }
} 