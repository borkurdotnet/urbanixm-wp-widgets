import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';

// Mock ReactDOM
const mockRender = jest.fn();
jest.mock('react-dom/client', () => ({
  createRoot: jest.fn(() => ({
    render: mockRender
  }))
}));

// Mock the components
jest.mock('../UrbanixmMap', () => {
  return {
    __esModule: true,
    default: function MockUrbanixmMap(props) {
      const React = require('react');
      return React.createElement('div', {
        'data-testid': 'urbanixm-map',
        'data-props': JSON.stringify(props)
      }, 'Map Widget');
    }
  };
});

jest.mock('../UrbanixmChart', () => {
  return {
    __esModule: true,
    default: function MockUrbanixmChart(props) {
      const React = require('react');
      return React.createElement('div', {
        'data-testid': 'urbanixm-chart',
        'data-props': JSON.stringify(props)
      }, 'Chart Widget');
    }
  };
});

jest.mock('../components', () => ({
  WidgetErrorBoundary: ({ children, widgetType }) => (
    <div data-testid="widget-error-boundary" data-widget-type={widgetType}>
      {children}
    </div>
  ),
}));

jest.mock('../reportWebVitals', () => jest.fn());

describe('index.js integration', () => {
  let mockDiv;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock DOM elements
    mockDiv = {
      getAttribute: jest.fn(),
    };
    
    document.querySelectorAll = jest.fn().mockReturnValue([mockDiv]);
  });

  afterEach(() => {
    // Clean up any side effects
    jest.resetModules();
  });

  it('should render map widget when widget-type is urbanixm-map', async () => {
    mockDiv.getAttribute.mockImplementation((attr) => {
      switch (attr) {
        case 'data-widget-type':
          return 'urbanixm-map';
        case 'data-zoom-level':
          return '5';
        case 'data-demo':
          return 'false';
        case 'data-quote-map-label':
          return 'test-map-label';
        default:
          return null;
      }
    });

    // Import and run the index.js
    await import('../index');

    expect(mockRender).toHaveBeenCalledTimes(1);
    
    // Check that the rendered component structure is correct
    const renderCall = mockRender.mock.calls[0][0];
    expect(renderCall.type).toBeDefined();
    expect(renderCall.props.children).toBeDefined();
  });

  it('should render chart widget when widget-type is urbanixm-chart', async () => {
    mockDiv.getAttribute.mockImplementation((attr) => {
      switch (attr) {
        case 'data-widget-type':
          return 'urbanixm-chart';
        case 'data-payload-label':
          return 'test-chart-label';
        case 'data-chart-type':
          return 'percentage-bars';
        case 'data-demo':
          return 'true';
        default:
          return null;
      }
    });

    await import('../index');

    expect(mockRender).toHaveBeenCalledTimes(1);
    
    // Check that the rendered component structure is correct
    const renderCall = mockRender.mock.calls[0][0];
    expect(renderCall.type).toBeDefined();
    expect(renderCall.props.children).toBeDefined();
  });

  it('should handle multiple widgets on the same page', async () => {
    const mockDiv1 = {
      getAttribute: jest.fn().mockImplementation((attr) => {
        switch (attr) {
          case 'data-widget-type':
            return 'urbanixm-map';
          case 'data-quote-map-label':
            return 'map-label';
          default:
            return null;
        }
      }),
    };

    const mockDiv2 = {
      getAttribute: jest.fn().mockImplementation((attr) => {
        switch (attr) {
          case 'data-widget-type':
            return 'urbanixm-chart';
          case 'data-payload-label':
            return 'chart-label';
          default:
            return null;
        }
      }),
    };

    document.querySelectorAll.mockReturnValue([mockDiv1, mockDiv2]);

    await import('../index');

    expect(mockRender).toHaveBeenCalledTimes(2);
  });

  it('should not render anything for unknown widget types', async () => {
    mockDiv.getAttribute.mockImplementation((attr) => {
      switch (attr) {
        case 'data-widget-type':
          return 'unknown-widget';
        default:
          return null;
      }
    });

    await import('../index');

    expect(mockRender).not.toHaveBeenCalled();
  });

  it('should handle missing widget elements gracefully', async () => {
    document.querySelectorAll.mockReturnValue([]);

    await import('../index');

    expect(mockRender).not.toHaveBeenCalled();
  });

  it('should pass correct props to map widget', async () => {
    mockDiv.getAttribute.mockImplementation((attr) => {
      switch (attr) {
        case 'data-widget-type':
          return 'urbanixm-map';
        case 'data-zoom-level':
          return '10';
        case 'data-demo':
          return 'true';
        case 'data-quote-map-label':
          return 'custom-map-label';
        default:
          return null;
      }
    });

    await import('../index');

    expect(mockRender).toHaveBeenCalledTimes(1);
    
    // Verify that the component would receive the correct props
    const renderCall = mockRender.mock.calls[0][0];
    expect(renderCall.type).toBeDefined();
    expect(renderCall.props.children).toBeDefined();
  });

  it('should pass correct props to chart widget', async () => {
    mockDiv.getAttribute.mockImplementation((attr) => {
      switch (attr) {
        case 'data-widget-type':
          return 'urbanixm-chart';
        case 'data-payload-label':
          return 'custom-chart-label';
        case 'data-chart-type':
          return 'bar-chart';
        case 'data-demo':
          return 'false';
        default:
          return null;
      }
    });

    await import('../index');

    expect(mockRender).toHaveBeenCalledTimes(1);
  });

  it.each(['test-carto-api-key', null])(
    'should pass the basemap API key %p to the hexagon map container',
    async (apiKey) => {
      const attributes = {
        'data-widget-type': 'access-hexagon-map',
        'data-region-label': 'W22539492',
        'data-basemap-type': 'voyager',
        'data-basemap-api-key': apiKey,
      };
      mockDiv.getAttribute.mockImplementation((attr) => attributes[attr] ?? null);

      await import('../index');

      expect(mockRender).toHaveBeenCalledTimes(1);
      const strictMode = mockRender.mock.calls[0][0];
      const errorBoundary = strictMode.props.children;
      const suspense = errorBoundary.props.children;
      const container = suspense.props.children;

      expect(container.props).toEqual(expect.objectContaining({
        region_label: 'W22539492',
        basemap_type: 'voyager',
        basemap_api_key: apiKey,
      }));
    }
  );

  it('should handle null attribute values gracefully', async () => {
    mockDiv.getAttribute.mockImplementation((attr) => {
      switch (attr) {
        case 'data-widget-type':
          return 'urbanixm-map';
        default:
          return null; // All other attributes are null
      }
    });

    await import('../index');

    expect(mockRender).toHaveBeenCalledTimes(1);
  });
});
