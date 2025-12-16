import { NextRequest, NextResponse } from 'next/server';
import { Topic } from '@/lib/utils/claude-utils';
import { determineBestVisualization, augmentData } from '@/lib/utils/visualization-utils';

export const maxDuration = 30; // Set max duration to 30 seconds

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { topic, data, shouldAugment = false } = body;
    
    if (!topic || !data) {
      return NextResponse.json(
        { error: 'Topic and data are required' }, 
        { status: 400 }
      );
    }
    
    // Determine the best visualization type for this topic and data
    const visualizationType = determineBestVisualization(topic as Topic, data);
    
    // Augment data with external sources if requested
    let finalData = data;
    let isAugmented = false;
    
    if (shouldAugment) {
      try {
        const augmentedData = await augmentData(topic as Topic, data);
        if (augmentedData.length > data.length) {
          finalData = augmentedData;
          isAugmented = true;
        }
      } catch (error) {
        console.error('Failed to augment data:', error);
        // Continue with original data if augmentation fails
      }
    }
    
    // Return the visualization configuration
    return NextResponse.json({
      status: 'success',
      data: {
        type: visualizationType,
        data: finalData,
        isAugmented,
        topic: topic.name,
        description: topic.description
      }
    });
    
  } catch (error) {
    console.error('Error generating visualization:', error);
    return NextResponse.json(
      { error: 'Failed to generate visualization' }, 
      { status: 500 }
    );
  }
} 