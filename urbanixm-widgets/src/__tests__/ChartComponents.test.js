import React from 'react';
import { render, screen } from '@testing-library/react';
import ChartComponents from '../ChartComponents';

// Mock recharts components
jest.mock('recharts', () => ({
  BarChart: ({ children, data, width, height }) => (
    <div data-testid="bar-chart" data-width={width} data-height={height}>
      Bar Chart with data: {JSON.stringify(data)}
      {children}
    </div>
  ),
  Bar: ({ dataKey, name, stackId, fill }) => (
    <div 
      data-testid="bar" 
      data-key={dataKey} 
      data-name={name} 
      data-stack-id={stackId}
      data-fill={fill}
    >
      Bar: {name}
    </div>
  ),
  XAxis: ({ dataKey }) => <div data-testid="x-axis" data-key={dataKey}>X-Axis</div>,
  YAxis: ({ unit }) => <div data-testid="y-axis" data-unit={unit}>Y-Axis</div>,
  CartesianGrid: ({ strokeDasharray }) => (
    <div data-testid="cartesian-grid" data-stroke-dasharray={strokeDasharray}>Grid</div>
  ),
  Tooltip: () => <div data-testid="tooltip">Tooltip</div>,
  Legend: () => <div data-testid="legend">Legend</div>,
  ResponsiveContainer: ({ children, width, height }) => (
    <div data-testid="responsive-container" data-width={width} data-height={height}>
      {children}
    </div>
  ),
}));

describe('ChartComponents', () => {
  const mockChartPayload = {
    groups: [
      {
        title: 'Group 1',
        values: {
          'series1': 45,
          'series2': 30
        }
      },
      {
        title: 'Group 2',
        values: {
          'series1': 55,
          'series2': 70
        }
      }
    ],
    series: [
      {
        label: 'series1',
        title: 'Series 1',
        color: '#8884d8'
      },
      {
        label: 'series2',
        title: 'Series 2',
        color: '#82ca9d'
      }
    ]
  };

  describe('ChartTriage', () => {
    it('should render percentage bars chart', () => {
      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={mockChartPayload} 
        />
      );

      expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('x-axis')).toBeInTheDocument();
      expect(screen.getByTestId('y-axis')).toBeInTheDocument();
      expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument();
      expect(screen.getByTestId('tooltip')).toBeInTheDocument();
      expect(screen.getByTestId('legend')).toBeInTheDocument();
    });

    it('should render bars for each series', () => {
      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={mockChartPayload} 
        />
      );

      const bars = screen.getAllByTestId('bar');
      expect(bars).toHaveLength(2);
      
      expect(bars[0]).toHaveAttribute('data-key', 'values.series1');
      expect(bars[0]).toHaveAttribute('data-name', 'Series 1');
      expect(bars[0]).toHaveAttribute('data-fill', '#8884d8');
      
      expect(bars[1]).toHaveAttribute('data-key', 'values.series2');
      expect(bars[1]).toHaveAttribute('data-name', 'Series 2');
      expect(bars[1]).toHaveAttribute('data-fill', '#82ca9d');
    });

    it('should set correct chart dimensions', () => {
      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={mockChartPayload} 
        />
      );

      const responsiveContainer = screen.getByTestId('responsive-container');
      expect(responsiveContainer).toHaveAttribute('data-width', '100%');
      expect(responsiveContainer).toHaveAttribute('data-height', '500');

      const barChart = screen.getByTestId('bar-chart');
      expect(barChart).toHaveAttribute('data-width', '500');
      expect(barChart).toHaveAttribute('data-height', '500');
    });

    it('should pass chart data correctly', () => {
      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={mockChartPayload} 
        />
      );

      const barChart = screen.getByTestId('bar-chart');
      expect(barChart.textContent).toContain(JSON.stringify(mockChartPayload.groups));
    });

    it('should configure axes correctly', () => {
      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={mockChartPayload} 
        />
      );

      const xAxis = screen.getByTestId('x-axis');
      expect(xAxis).toHaveAttribute('data-key', 'title');

      const yAxis = screen.getByTestId('y-axis');
      expect(yAxis).toHaveAttribute('data-unit', '%');
    });

    it('should configure grid with correct stroke pattern', () => {
      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={mockChartPayload} 
        />
      );

      const grid = screen.getByTestId('cartesian-grid');
      expect(grid).toHaveAttribute('data-stroke-dasharray', '3 3');
    });

    it('should handle unknown chart type', () => {
      render(
        <ChartComponents 
          chartType="unknown-type" 
          chartPayload={mockChartPayload} 
        />
      );

      expect(screen.getByText((content, element) => {
        return content.includes('Unknown chart type');
      })).toBeInTheDocument();
    });

    it('should handle empty series array', () => {
      const emptySeriesPayload = {
        ...mockChartPayload,
        series: []
      };

      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={emptySeriesPayload} 
        />
      );

      const bars = screen.queryAllByTestId('bar');
      expect(bars).toHaveLength(0);
    });

    it('should handle empty groups array', () => {
      const emptyGroupsPayload = {
        ...mockChartPayload,
        groups: []
      };

      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={emptyGroupsPayload} 
        />
      );

      const barChart = screen.getByTestId('bar-chart');
      expect(barChart.textContent).toContain('[]');
    });

    it('should handle single series', () => {
      const singleSeriesPayload = {
        groups: [
          {
            title: 'Single Group',
            values: {
              'onlySeries': 75
            }
          }
        ],
        series: [
          {
            label: 'onlySeries',
            title: 'Only Series',
            color: '#ff0000'
          }
        ]
      };

      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={singleSeriesPayload} 
        />
      );

      const bars = screen.getAllByTestId('bar');
      expect(bars).toHaveLength(1);
      expect(bars[0]).toHaveAttribute('data-name', 'Only Series');
      expect(bars[0]).toHaveAttribute('data-fill', '#ff0000');
    });

    it('should handle multiple series with different colors', () => {
      const multiColorPayload = {
        groups: mockChartPayload.groups,
        series: [
          {
            label: 'series1',
            title: 'Red Series',
            color: '#ff0000'
          },
          {
            label: 'series2',
            title: 'Blue Series',
            color: '#0000ff'
          },
          {
            label: 'series3',
            title: 'Green Series',
            color: '#00ff00'
          }
        ]
      };

      render(
        <ChartComponents 
          chartType="percentage-bars" 
          chartPayload={multiColorPayload} 
        />
      );

      const bars = screen.getAllByTestId('bar');
      expect(bars).toHaveLength(3);
      
      expect(bars[0]).toHaveAttribute('data-fill', '#ff0000');
      expect(bars[1]).toHaveAttribute('data-fill', '#0000ff');
      expect(bars[2]).toHaveAttribute('data-fill', '#00ff00');
    });
  });
});
