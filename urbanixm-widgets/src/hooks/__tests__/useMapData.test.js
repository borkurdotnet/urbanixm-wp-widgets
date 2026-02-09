import { renderHook } from '@testing-library/react';
import { useMapPlaces, useMapConfig, useHexagonMapConfig } from '../useMapData';

describe('useMapPlaces', () => {
  it('should return empty structure when no quote data', () => {
    const { result } = renderHook(() => useMapPlaces(null));
    
    expect(result.current).toEqual({
      global: [],
      countries: [],
      towns: [],
      isEmpty: true,
    });
  });

  it('should return empty structure when quote data has no places', () => {
    const quoteData = { someOtherData: 'test' };
    const { result } = renderHook(() => useMapPlaces(quoteData));
    
    expect(result.current).toEqual({
      global: [],
      countries: [],
      towns: [],
      isEmpty: true,
    });
  });

  it('should categorize places correctly', () => {
    const quoteData = {
      places: {
        place1: {
          place: { place_type: 'town' },
          name: 'Test Town',
        },
        place2: {
          place: { place_type: 'country' },
          name: 'Test Country',
        },
        place3: {
          place: { place_type: 'global' },
          name: 'Test Global',
        },
      },
    };

    const { result } = renderHook(() => useMapPlaces(quoteData));
    
    expect(result.current.towns).toHaveLength(1);
    expect(result.current.countries).toHaveLength(1);
    expect(result.current.global).toHaveLength(1);
    expect(result.current.isEmpty).toBe(false);
    
    expect(result.current.towns[0].name).toBe('Test Town');
    expect(result.current.countries[0].name).toBe('Test Country');
    expect(result.current.global[0].name).toBe('Test Global');
  });

  it('should handle unknown place types', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    const quoteData = {
      places: {
        place1: {
          place: { place_type: 'unknown' },
          name: 'Unknown Place',
        },
      },
    };

    const { result } = renderHook(() => useMapPlaces(quoteData));
    
    expect(result.current.towns).toHaveLength(0);
    expect(result.current.countries).toHaveLength(0);
    expect(result.current.global).toHaveLength(0);
    expect(result.current.isEmpty).toBe(true);
    expect(consoleSpy).toHaveBeenCalledWith('Unknown place type: unknown');

    process.env.NODE_ENV = originalEnv;
    consoleSpy.mockRestore();
  });

  it('should not warn in production for unknown place types', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const quoteData = {
      places: {
        place1: {
          place: { place_type: 'unknown' },
          name: 'Unknown Place',
        },
      },
    };

    renderHook(() => useMapPlaces(quoteData));
    
    expect(consoleSpy).not.toHaveBeenCalled();

    process.env.NODE_ENV = originalEnv;
    consoleSpy.mockRestore();
  });

  it('should memoize results correctly', () => {
    const quoteData = {
      places: {
        place1: {
          place: { place_type: 'town' },
          name: 'Test Town',
        },
      },
    };

    const { result, rerender } = renderHook(
      ({ data }) => useMapPlaces(data),
      { initialProps: { data: quoteData } }
    );

    const firstResult = result.current;

    // Rerender with same data
    rerender({ data: quoteData });
    
    expect(result.current).toBe(firstResult); // Should be same reference

    // Rerender with different data
    const newQuoteData = {
      places: {
        place2: {
          place: { place_type: 'country' },
          name: 'Test Country',
        },
      },
    };

    rerender({ data: newQuoteData });
    
    expect(result.current).not.toBe(firstResult); // Should be different reference
    expect(result.current.countries).toHaveLength(1);
    expect(result.current.towns).toHaveLength(0);
  });
});

