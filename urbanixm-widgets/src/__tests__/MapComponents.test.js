import React from 'react';
import { render, screen } from '@testing-library/react';
import MapComponents from '../MapComponents';
import * as hooks from '../hooks';

// Mock react-leaflet components
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children, center, zoom, ...props }) => (
    <div data-testid="map-container" data-center={center} data-zoom={zoom} {...props}>
      {children}
    </div>
  ),
  GeoJSON: ({ data, color, weight }) => (
    <div data-testid="geojson" data-color={color} data-weight={weight}>
      GeoJSON: {JSON.stringify(data)}
    </div>
  ),
  CircleMarker: ({ center, radius, children }) => (
    <div data-testid="circle-marker" data-center={center} data-radius={radius}>
      {children}
    </div>
  ),
  Popup: ({ children }) => <div data-testid="popup">{children}</div>,
  Tooltip: ({ children }) => <div data-testid="tooltip">{children}</div>,
  Polygon: ({ positions }) => (
    <div data-testid="polygon" data-positions={positions}>
      Polygon
    </div>
  ),
  useMap: () => ({
    setView: jest.fn(),
    closePopup: jest.fn(),
  }),
}));

// Mock hooks
jest.mock('../hooks', () => ({
  useMapPlaces: jest.fn(),
  useMapConfig: jest.fn(),
}));

// Mock components
jest.mock('../components', () => ({
  ErrorBoundary: ({ children, errorMessage }) => (
    <div data-testid="error-boundary" data-error-message={errorMessage}>
      {children}
    </div>
  ),
}));

describe('MapComponents', () => {
  const defaultProps = {
    coast: {
      type: 'FeatureCollection',
      features: []
    },
    quoteData: {
      places: {
        place1: {
          place: { place_type: 'country', coordinates: [0, 0] },
          name: 'Test Country'
        },
        place2: {
          place: { place_type: 'town', coordinates: [1, 1] },
          name: 'Test Town'
        }
      }
    },
    zoomLevel: 5,
    mapRef: { current: null }
  };

  const mockMapPlaces = {
    countries: [
      {
        place: { place_type: 'country', coordinates: [0, 0] },
        name: 'Test Country'
      }
    ],
    towns: [
      {
        place: { place_type: 'town', coordinates: [1, 1] },
        name: 'Test Town'
      }
    ],
    isEmpty: false
  };

  const mockMapConfig = {
    zoomLevel: 5,
    defaultCenter: [50.0, 0.0]
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    hooks.useMapPlaces.mockReturnValue(mockMapPlaces);
    hooks.useMapConfig.mockReturnValue(mockMapConfig);
  });

  it('should render map container with correct props', () => {
    render(<MapComponents {...defaultProps} />);

    const mapContainer = screen.getByTestId('map-container');
    expect(mapContainer).toBeInTheDocument();
    expect(mapContainer).toHaveAttribute('data-center', '50,0');
    expect(mapContainer).toHaveAttribute('data-zoom', '5');
  });

  it('should render GeoJSON for coast data', () => {
    render(<MapComponents {...defaultProps} />);

    const geoJson = screen.getByTestId('geojson');
    expect(geoJson).toBeInTheDocument();
    expect(geoJson).toHaveAttribute('data-color', 'black');
    expect(geoJson).toHaveAttribute('data-weight', '1');
  });

  it('should render empty map when no quote data', () => {
    hooks.useMapPlaces.mockReturnValue({
      countries: [],
      towns: [],
      isEmpty: true
    });

    render(<MapComponents {...defaultProps} quoteData={null} />);

    const mapContainer = screen.getByTestId('map-container');
    expect(mapContainer).toBeInTheDocument();
    expect(mapContainer).toHaveAttribute('data-zoom', '1');
  });

  it('should render empty map when places are empty', () => {
    hooks.useMapPlaces.mockReturnValue({
      countries: [],
      towns: [],
      isEmpty: true
    });

    render(<MapComponents {...defaultProps} />);

    const mapContainer = screen.getByTestId('map-container');
    expect(mapContainer).toHaveAttribute('data-zoom', '1');
  });

  it('should call hooks with correct parameters', () => {
    render(<MapComponents {...defaultProps} />);

    expect(hooks.useMapPlaces).toHaveBeenCalledWith(defaultProps.quoteData);
    expect(hooks.useMapConfig).toHaveBeenCalledWith(defaultProps.zoomLevel);
  });

  it('should render error boundary around markers', () => {
    render(<MapComponents {...defaultProps} />);

    const errorBoundary = screen.getByTestId('error-boundary');
    expect(errorBoundary).toBeInTheDocument();
    expect(errorBoundary).toHaveAttribute('data-error-message', 'Error rendering map markers');
  });

  it('should handle different zoom levels', () => {
    hooks.useMapConfig.mockReturnValue({
      zoomLevel: 10,
      defaultCenter: [50.0, 0.0]
    });

    render(<MapComponents {...defaultProps} zoomLevel={10} />);

    const mapContainer = screen.getByTestId('map-container');
    expect(mapContainer).toHaveAttribute('data-zoom', '10');
  });

  it('should handle different center coordinates', () => {
    hooks.useMapConfig.mockReturnValue({
      zoomLevel: 5,
      defaultCenter: [40.0, -74.0]
    });

    render(<MapComponents {...defaultProps} />);

    const mapContainer = screen.getByTestId('map-container');
    expect(mapContainer).toHaveAttribute('data-center', '40,-74');
  });

  it('should handle coast data structure', () => {
    const complexCoastData = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]]
          },
          properties: {
            name: 'Test Coast'
          }
        }
      ]
    };

    render(<MapComponents {...defaultProps} coast={complexCoastData} />);

    const geoJson = screen.getByTestId('geojson');
    expect(geoJson.textContent).toContain(JSON.stringify(complexCoastData));
  });

  it('should pass mapRef to MapContainer', () => {
    const mockRef = { current: null };
    render(<MapComponents {...defaultProps} mapRef={mockRef} />);

    // MapContainer should receive the ref
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
  });

  it('should handle missing places in quote data', () => {
    const quoteDataWithoutPlaces = {
      someOtherData: 'test'
    };

    hooks.useMapPlaces.mockReturnValue({
      countries: [],
      towns: [],
      isEmpty: true
    });

    render(<MapComponents {...defaultProps} quoteData={quoteDataWithoutPlaces} />);

    expect(hooks.useMapPlaces).toHaveBeenCalledWith(quoteDataWithoutPlaces);
    expect(screen.getByTestId('map-container')).toHaveAttribute('data-zoom', '1');
  });
});
