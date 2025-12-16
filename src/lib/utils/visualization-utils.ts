import { Topic } from './claude-utils';
import axios from 'axios';

export type VisualizationType = 
  | 'bar' 
  | 'line' 
  | 'pie' 
  | 'donut' 
  | 'scatter' 
  | 'area' 
  | 'radar' 
  | 'heatmap' 
  | 'treemap' 
  | 'network';

export interface VisualizationOptions {
  type: VisualizationType;
  title: string;
  data: any[];
  colors?: string[];
  isAugmented?: boolean;
  metaData?: {
    xLabel?: string;
    yLabel?: string;
    categories?: string[];
    context?: string;
  };
}

/**
 * Determine the best visualization type for a given topic and data
 */
export function determineBestVisualization(topic: Topic, data: any[]): VisualizationType {
  if (!topic || !data || data.length === 0) {
    return 'bar'; // Default fallback
  }

  // If the topic has a suggested visualization, use that
  if (topic.suggestedVisualization) {
    const suggestion = topic.suggestedVisualization.toLowerCase();
    
    if (suggestion.includes('bar')) return 'bar';
    if (suggestion.includes('line')) return 'line';
    if (suggestion.includes('pie') || suggestion.includes('donut')) return 'pie';
    if (suggestion.includes('scatter')) return 'scatter';
    if (suggestion.includes('area')) return 'area';
    if (suggestion.includes('radar')) return 'radar';
    if (suggestion.includes('heat')) return 'heatmap';
    if (suggestion.includes('tree')) return 'treemap';
    if (suggestion.includes('network') || suggestion.includes('graph')) return 'network';
  }

  // Otherwise determine based on data structure
  if (isTimeSeriesData(data)) {
    return 'line';
  } else if (isCategoricalData(data)) {
    return data.length <= 5 ? 'pie' : 'bar';
  } else if (isCorrelationData(data)) {
    return 'scatter';
  } else if (isHierarchicalData(data)) {
    return 'treemap';
  } else if (isNetworkData(data)) {
    return 'network';
  }

  // Default to bar chart if we can't determine
  return 'bar';
}

/**
 * Generates CSS with theme-specific colors for D3 visualizations
 */
export function generateVisualizationCss(theme: 'viceCity' | 'light' | 'executive'): string {
  const themeStyles = {
    viceCity: {
      primary: '#ff6ac1',
      secondary: '#0bd3d3',
      accent: '#b967ff',
      background: '#1a2b3c',
      text: '#ffffff',
      gradient: 'linear-gradient(to right, #ff6ac1, #0bd3d3)',
    },
    light: {
      primary: '#ff71ce',
      secondary: '#10eaea',
      accent: '#b967ff',
      background: '#ffffff',
      text: '#1e293b',
      gradient: 'linear-gradient(to right, #ff71ce, #10eaea)',
    },
    executive: {
      primary: '#9e7f5e',
      secondary: '#b30c00',
      accent: '#d4b483',
      background: '#ffffff',
      text: '#3a2f29',
      gradient: 'linear-gradient(to right, #9e7f5e, #d4b483)',
    }
  };

  const colors = themeStyles[theme];

  return `
    .visualization-container {
      background-color: ${colors.background};
      color: ${colors.text};
      border-radius: 8px;
      overflow: hidden;
    }
    
    .visualization-title {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 10px;
      color: ${colors.text};
    }
    
    .visualization-tooltip {
      background-color: ${colors.background};
      border: 1px solid ${colors.primary};
      padding: 8px;
      border-radius: 4px;
      color: ${colors.text};
      font-size: 12px;
      pointer-events: none;
    }
    
    .axis-label {
      fill: ${colors.text};
      font-size: 12px;
    }
    
    .axis path,
    .axis line {
      stroke: ${colors.text};
      opacity: 0.2;
    }
    
    .axis text {
      fill: ${colors.text};
      opacity: 0.8;
    }
  `;
}

/**
 * Check if the data is time series (has dates and values)
 */
