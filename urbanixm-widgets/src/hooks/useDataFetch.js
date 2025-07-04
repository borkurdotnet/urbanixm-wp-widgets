import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/**
 * Custom hook for fetching data with loading states and error handling
 * @param {string} url - The URL to fetch data from
 * @param {any} fallbackData - Fallback data for demo mode
 * @param {boolean} isDemo - Whether to use demo mode
 * @param {Array} dependencies - Dependencies to trigger refetch
 * @returns {Object} { data, loading, error, refetch }
 */
export const useDataFetch = (url, fallbackData, isDemo, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!url); // Only set loading to true if we have a URL
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!url) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isDemo === 'true' || isDemo === true) {
        // Use fallback data for demo mode
        setData(fallbackData);
      } else {
        const response = await axios.get(url);
        setData(response.data);
      }
    } catch (err) {
      setError(err);
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.warn('Data fetch failed:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [url, fallbackData, isDemo]);

  useEffect(() => {
    fetchData();
  }, [fetchData, ...dependencies]);

  const refetch = () => {
    fetchData();
  };

  return { data, loading, error, refetch };
};

/**
 * Custom hook specifically for fetching Urbanixm widget data
 * @param {string} dataLabel - The data label for the API endpoint
 * @param {boolean} isDemo - Whether to use demo mode
 * @returns {Object} { data, loading, error, refetch }
 */
export const useUrbanixmData = (dataLabel, isDemo) => {
  const url = `https://www.urbanixm.com/widget-data/urbanixm/${dataLabel}.json`;
  const fallbackData = isDemo
    ? require(`../data/urbanixm/${dataLabel}.json`)
    : null;

  return useDataFetch(url, fallbackData, isDemo, [dataLabel, isDemo]);
};

/**
 * Custom hook for fetching coast data
 * @param {boolean} isDemo - Whether to use demo mode
 * @returns {Object} { data, loading, error, refetch }
 */
export const useCoastData = (isDemo) => {
  const url = 'https://www.urbanixm.com/widget-data/urbanixm/coast.json';
  const fallbackData = isDemo ? require('../data/urbanixm/coast.json') : null;

  return useDataFetch(url, fallbackData, isDemo, [isDemo]);
};
