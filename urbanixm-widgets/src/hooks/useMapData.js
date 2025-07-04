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
