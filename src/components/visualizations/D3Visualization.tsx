'use client';

import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useTheme } from '@/lib/themes/theme-context';
import { VisualizationType } from '@/lib/utils/visualization-utils';

interface D3VisualizationProps {
  type: VisualizationType;
  data: any[];
  title: string;
  width?: number;
  height?: number;
  isAugmented?: boolean;
  context?: string;
}

export default function D3Visualization({
  type,
  data,
  title,
  width = 600,
  height = 400,
  isAugmented = false,
  context
}: D3VisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { theme } = useTheme();
  
  // Extract theme colors for visualization
  const colors = [
    theme.colors.primary,
    theme.colors.secondary,
    theme.colors.accent,
    // Generate additional colors if needed
    d3.interpolateHsl(theme.colors.primary, theme.colors.secondary)(0.25),
    d3.interpolateHsl(theme.colors.primary, theme.colors.secondary)(0.5),
    d3.interpolateHsl(theme.colors.primary, theme.colors.secondary)(0.75),
  ];
  
  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return;
    
    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();
    
    // Create the visualization
    renderVisualization();
    
  }, [type, data, svgRef.current, theme.name]);
  
  const renderVisualization = () => {
    switch (type) {
      case 'bar':
        renderBarChart();
        break;
      case 'line':
        renderLineChart();
        break;
      case 'pie':
        renderPieChart();
        break;
      case 'donut':
        renderDonutChart();
        break;
      case 'scatter':
        renderScatterPlot();
        break;
      default:
        renderBarChart(); // Default fallback
    }
  };
  
  const renderBarChart = () => {
    const svg = d3.select(svgRef.current);
    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    
    // Extract the category and value properties
    const categoryKey = Object.keys(data[0]).find(key => typeof data[0][key] === 'string') || 'category';
    const valueKey = Object.keys(data[0]).find(key => typeof data[0][key] === 'number') || 'value';
    
    // Create scales
    const x = d3.scaleBand()
      .domain(data.map(d => d[categoryKey]))
      .range([0, chartWidth])
      .padding(0.3);
      
    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d[valueKey]) * 1.1])
      .range([chartHeight, 0]);
    
    // Create the chart group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);
    
    // Add axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('transform', 'rotate(-45)')
      .attr('text-anchor', 'end')
      .attr('dx', '-.8em')
      .attr('dy', '.15em')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '12px');
      
    g.append('g')
      .call(d3.axisLeft(y))
      .selectAll('text')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '12px');
    
    // Create gradient for bars
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'bar-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
      
    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', theme.colors.primary);
      
    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', theme.colors.secondary);
    
    // Add bars
    g.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d[categoryKey]) as number)
      .attr('y', d => y(d[valueKey]))
      .attr('width', x.bandwidth())
      .attr('height', d => chartHeight - y(d[valueKey]))
      .attr('fill', 'url(#bar-gradient)')
      .attr('rx', 4) // Rounded corners
      .attr('opacity', 0.9)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('opacity', 1);
        
        // Show tooltip
        const tooltip = svg.append('g')
          .attr('class', 'tooltip')
          .attr('transform', `translate(${x(d[categoryKey]) as number + x.bandwidth() / 2 + margin.left}, ${y(d[valueKey]) + margin.top - 20})`);
          
        tooltip.append('rect')
          .attr('x', -50)
          .attr('y', -25)
          .attr('width', 100)
          .attr('height', 25)
          .attr('fill', theme.colors.card)
          .attr('rx', 4)
          .attr('opacity', 0.9);
          
        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('fill', theme.colors.foreground)
          .style('font-size', '12px')
          .text(`${d[valueKey]}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('opacity', 0.9);
        svg.select('.tooltip').remove();
      });
    
    // Add labels
    g.append('text')
      .attr('class', 'axis-label')
      .attr('text-anchor', 'middle')
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight + margin.bottom - 5)
      .attr('fill', theme.colors.foreground)
      .text(categoryKey);
      
    g.append('text')
      .attr('class', 'axis-label')
      .attr('text-anchor', 'middle')
      .attr('transform', `translate(${-margin.left / 2}, ${chartHeight / 2}) rotate(-90)`)
      .attr('fill', theme.colors.foreground)
      .text(valueKey);
  };
  
  const renderLineChart = () => {
    const svg = d3.select(svgRef.current);
    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    
    // Identify the time and value fields
    const timeKey = Object.keys(data[0]).find(key => 
      ['date', 'year', 'month', 'time'].includes(key.toLowerCase())
    ) || 'date';
    
    const valueKey = Object.keys(data[0]).find(key => 
      typeof data[0][key] === 'number' && !['year', 'month'].includes(key.toLowerCase())
    ) || 'value';
    
    // Parse dates if needed
    const parseTime = d3.timeParse('%Y');
    const timeValues = data.map(d => {
      if (typeof d[timeKey] === 'string' && d[timeKey].length === 4) {
        return parseTime(d[timeKey]);
      }
      return d[timeKey];
    });
    
    // Create scales
    const x = d3.scaleTime()
      .domain(d3.extent(timeValues) as [Date, Date])
      .range([0, chartWidth]);
      
    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d[valueKey]) * 1.1])
      .range([chartHeight, 0]);
    
    // Create the chart group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);
    
    // Add grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(
        d3.axisBottom(x)
          .tickSize(-chartHeight)
          .tickFormat(() => '')
      )
      .attr('opacity', 0.1);
      
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3.axisLeft(y)
          .tickSize(-chartWidth)
          .tickFormat(() => '')
      )
      .attr('opacity', 0.1);
    
    // Create gradient for line
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'line-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
      
    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', theme.colors.primary);
      
    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', theme.colors.secondary);
    
    // Create area gradient
    const areaGradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
      
    areaGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', theme.colors.primary)
      .attr('stop-opacity', 0.7);
      
    areaGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', theme.colors.primary)
      .attr('stop-opacity', 0.1);
    
    // Add line
    const line = d3.line<any>()
      .x(d => x(typeof d[timeKey] === 'string' && d[timeKey].length === 4 ? parseTime(d[timeKey]) : d[timeKey]))
      .y(d => y(d[valueKey]))
      .curve(d3.curveMonotoneX);
    
    // Add area
    const area = d3.area<any>()
      .x(d => x(typeof d[timeKey] === 'string' && d[timeKey].length === 4 ? parseTime(d[timeKey]) : d[timeKey]))
      .y0(chartHeight)
      .y1(d => y(d[valueKey]))
      .curve(d3.curveMonotoneX);
    
    // Draw area
    g.append('path')
      .datum(data)
      .attr('fill', 'url(#area-gradient)')
      .attr('d', area);
    
    // Draw line
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', 'url(#line-gradient)')
      .attr('stroke-width', 3)
      .attr('d', line);
    
    // Add dots
    g.selectAll('.dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', d => x(typeof d[timeKey] === 'string' && d[timeKey].length === 4 ? parseTime(d[timeKey]) : d[timeKey]))
      .attr('cy', d => y(d[valueKey]))
      .attr('r', 5)
      .attr('fill', theme.colors.primary)
      .attr('stroke', theme.colors.background)
      .attr('stroke-width', 2)
      .attr('opacity', 0.8)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 7).attr('opacity', 1);
        
        // Show tooltip
        const tooltip = svg.append('g')
          .attr('class', 'tooltip')
          .attr('transform', `translate(
            ${x(typeof d[timeKey] === 'string' && d[timeKey].length === 4 ? parseTime(d[timeKey]) : d[timeKey]) + margin.left}, 
            ${y(d[valueKey]) + margin.top - 20}
          )`);
          
        tooltip.append('rect')
          .attr('x', -60)
          .attr('y', -30)
          .attr('width', 120)
          .attr('height', 30)
          .attr('fill', theme.colors.card)
          .attr('rx', 4)
          .attr('opacity', 0.9);
          
        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('y', -10)
          .attr('fill', theme.colors.foreground)
          .style('font-size', '12px')
          .text(`${d[timeKey]}: ${d[valueKey]}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 5).attr('opacity', 0.8);
        svg.select('.tooltip').remove();
      });
    
    // Add axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '12px');
      
    g.append('g')
      .call(d3.axisLeft(y))
      .selectAll('text')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '12px');
    
    // Add labels
    g.append('text')
      .attr('class', 'axis-label')
      .attr('text-anchor', 'middle')
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight + margin.bottom - 10)
      .attr('fill', theme.colors.foreground)
      .text(timeKey);
      
    g.append('text')
      .attr('class', 'axis-label')
      .attr('text-anchor', 'middle')
      .attr('transform', `translate(${-margin.left / 2}, ${chartHeight / 2}) rotate(-90)`)
      .attr('fill', theme.colors.foreground)
      .text(valueKey);
  };
  
  const renderPieChart = () => {
    const svg = d3.select(svgRef.current);
    const radius = Math.min(width, height) / 2 - 40;
    
    // Extract the category and value properties
    const categoryKey = Object.keys(data[0]).find(key => typeof data[0][key] === 'string') || 'category';
    const valueKey = Object.keys(data[0]).find(key => typeof data[0][key] === 'number') || 'value';
    
    // Create the chart group
    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);
    
    // Create color scale
    const color = d3.scaleOrdinal()
      .domain(data.map(d => d[categoryKey]))
      .range(colors);
    
    // Create pie generator
    const pie = d3.pie<any>()
      .value(d => d[valueKey])
      .sort(null);
    
    // Create arc generator
    const arc = d3.arc<any>()
      .innerRadius(0)
      .outerRadius(radius);
    
    // Create outer arc for labels
    const outerArc = d3.arc<any>()
      .innerRadius(radius * 1.1)
      .outerRadius(radius * 1.1);
    
    // Draw pie slices
    const slices = g.selectAll('.slice')
      .data(pie(data))
      .enter()
      .append('g')
      .attr('class', 'slice');
    
    slices.append('path')
      .attr('d', arc)
      .attr('fill', d => color(d.data[categoryKey]) as string)
      .attr('stroke', theme.colors.background)
      .attr('stroke-width', 2)
      .attr('opacity', 0.9)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('opacity', 1);
        
        // Show tooltip
        const tooltip = svg.append('g')
          .attr('class', 'tooltip')
          .attr('transform', `translate(${width / 2}, ${height / 2})`);
          
        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('fill', theme.colors.foreground)
          .style('font-size', '16px')
          .style('font-weight', 'bold')
          .text(`${d.data[categoryKey]}: ${d.data[valueKey]}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('opacity', 0.9);
        svg.select('.tooltip').remove();
      });
    
    // Add labels
    slices.append('text')
      .attr('transform', d => {
        const pos = outerArc.centroid(d);
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        pos[0] = radius * 0.99 * (midAngle < Math.PI ? 1 : -1);
        return `translate(${pos})`;
      })
      .attr('dy', '.35em')
      .attr('text-anchor', d => {
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        return midAngle < Math.PI ? 'start' : 'end';
      })
      .attr('fill', theme.colors.foreground)
      .text(d => d.data[categoryKey]);
    
    // Add lines connecting slices to labels
    slices.append('polyline')
      .attr('points', d => {
        const pos = outerArc.centroid(d);
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        pos[0] = radius * 0.95 * (midAngle < Math.PI ? 1 : -1);
        return [arc.centroid(d), outerArc.centroid(d), pos];
      })
      .attr('stroke', theme.colors.foreground)
      .attr('fill', 'none')
      .attr('opacity', 0.5);
  };
  
  const renderDonutChart = () => {
    const svg = d3.select(svgRef.current);
    const radius = Math.min(width, height) / 2 - 40;
    
    // Extract the category and value properties
    const categoryKey = Object.keys(data[0]).find(key => typeof data[0][key] === 'string') || 'category';
    const valueKey = Object.keys(data[0]).find(key => typeof data[0][key] === 'number') || 'value';
    
    // Create the chart group
    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);
    
    // Create color scale
    const color = d3.scaleOrdinal()
      .domain(data.map(d => d[categoryKey]))
      .range(colors);
    
    // Create pie generator
    const pie = d3.pie<any>()
      .value(d => d[valueKey])
      .sort(null);
    
    // Create arc generator (donut has inner radius)
    const arc = d3.arc<any>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius);
    
    // Create outer arc for labels
    const outerArc = d3.arc<any>()
      .innerRadius(radius * 1.1)
      .outerRadius(radius * 1.1);
    
    // Draw donut slices
    const slices = g.selectAll('.slice')
      .data(pie(data))
      .enter()
      .append('g')
      .attr('class', 'slice');
    
    slices.append('path')
      .attr('d', arc)
      .attr('fill', d => color(d.data[categoryKey]) as string)
      .attr('stroke', theme.colors.background)
      .attr('stroke-width', 2)
      .attr('opacity', 0.9)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('opacity', 1);
        
        // Show tooltip in center
        const tooltip = g.append('g')
          .attr('class', 'tooltip');
          
        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('fill', theme.colors.foreground)
          .style('font-size', '16px')
          .style('font-weight', 'bold')
          .text(`${d.data[categoryKey]}`);
          
        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('dy', '1.2em')
          .attr('fill', theme.colors.foreground)
          .style('font-size', '16px')
          .style('font-weight', 'bold')
          .text(`${d.data[valueKey]}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('opacity', 0.9);
        g.select('.tooltip').remove();
      });
    
    // Add center text 
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '14px')
      .text('Total');
      
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.2em')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .text(d3.sum(data, d => d[valueKey]));
  };
  
  const renderScatterPlot = () => {
    const svg = d3.select(svgRef.current);
    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    
    // Find the two numeric properties
    const numericKeys = Object.keys(data[0]).filter(key => typeof data[0][key] === 'number');
    const xKey = numericKeys[0] || 'x';
    const yKey = numericKeys[1] || 'y';
    
    // Create scales
    const x = d3.scaleLinear()
      .domain([0, d3.max(data, d => d[xKey]) * 1.1])
      .range([0, chartWidth]);
      
    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d[yKey]) * 1.1])
      .range([chartHeight, 0]);
    
    // Create the chart group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);
    
    // Add grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(
        d3.axisBottom(x)
          .tickSize(-chartHeight)
          .tickFormat(() => '')
      )
      .attr('opacity', 0.1);
      
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3.axisLeft(y)
          .tickSize(-chartWidth)
          .tickFormat(() => '')
      )
      .attr('opacity', 0.1);
    
    // Add dots
    g.selectAll('.dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', d => x(d[xKey]))
      .attr('cy', d => y(d[yKey]))
      .attr('r', 7)
      .attr('fill', theme.colors.primary)
      .attr('stroke', theme.colors.background)
      .attr('stroke-width', 2)
      .attr('opacity', 0.7)
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 9).attr('opacity', 1);
        
        // Show tooltip
        const tooltip = svg.append('g')
          .attr('class', 'tooltip')
          .attr('transform', `translate(${x(d[xKey]) + margin.left}, ${y(d[yKey]) + margin.top - 20})`);
          
        tooltip.append('rect')
          .attr('x', -70)
          .attr('y', -30)
          .attr('width', 140)
          .attr('height', 30)
          .attr('fill', theme.colors.card)
          .attr('rx', 4)
          .attr('opacity', 0.9);
          
        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('y', -10)
          .attr('fill', theme.colors.foreground)
          .style('font-size', '12px')
          .text(`${xKey}: ${d[xKey]}, ${yKey}: ${d[yKey]}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 7).attr('opacity', 0.7);
        svg.select('.tooltip').remove();
      });
    
    // Add axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '12px');
      
    g.append('g')
      .call(d3.axisLeft(y))
      .selectAll('text')
      .attr('fill', theme.colors.foreground)
      .style('font-size', '12px');
    
    // Add labels
    g.append('text')
      .attr('class', 'axis-label')
      .attr('text-anchor', 'middle')
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight + margin.bottom - 10)
      .attr('fill', theme.colors.foreground)
      .text(xKey);
      
    g.append('text')
      .attr('class', 'axis-label')
      .attr('text-anchor', 'middle')
      .attr('transform', `translate(${-margin.left / 2}, ${chartHeight / 2}) rotate(-90)`)
      .attr('fill', theme.colors.foreground)
      .text(yKey);
  };
  
  return (
    <div className="visualization-container relative">
      {isAugmented && (
        <div 
          className="absolute top-2 right-2 px-2 py-1 rounded-full text-xs"
          style={{ 
            background: theme.gradients.secondary,
            color: theme.colors.background
          }}
        >
          Enhanced with External Data
        </div>
      )}
      <div className="p-4">
        <h3 
          className="text-xl font-semibold mb-4 gradient-text"
          style={{ backgroundImage: theme.gradients.primary }}
        >
          {title}
        </h3>
        
        <svg 
          ref={svgRef} 
          width={width} 
          height={height}
          className="mx-auto"
        />
        
        {context && (
          <div 
            className="mt-4 text-sm opacity-80 p-3" 
            style={{
              backgroundColor: `color-mix(in srgb, ${theme.colors.card} 50%, transparent)`,
              borderRadius: 'var(--border-radius-lg)'
            }}
          >
            {context}
          </div>
        )}
      </div>
    </div>
  );
} 