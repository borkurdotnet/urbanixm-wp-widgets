import { renderHook } from '@testing-library/react';
import { useMapPlaces, useMapConfig } from '../useMapData';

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