describe('useMapConfig', () => {
  it('should return default config when no zoom level provided', () => {
    const { result } = renderHook(() => useMapConfig());
    
    expect(result.current).toEqual({
      zoomLevel: 1,
      defaultCenter: [50.0, 0.0],
    });
  });

  it('should parse string zoom level to number', () => {
    const { result } = renderHook(() => useMapConfig('5'));
    
    expect(result.current.zoomLevel).toBe(5);
    expect(result.current.defaultCenter).toEqual([50.0, 0.0]);
  });

  it('should handle numeric zoom level', () => {
    const { result } = renderHook(() => useMapConfig(10));
    
    expect(result.current.zoomLevel).toBe(10);
    expect(result.current.defaultCenter).toEqual([50.0, 0.0]);
  });

  it('should handle zero zoom level', () => {
    const { result } = renderHook(() => useMapConfig(0));
    
    expect(result.current.zoomLevel).toBe(0);
  });

  it('should handle invalid zoom level strings', () => {
    const { result } = renderHook(() => useMapConfig('invalid'));
    
    expect(result.current.zoomLevel).toBeNaN();
  });

  it('should memoize results correctly', () => {
    const { result, rerender } = renderHook(
      ({ zoom }) => useMapConfig(zoom),
      { initialProps: { zoom: 5 } }
    );

    const firstResult = result.current;

    // Rerender with same zoom
    rerender({ zoom: 5 });
    
    expect(result.current).toBe(firstResult);

    // Rerender with different zoom
    rerender({ zoom: 10 });
    
    expect(result.current).not.toBe(firstResult);
    expect(result.current.zoomLevel).toBe(10);
  });
});

