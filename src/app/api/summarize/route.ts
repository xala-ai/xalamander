import { NextRequest, NextResponse } from 'next/server';
import { 
  generateSummary, 
  generateFinalSummary, 
  Topic, 
  initializeClaudeClient
} from '@/lib/utils/claude-utils';

export const maxDuration = 60; // Set max duration to 60 seconds

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, topics, visualizations, apiKey } = body;
    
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
    
    // Generate an initial summary
    const initialSummary = await generateSummary(text);
    
    // Generate the final executive summary
    const finalSummary = await generateFinalSummary(
      initialSummary,
      topics as Topic[],
      visualizations
    );
    
    // Return the summaries
    return NextResponse.json({
      status: 'success',
      data: {
        initialSummary,
        finalSummary
      }
    });
    
  } catch (error) {
    console.error('Error generating summary:', error);
    return NextResponse.json(
      { error: 'Failed to generate summary' }, 
      { status: 500 }
    );
  }
} 