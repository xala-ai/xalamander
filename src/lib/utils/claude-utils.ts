import { Anthropic } from '@anthropic-ai/sdk';

// Initialize Anthropic client - to be replaced with your API key in production
// In production, this should be loaded from environment variables
let anthropic: Anthropic | null = null;

export interface TopicAnalysisResult {
  topics: Topic[];
  mainThemes: string[];
  summary: string;
}

export interface Topic {
  name: string;
  description: string;
  relevance: number; // 0-1 score
  keywords: string[];
  hasNumericalData: boolean;
  suggestedVisualization?: string;
  dataPoints?: any[]; // This will be populated after data extraction
  needsDataAugmentation: boolean;
}

/**
 * Initialize the Anthropic client with API key
 */
export function initializeClaudeClient(apiKey: string) {
  anthropic = new Anthropic({
    apiKey: apiKey,
  });
}

/**
 * Check if the Claude client is initialized
 */
export function isClaudeInitialized(): boolean {
  return anthropic !== null;
}

/**
 * Generate a concise summary of the document
 */
export async function generateSummary(text: string, maxLength: number = 500): Promise<string> {
  if (!anthropic) {
    throw new Error('Claude client not initialized');
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 1024,
      temperature: 0.3,
      system: "You are an expert at summarizing documents concisely and accurately, preserving the most important information.",
      messages: [
        {
          role: 'user',
          content: `Please provide a concise summary of the following document. 
          The summary should be clear, informative, and capture the main points.
          Keep it under ${maxLength} characters.
          
          Document:
          ${text.slice(0, 25000)}`
        }
      ]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Error generating summary with Claude:', error);
    throw new Error('Failed to generate summary');
  }
}

/**
 * Analyze the document to identify key topics and themes
 */
export async function analyzeTopics(text: string): Promise<TopicAnalysisResult> {
  if (!anthropic) {
    throw new Error('Claude client not initialized');
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 4000,
      temperature: 0.2,
      system: `You are an expert at analyzing documents and identifying key topics and themes.
      You excel at determining which topics would benefit from data visualization.`,
      messages: [
        {
          role: 'user',
          content: `Analyze the following document and identify:
          1. Key topics present in the document
          2. Main themes
          3. A brief summary
          
          For each topic, please provide:
          - Topic name
          - Brief description
          - Relevance score (0-1)
          - Associated keywords
          - Whether it contains numerical data that could be visualized
          - A suggested visualization type (if applicable)
          - Whether external data would enhance the understanding of this topic
          
          Format your response as a JSON object.
          
          Document:
          ${text.slice(0, 30000)}`
        }
      ]
    });

    // Extract JSON from response
    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/```json([\s\S]*?)```/) || 
                       responseText.match(/{[\s\S]*}/) ||
                       null;
                       
    if (!jsonMatch) {
      throw new Error('Failed to parse JSON response from Claude');
    }
    
    const jsonStr = jsonMatch[1] || jsonMatch[0];
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Error analyzing topics with Claude:', error);
    throw new Error('Failed to analyze topics');
  }
}

/**
 * Generate descriptions for visualization context
 */
export async function generateVisualizationContext(
  topic: Topic, 
  data: any[],
  isAugmented: boolean
): Promise<string> {
  if (!anthropic) {
    throw new Error('Claude client not initialized');
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 1024,
      temperature: 0.3,
      system: "You are an expert at explaining data visualizations in a clear, concise, and informative way.",
      messages: [
        {
          role: 'user',
          content: `Write a brief context paragraph for a visualization about "${topic.name}".
          This text will appear alongside the visualization to help explain what the reader is seeing and its significance.
          
          The data being visualized is: ${JSON.stringify(data)}
          ${isAugmented ? "Note: This visualization includes supplementary data from external sources to provide more context." : ""}
          
          Keep your response under 150 words and focus on insights rather than just describing the chart.`
        }
      ]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Error generating visualization context with Claude:', error);
    throw new Error('Failed to generate visualization context');
  }
}

/**
 * Generate the final executive summary report
 */
export async function generateFinalSummary(
  originalSummary: string, 
  topics: Topic[], 
  visualizations: any[]
): Promise<string> {
  if (!anthropic) {
    throw new Error('Claude client not initialized');
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620',
      max_tokens: 2048,
      temperature: 0.4,
      system: "You are an expert at crafting executive summaries that combine text and data insights into a cohesive narrative.",
      messages: [
        {
          role: 'user',
          content: `Create a final executive summary that ties together the document summary and insights from the visualizations.
          
          Original document summary:
          ${originalSummary}
          
          Topics and visualizations:
          ${JSON.stringify(topics)}
          
          The goal is to create a cohesive narrative that draws attention to the key insights revealed by both the text and visualizations.
          Focus on business impact and actionable takeaways.
          
          Format your response in markdown, with appropriate headings, bullet points, and emphasis.`
        }
      ]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Error generating final summary with Claude:', error);
    throw new Error('Failed to generate final summary');
  }
} 