describe('useHexagonMapConfig', () => {
  describe('empty FeatureCollection', () => {
    it('should return default center and null bounds for empty features array', () => {
      const hexagonData = { type: 'FeatureCollection', features: [] };
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      expect(result.current).toEqual({
        zoomLevel: 10,
        defaultCenter: [50.0, 0.0],
        bounds: null,
      });
    });

    it('should return default center and null bounds for null hexagonData', () => {
      const { result } = renderHook(() => useHexagonMapConfig(10, null));
      
      expect(result.current).toEqual({
        zoomLevel: 10,
        defaultCenter: [50.0, 0.0],
        bounds: null,
      });
    });

    it('should return default center and null bounds for undefined hexagonData', () => {
      const { result } = renderHook(() => useHexagonMapConfig(10, undefined));
      
      expect(result.current).toEqual({
        zoomLevel: 10,
        defaultCenter: [50.0, 0.0],
        bounds: null,
      });
    });

    it('should return default center and null bounds when features have no coordinates', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          { type: 'Feature', geometry: null, properties: {} }
        ]
      };
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      expect(result.current).toEqual({
        zoomLevel: 10,
        defaultCenter: [50.0, 0.0],
        bounds: null,
      });
    });
  });

  describe('polygons with coordinates (bounds + center)', () => {
    it('should calculate correct bounds and center for single polygon', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [10.0, 20.0], // lng, lat
                  [15.0, 20.0],
                  [15.0, 25.0],
                  [10.0, 25.0],
                  [10.0, 20.0]
                ]
              ]
            },
            properties: {}
          }
        ]
      };
      
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      expect(result.current.defaultCenter).toEqual([22.5, 12.5]); // [avgLat, avgLng]
      expect(result.current.bounds).toEqual([
        [20.0, 10.0], // [minLat, minLng]
        [25.0, 15.0]  // [maxLat, maxLng]
      ]);
      expect(result.current.zoomLevel).toBe(10);
    });

    it('should calculate correct bounds and center for multiple polygons', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [10.0, 20.0],
                  [15.0, 20.0],
                  [15.0, 25.0],
                  [10.0, 25.0],
                  [10.0, 20.0]
                ]
              ]
            },
            properties: {}
          },
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [20.0, 30.0],
                  [25.0, 30.0],
                  [25.0, 35.0],
                  [20.0, 35.0],
                  [20.0, 30.0]
                ]
              ]
            },
            properties: {}
          }
        ]
      };
      
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      // Center should be average of all coordinates
      expect(result.current.defaultCenter).toEqual([27.5, 17.5]); // [(20+35)/2, (10+25)/2]
      // Bounds should encompass all polygons
      expect(result.current.bounds).toEqual([
        [20.0, 10.0], // [minLat, minLng]
        [35.0, 25.0]  // [maxLat, maxLng]
      ]);
    });

    it('should handle nested coordinate arrays (MultiPolygon)', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'MultiPolygon',
              coordinates: [
                [
                  [
                    [10.0, 20.0],
                    [15.0, 20.0],
                    [15.0, 25.0],
                    [10.0, 20.0]
                  ]
                ],
                [
                  [
                    [30.0, 40.0],
                    [35.0, 40.0],
                    [35.0, 45.0],
                    [30.0, 40.0]
                  ]
                ]
              ]
            },
            properties: {}
          }
        ]
      };
      
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      expect(result.current.defaultCenter).toEqual([32.5, 22.5]);
      expect(result.current.bounds).toEqual([
        [20.0, 10.0],
        [45.0, 35.0]
      ]);
    });

    it('should handle Point geometry type', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [10.0, 20.0] // [lng, lat]
            },
            properties: {}
          }
        ]
      };
      
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      expect(result.current.defaultCenter).toEqual([20.0, 10.0]);
      expect(result.current.bounds).toEqual([
        [20.0, 10.0],
        [20.0, 10.0]
      ]);
    });

    it('should handle LineString geometry type', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: [
                [10.0, 20.0],
                [15.0, 25.0],
                [20.0, 30.0]
              ]
            },
            properties: {}
          }
        ]
      };
      
      const { result } = renderHook(() => useHexagonMapConfig(10, hexagonData));
      
      expect(result.current.defaultCenter).toEqual([25.0, 15.0]);
      expect(result.current.bounds).toEqual([
        [20.0, 10.0],
        [30.0, 20.0]
      ]);
    });
  });

  describe('manual zoom parsing behavior', () => {
    it('should use default zoom level 10 when no zoom level provided', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };
      const { result } = renderHook(() => useHexagonMapConfig(undefined, hexagonData));
      
      expect(result.current.zoomLevel).toBe(10);
    });

    it('should use default zoom level 10 when zoom level is null', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };
      const { result } = renderHook(() => useHexagonMapConfig(null, hexagonData));
      
      expect(result.current.zoomLevel).toBe(10);
    });

    it('should parse string zoom level to number', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };
      const { result } = renderHook(() => useHexagonMapConfig('15', hexagonData));
      
      expect(result.current.zoomLevel).toBe(15);
    });

    it('should handle numeric zoom level', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };
      const { result } = renderHook(() => useHexagonMapConfig(8, hexagonData));
      
      expect(result.current.zoomLevel).toBe(8);
    });

    it('should handle zero zoom level', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };
      const { result } = renderHook(() => useHexagonMapConfig(0, hexagonData));
      
      expect(result.current.zoomLevel).toBe(0);
    });

    it('should handle invalid zoom level strings', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };
      const { result } = renderHook(() => useHexagonMapConfig('invalid', hexagonData));
      
      expect(result.current.zoomLevel).toBeNaN();
    });
  });

  describe('memoization', () => {
    it('should memoize results correctly with same inputs', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [[[10.0, 20.0], [15.0, 20.0], [15.0, 25.0], [10.0, 20.0]]]
            },
            properties: {}
          }
        ]
      };

      const { result, rerender } = renderHook(
        ({ zoom, data }) => useHexagonMapConfig(zoom, data),
        { initialProps: { zoom: 10, data: hexagonData } }
      );

      const firstResult = result.current;

      // Rerender with same inputs
      rerender({ zoom: 10, data: hexagonData });
      
      expect(result.current).toBe(firstResult); // Should be same reference
    });

    it('should recompute when zoom level changes', () => {
      const hexagonData = {
        type: 'FeatureCollection',
        features: []
      };

      const { result, rerender } = renderHook(
        ({ zoom, data }) => useHexagonMapConfig(zoom, data),
        { initialProps: { zoom: 10, data: hexagonData } }
      );

      const firstResult = result.current;

      // Rerender with different zoom
      rerender({ zoom: 15, data: hexagonData });
      
      expect(result.current).not.toBe(firstResult);
      expect(result.current.zoomLevel).toBe(15);
    });

    it('should recompute when hexagonData changes', () => {
      const hexagonData1 = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [[[10.0, 20.0], [15.0, 20.0], [15.0, 25.0], [10.0, 20.0]]]
            },
            properties: {}
          }
        ]
      };

      const hexagonData2 = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [[[30.0, 40.0], [35.0, 40.0], [35.0, 45.0], [30.0, 40.0]]]
            },
            properties: {}
          }
        ]
      };

      const { result, rerender } = renderHook(
        ({ zoom, data }) => useHexagonMapConfig(zoom, data),
        { initialProps: { zoom: 10, data: hexagonData1 } }
      );

      const firstResult = result.current;
      expect(firstResult.defaultCenter).toEqual([22.5, 12.5]);

      // Rerender with different data
      rerender({ zoom: 10, data: hexagonData2 });
      
      expect(result.current).not.toBe(firstResult);
      expect(result.current.defaultCenter).toEqual([42.5, 32.5]);
    });
  });
});
