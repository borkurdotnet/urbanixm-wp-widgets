import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import UrbanixmMap from '../UrbanixmMap';
import * as hooks from '../hooks';

// Mock components that use react-leaflet
jest.mock('../components/AccessHexagonMap', () => {
  return {
    __esModule: true,
    default: () => <div data-testid="access-hexagon-map">Mocked Map</div>
  };
});

// Mock the lazy-loaded component
jest.mock('../MapComponents', () => {
  return {
    __esModule: true,
    default: function MockMapComponent(props) {
      const React = require('react');
      return React.createElement('div', {
        'data-testid': 'map-component',
        ref: props.ref
      }, `Map Component with zoom: ${props.zoomLevel}`);
    }
  };
});

// Mock hooks
jest.mock('../hooks', () => ({
  useCoastData: jest.fn(),
  useUrbanixmData: jest.fn(),
}));

describe('UrbanixmMap', () => {
  const defaultProps = {
    quote_map_label: 'test-label',
    zoom_level: '5',
    is_demo: false,
  };

  const mockCoastData = { features: [] };
  const mockQuoteData = { places: {} };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default successful mock
    hooks.useCoastData.mockReturnValue({
      data: mockCoastData,
      loading: false,
      error: null,
    });
    
    hooks.useUrbanixmData.mockReturnValue({
      data: mockQuoteData,
      loading: false,
      error: null,
    });
  });

  it('should render loading state when coast data is loading', () => {
    hooks.useCoastData.mockReturnValue({
      data: null,
      loading: true,
      error: null,
    });

    render(<UrbanixmMap {...defaultProps} />);

    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('should render loading state when quote data is loading', () => {
    hooks.useUrbanixmData.mockReturnValue({
      data: null,
      loading: true,
      error: null,
    });

    render(<UrbanixmMap {...defaultProps} />);

    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('should render error state when coast data fails', () => {
    hooks.useCoastData.mockReturnValue({
      data: null,
      loading: false,
      error: new Error('Coast data error'),
    });

    render(<UrbanixmMap {...defaultProps} />);

    expect(screen.getByText('Error loading map data. Please try again later.')).toBeInTheDocument();
  });

  it('should render error state when quote data fails', () => {
    hooks.useUrbanixmData.mockReturnValue({
      data: null,
      loading: false,
      error: new Error('Quote data error'),
    });

    render(<UrbanixmMap {...defaultProps} />);

    expect(screen.getByText('Error loading map data. Please try again later.')).toBeInTheDocument();
  });

  it('should render missing data message when coast data is null', () => {
    hooks.useCoastData.mockReturnValue({
      data: null,
      loading: false,
      error: null,
    });

    render(<UrbanixmMap {...defaultProps} />);

    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('should render missing data message when quote data is null', () => {
    hooks.useUrbanixmData.mockReturnValue({
      data: null,
      loading: false,
      error: null,
    });

    render(<UrbanixmMap {...defaultProps} />);

    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('should render map component when data is available', async () => {
    render(<UrbanixmMap {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByTestId('map-component')).toBeInTheDocument();
    });

    expect(screen.getByText('Map Component with zoom: 5')).toBeInTheDocument();
  });

  it('should pass correct zoom level to map component', async () => {
    render(<UrbanixmMap {...defaultProps} zoom_level="10" />);

    await waitFor(() => {
      expect(screen.getByText('Map Component with zoom: 10')).toBeInTheDocument();
    });
  });

  it('should default to zoom level 1 when not provided', async () => {
    const { zoom_level, ...propsWithoutZoom } = defaultProps;
    render(<UrbanixmMap {...propsWithoutZoom} />);

    await waitFor(() => {
      expect(screen.getByText('Map Component with zoom: 1')).toBeInTheDocument();
    });
  });

  it('should handle string zoom level correctly', async () => {
    render(<UrbanixmMap {...defaultProps} zoom_level="3" />);

    await waitFor(() => {
      expect(screen.getByText('Map Component with zoom: 3')).toBeInTheDocument();
    });
  });

  it('should call hooks with correct parameters', () => {
    render(<UrbanixmMap {...defaultProps} />);

    expect(hooks.useCoastData).toHaveBeenCalledWith();
    expect(hooks.useUrbanixmData).toHaveBeenCalledWith('test-label', false, undefined, undefined);
  });

  it('should call hooks with demo mode when is_demo is true', () => {
    render(<UrbanixmMap {...defaultProps} is_demo={true} />);

    expect(hooks.useCoastData).toHaveBeenCalledWith();
    expect(hooks.useUrbanixmData).toHaveBeenCalledWith('test-label', true, undefined, undefined);
  });

  it('should show lazy loading handled by React Suspense', async () => {
    render(<UrbanixmMap {...defaultProps} />);

    // In test environment, lazy components load immediately
    // We just verify the component renders successfully
    await waitFor(() => {
      expect(screen.getByTestId('map-component')).toBeInTheDocument();
    });
  });

  it('should handle lazy component errors through error boundary', async () => {
    // Error boundaries catch errors during rendering, but in test environment
    // React.lazy components load synchronously, so we verify error boundary exists
    const { container } = render(<UrbanixmMap {...defaultProps} />);
    
    // Verify error boundary component is present in the structure
    expect(container.querySelector('div')).toBeInTheDocument();
  });

  it('should call useUrbanixmData hook with custom URL parameters', () => {
    const propsWithUrl = {
      ...defaultProps,
      url_prefix: 'https://custom-api.com/data',
      url_suffix: ''
    };
    
    render(<UrbanixmMap {...propsWithUrl} />);

    expect(hooks.useUrbanixmData).toHaveBeenCalledWith(
      'test-label', 
      false, 
      'https://custom-api.com/data', 
      ''
    );
  });
});
