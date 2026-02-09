import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import UrbanixmMap from '../UrbanixmMap';
import UrbanixmChart from '../UrbanixmChart';

// Mock the hooks
jest.mock('../hooks', () => ({
  useCoastData: jest.fn(),
  useUrbanixmData: jest.fn(),
}));

// Mock the components
jest.mock('../MapComponents', () => {
  return function MockMapComponents() {
    return <div data-testid="mock-map-components">Mock Map</div>;
  };
});

// Mock components that use react-leaflet
jest.mock('../components/AccessHexagonMap', () => {
  return {
    __esModule: true,
    default: () => <div data-testid="access-hexagon-map">Mocked Map</div>
  };
});


describe('Accessibility Tests', () => {
  const mockCoastData = { type: 'FeatureCollection', features: [] };
  const mockQuoteData = { title: 'Test Map', summary: 'Test data' };
  const mockChartData = { 
    summary: 'Test Chart',
    type: 'percentage-groups',
    groups: [{ 
      title: 'Group 1', 
      values: { test: 50 },
      sources: [{ 
        url: 'https://example.com', 
        host: 'example.com', 
        title: 'Test Source',
        site: { title: 'Example Site' },
        year: '2023'
      }]
    }],
    series: [{ label: 'test', title: 'Test Series', color: '#333' }]
  };

  beforeEach(() => {
    const { useCoastData, useUrbanixmData } = require('../hooks');
    useCoastData.mockReturnValue({ 
      data: mockCoastData, 
      loading: false, 
      error: null 
    });
    useUrbanixmData.mockReturnValue({ 
      data: mockQuoteData, 
      loading: false, 
      error: null 
    });
  });

  describe('UrbanixmMap Accessibility', () => {
    test('has proper semantic HTML structure', () => {
      render(<UrbanixmMap quote_map_label="test" />);
      
      // Check for main landmark
      expect(screen.getByRole('main')).toBeInTheDocument();
      
      // Check for header
      expect(screen.getByRole('banner')).toBeInTheDocument();
      
      // Check for proper heading
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
      
      // Check for footer
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    });

    test('has proper ARIA labels and descriptions', () => {
      render(<UrbanixmMap quote_map_label="test" />);
      
      // Check for ARIA labels
      expect(screen.getByLabelText(/interactive map widget/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/visit urbanixm website/i)).toBeInTheDocument();
      
      // Check for screen reader only content
      expect(screen.getByText(/use keyboard navigation to explore/i)).toHaveClass('sr-only');
    });

    test('has proper link accessibility', () => {
      render(<UrbanixmMap quote_map_label="test" />);
      
      const urbanixmLink = screen.getByLabelText(/visit urbanixm website/i);
      expect(urbanixmLink).toHaveAttribute('target', '_blank');
      expect(urbanixmLink).toHaveAttribute('rel', 'noopener noreferrer');
    });

    test('loading state has proper accessibility attributes', () => {
      const { useCoastData } = require('../hooks');
      useCoastData.mockReturnValue({ 
        data: null, 
        loading: true, 
        error: null 
      });

      render(<UrbanixmMap quote_map_label="test" />);
      
      const loadingElement = screen.getByRole('status');
      expect(loadingElement).toHaveAttribute('aria-live', 'polite');
      expect(screen.getByText(/loading data/i)).toBeInTheDocument();
    });

    test('error state has proper accessibility attributes', () => {
      const { useCoastData } = require('../hooks');
      useCoastData.mockReturnValue({ 
        data: null, 
        loading: false, 
        error: new Error('Test error') 
      });

      render(<UrbanixmMap quote_map_label="test" />);
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'assertive');
      expect(screen.getByText(/error loading map data/i)).toBeInTheDocument();
    });
  });

  describe('UrbanixmChart Accessibility', () => {
    beforeEach(() => {
      const { useUrbanixmData } = require('../hooks');
      useUrbanixmData.mockReturnValue({ 
        data: mockChartData, 
        loading: false, 
        error: null 
      });
    });

    test('has proper semantic HTML structure', () => {
      render(<UrbanixmChart data_payload_label="test" chart_type="percentage-bars" />);
      
      // Check for main landmark
      expect(screen.getByRole('main')).toBeInTheDocument();
      
      // Check for header
      expect(screen.getByRole('banner')).toBeInTheDocument();
      
      // Check for sources section by heading
      expect(screen.getByRole('heading', { name: /sources/i })).toBeInTheDocument();
      
      // Check for footer
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    });

    test('chart has proper accessibility attributes', () => {
      render(<UrbanixmChart data_payload_label="test" chart_type="percentage-bars" />);
      
      // Chart should have role="img" for accessibility - check for the bar chart specifically
      expect(screen.getByRole('img', { name: /bar chart/i })).toBeInTheDocument();
    });

    test('sources section has proper list structure', () => {
      render(<UrbanixmChart data_payload_label="test" chart_type="percentage-bars" />);
      
      // Check for sources list
      expect(screen.getByRole('list', { name: /data sources/i })).toBeInTheDocument();
    });

    test('loading state has proper accessibility', () => {
      const { useUrbanixmData } = require('../hooks');
      useUrbanixmData.mockReturnValue({ 
        data: null, 
        loading: true, 
        error: null 
      });

      render(<UrbanixmChart data_payload_label="test" chart_type="percentage-bars" />);
      
      const loadingElement = screen.getByRole('status');
      expect(loadingElement).toHaveAttribute('aria-live', 'polite');
    });

    test('error state has proper accessibility', () => {
      const { useUrbanixmData } = require('../hooks');
      useUrbanixmData.mockReturnValue({ 
        data: null, 
        loading: false, 
        error: new Error('Test error') 
      });

      render(<UrbanixmChart data_payload_label="test" chart_type="percentage-bars" />);
      
      const errorElement = screen.getByRole('alert');
      expect(errorElement).toHaveAttribute('aria-live', 'assertive');
    });
  });

  describe('Focus Management', () => {
    test('interactive elements are focusable', () => {
      render(<UrbanixmMap quote_map_label="test" />);
      
      const link = screen.getByLabelText(/visit urbanixm website/i);
      expect(link).toBeInTheDocument();
      
      // Focus the link and check if it's focused
      link.focus();
      expect(document.activeElement).toBe(link);
    });
  });

  describe('Screen Reader Support', () => {
    test('has screen reader only content for context', () => {
      render(<UrbanixmMap quote_map_label="test" />);
      
      const srOnlyText = screen.getByText(/use keyboard navigation to explore/i);
      expect(srOnlyText).toHaveClass('sr-only');
    });

    test('external links have screen reader notifications', () => {
      render(<UrbanixmMap quote_map_label="test" />);
      
      // The external link should be properly labeled
      const link = screen.getByLabelText(/visit urbanixm website/i);
      expect(link).toHaveAttribute('target', '_blank');
    });
  });
});
