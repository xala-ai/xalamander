import pdfParse from 'pdf-parse';

export interface ProcessedPDF {
  text: string;
  info: {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string;
    creator?: string;
    producer?: string;
    creationDate?: Date;
    modificationDate?: Date;
  };
  pageCount: number;
  version: string;
}

/**
 * Process a PDF file and extract its content and metadata
 */
export async function processPdf(file: File): Promise<ProcessedPDF> {
  try {
    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Use pdf-parse to extract text and metadata
    const data = await pdfParse(buffer);
    
    return {
      text: data.text,
      info: {
        title: data.info.Title,
        author: data.info.Author,
        subject: data.info.Subject,
        keywords: data.info.Keywords,
        creator: data.info.Creator,
        producer: data.info.Producer,
        creationDate: data.info.CreationDate ? new Date(data.info.CreationDate) : undefined,
        modificationDate: data.info.ModDate ? new Date(data.info.ModDate) : undefined,
      },
      pageCount: data.numpages,
      version: data.version,
    };
  } catch (error) {
    console.error('Error processing PDF:', error);
    throw new Error('Failed to process PDF file');
  }
}

/**
 * Extract sections from PDF text based on headings
 */
export function extractSections(text: string): Record<string, string> {
  const sections: Record<string, string> = {};
  
  // Simple heading pattern detection - can be improved based on document structure
  const lines = text.split('\n');
  let currentSection = 'Introduction';
  let currentContent: string[] = [];
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Skip empty lines
    if (!trimmedLine) continue;
    
    // Check if this line looks like a heading
    // This is a simple heuristic and can be improved
    const isHeading = 
      (trimmedLine.length < 80 && 
       (trimmedLine === trimmedLine.toUpperCase() || 
        /^[0-9]+[.)]/.test(trimmedLine) || 
        /^[A-Z][a-z]+\s+[A-Z][a-z]+/.test(trimmedLine))) ||
      /^(chapter|section|part)\s+[0-9]+/i.test(trimmedLine);
    
    if (isHeading) {
      // Save the previous section
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent.join('\n');
      }
      
      // Start a new section
      currentSection = trimmedLine;
      currentContent = [];
    } else {
      // Add to current section content
      currentContent.push(trimmedLine);
    }
  }
  
  // Save the last section
  if (currentContent.length > 0) {
    sections[currentSection] = currentContent.join('\n');
  }
  
  return sections;
}

/**
 * Detect potential data tables in PDF text
 */
export function detectTables(text: string): string[] {
  const potentialTables: string[] = [];
  const lines = text.split('\n');
  
  // Simple heuristic: Look for consecutive lines with similar structure
  // (e.g., similar number of spaces or similar pattern of words/numbers)
  let tableStart = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (!line) continue;
    
    // Check if this line might be part of a table
    // - Multiple spaces between words
    // - Contains numbers and text in a structured way
    const hasMultipleSpaces = line.includes('  ');
    const hasStructuredContent = /[0-9]+\s+[A-Za-z]+|[A-Za-z]+\s+[0-9]+/.test(line);
    
    if ((hasMultipleSpaces || hasStructuredContent) && tableStart === -1) {
      tableStart = i;
    } else if ((!hasMultipleSpaces && !hasStructuredContent) && tableStart !== -1) {
      // End of potential table
      const tableContent = lines.slice(tableStart, i).join('\n');
      if (tableContent.split('\n').length >= 3) {  // Require at least 3 lines to be considered a table
        potentialTables.push(tableContent);
      }
      tableStart = -1;
    }
  }
  
  // Check if we were in the middle of extracting a table at the end
  if (tableStart !== -1) {
    const tableContent = lines.slice(tableStart).join('\n');
    if (tableContent.split('\n').length >= 3) {
      potentialTables.push(tableContent);
    }
  }
  
  return potentialTables;
}

/**
 * Extract numerical data from text that might be used for visualizations
 */
export function extractNumericalData(text: string): { 
  numbers: number[]; 
  percentages: number[]; 
  datePairs: [string, number][];
} {
  const numbers: number[] = [];
  const percentages: number[] = [];
  const datePairs: [string, number][] = [];
  
  // Extract plain numbers
  const numberMatches = text.match(/\b\d+(\.\d+)?\b/g);
  if (numberMatches) {
    numbers.push(...numberMatches.map(n => parseFloat(n)));
  }
  
  // Extract percentages
  const percentMatches = text.match(/\b\d+(\.\d+)?%\b/g);
  if (percentMatches) {
    percentages.push(...percentMatches.map(p => parseFloat(p)));
  }
  
  // Try to extract date-value pairs (e.g., "In 2020, sales reached 1.5 million")
  const dateValueRegex = /\b(19|20)\d{2}\b[^.]*?(\d+(\.\d+)?)/g;
  let match;
  while ((match = dateValueRegex.exec(text)) !== null) {
    const year = match[1];
    const value = parseFloat(match[2]);
    datePairs.push([year, value]);
  }
  
  return { numbers, percentages, datePairs };
} 