function isTimeSeriesData(data: any[]): boolean {
  if (!data || data.length < 2) return false;
  
  // Check if data has properties that might indicate time series
  const firstItem = data[0];
  
  // Check for date properties
  const hasDateProp = 
    'date' in firstItem || 
    'year' in firstItem || 
    'month' in firstItem || 
    'time' in firstItem;
    
  // Check if values change over time (we check a few items)
  let hasValueChange = false;
  const valueProp = Object.keys(firstItem).find(key => 
    typeof firstItem[key] === 'number' && key !== 'year' && key !== 'month'
  );
  
  if (valueProp && data.length > 1) {
    const values = data.slice(0, Math.min(data.length, 5))
      .map(item => item[valueProp]);
      
    hasValueChange = new Set(values).size > 1;
  }
  
  return hasDateProp && hasValueChange;
}

/**
 * Check if data has distinct categories and values
 */
function isCategoricalData(data: any[]): boolean {
  if (!data || data.length === 0) return false;
  
  const firstItem = data[0];
  
  // Look for category/value pairs
  const keys = Object.keys(firstItem);
  
  // Check if we have one string property and one numeric property
  const stringProps = keys.filter(k => typeof firstItem[k] === 'string');
  const numberProps = keys.filter(k => typeof firstItem[k] === 'number');
  
  return stringProps.length >= 1 && numberProps.length >= 1;
}

/**
 * Check if data has two numeric properties (potential correlation)
 */
function isCorrelationData(data: any[]): boolean {
  if (!data || data.length === 0) return false;
  
  const firstItem = data[0];
  const keys = Object.keys(firstItem);
  
  // Need at least two numeric properties for a scatter plot
  const numberProps = keys.filter(k => typeof firstItem[k] === 'number');
  
  return numberProps.length >= 2;
}

/**
 * Check if data has hierarchical structure (parent-child relationships)
 */
function isHierarchicalData(data: any[]): boolean {
  // This is a simple check - in real applications you would have 
  // more sophisticated detection
  return data.some(item => 'children' in item || 'parent' in item);
}

/**
 * Check if data represents a network (nodes and links)
 */
function isNetworkData(data: any): boolean {
  // Check if data has nodes and links structure
  return (
    Array.isArray(data) && 
    data.length > 0 && 
    ('source' in data[0] && 'target' in data[0])
  ) || (
    data && 
    'nodes' in data && 
    'links' in data
  );
}

/**
 * Augment data with external sources for enhanced visualizations
 */
export async function augmentData(topic: Topic, data: any[]): Promise<any[]> {
  // This function would connect to external APIs to get additional
  // data related to the topic.
  
  // In a real implementation, this would use specialized APIs based on the topic
  // For this example, we'll simulate augmenting with mock data
  
  // Get keywords from the topic to help with searches
  const keywords = topic.keywords.join(' ');
  
  try {
    // Example for fetching supplementary economic data if relevant
    // In a real application, you would use appropriate APIs for different topics
    if (topic.name.toLowerCase().includes('economic') || 
        keywords.toLowerCase().includes('economy') ||
        keywords.toLowerCase().includes('financial')) {
      
      // Simulated economic data augmentation
      return [...data, 
        { year: '2023', value: Math.random() * 100 + 50 },
        { year: '2024', value: Math.random() * 100 + 60 }
      ];
    }
    
    // Example for augmenting market share data
    if (topic.name.toLowerCase().includes('market') || 
        keywords.toLowerCase().includes('market share')) {
        
      return [...data, 
        { category: 'Competitor A', value: Math.random() * 30 },
        { category: 'Competitor B', value: Math.random() * 25 }
      ];
    }
    
    // Default augmentation - add a couple of extra data points
    return [...data, 
      { ...data[0], value: data[0].value * (Math.random() * 0.5 + 0.75) },
      { ...data[data.length - 1], value: data[data.length - 1].value * (Math.random() * 0.5 + 0.85) }
    ];
    
  } catch (error) {
    console.error('Error augmenting data:', error);
    return data; // Return original data if augmentation fails
  }
} 