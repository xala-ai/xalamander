import { NextRequest, NextResponse } from 'next/server';
import { processPdf } from '@/lib/utils/pdf-utils';

export const maxDuration = 60; // Set max duration to 60 seconds

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' }, 
        { status: 400 }
      );
    }
    
    // Check if the file is a PDF
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { error: 'Uploaded file must be a PDF' }, 
        { status: 400 }
      );
    }
    
    // Process the PDF
    const processedPdf = await processPdf(file);
    
    // Return the processed data
    return NextResponse.json({
      status: 'success',
      data: processedPdf
    });
    
  } catch (error) {
    console.error('Error processing upload:', error);
    return NextResponse.json(
      { error: 'Failed to process the PDF file' }, 
      { status: 500 }
    );
  }
} 