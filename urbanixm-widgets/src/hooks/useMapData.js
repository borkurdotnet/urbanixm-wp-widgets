import { useMemo } from 'react';

/**
 * Custom hook for processing map quote data into categorized place markers
 * @param {Object} quoteData - The quote data containing places
 * @returns {Object} { global, countries, towns, isEmpty }
 */
export const useMapPlaces = (quoteData) => {
  const processedPlaces = useMemo(() => {
    if (!quoteData?.places) {
      return { global: [], countries: [], towns: [], isEmpty: true };
    }

    const global = [];
    const countries = [];
    const towns = [];

    Object.keys(quoteData.places).forEach((key) => {
      const place = quoteData.places[key];
      const placeType = place.place?.place_type;

      switch (placeType) {
        case 'town':
          towns.push(place);
          break;
        case 'country':
          countries.push(place);
          break;
        case 'global':
          global.push(place);
          break;
        default:
          if (process.env.NODE_ENV === 'development') {
            console.warn(`Unknown place type: ${placeType}`);
          }
      }
    });

    return {
      global,
      countries,
      towns,
      isEmpty:
        global.length === 0 && countries.length === 0 && towns.length === 0,
    };
  }, [quoteData]);

  return processedPlaces;
};

/**
 * Utility function to calculate bounds from GeoJSON data
 * @param {Object} geoJsonData - The GeoJSON data
 * @returns {Object} { center, bounds }
 */
const calculateGeoJsonBounds = (geoJsonData) => {
  if (!geoJsonData || !geoJsonData.features || geoJsonData.features.length === 0) {
    return { center: [50.0, 0.0], bounds: null };
  }

  let minLat = Infinity, maxLat = -Infinity;
  let minLng = Infinity, maxLng = -Infinity;
  let hasCoordinates = false;

  geoJsonData.features.forEach(feature => {
    if (feature.geometry && feature.geometry.coordinates) {
      const coords = feature.geometry.coordinates;
      
      // Handle different geometry types
      const flattenCoords = (coordArray) => {
        if (typeof coordArray[0] === 'number') {
          // This is a [lng, lat] pair
          const [lng, lat] = coordArray;
          minLng = Math.min(minLng, lng);
          maxLng = Math.max(maxLng, lng);
          minLat = Math.min(minLat, lat);
          maxLat = Math.max(maxLat, lat);
          hasCoordinates = true;
        } else {
          // This is a nested array, recurse
          coordArray.forEach(flattenCoords);
        }
      };
      
      flattenCoords(coords);
    }
  });

  // If no valid coordinates were found, return default values
  if (!hasCoordinates) {
    return { center: [50.0, 0.0], bounds: null };
  }

  const center = [
    (minLat + maxLat) / 2,
    (minLng + maxLng) / 2
  ];
  
  const bounds = [
    [minLat, minLng],
    [maxLat, maxLng]
  ];

  return { center, bounds };
};

/**
 * Custom hook for map configuration and settings
 * @param {string|number} zoomLevel - The zoom level prop
 * @returns {Object} { zoomLevel, defaultCenter }
 */
export const useMapConfig = (zoomLevel) => {
  const config = useMemo(() => {
    const parsedZoomLevel = (zoomLevel !== null && zoomLevel !== undefined) ? Number(zoomLevel) : 1;
    const defaultCenter = [50.0, 0.0];

    return {
      zoomLevel: parsedZoomLevel,
      defaultCenter,
    };
  }, [zoomLevel]);

  return config;
};

/**
 * Custom hook for hexagon map configuration with automatic bounds calculation
 * @param {string|number} zoomLevel - The zoom level prop
 * @param {Object} hexagonData - The hexagon GeoJSON data
 * @returns {Object} { zoomLevel, defaultCenter, bounds }
 */
export const useHexagonMapConfig = (zoomLevel, hexagonData) => {
  const config = useMemo(() => {
    const parsedZoomLevel = (zoomLevel !== null && zoomLevel !== undefined) ? Number(zoomLevel) : 10;
    const { center, bounds } = calculateGeoJsonBounds(hexagonData);

    return {
      zoomLevel: parsedZoomLevel,
      defaultCenter: center,
      bounds,
    };
  }, [zoomLevel, hexagonData]);

  return config;
};
