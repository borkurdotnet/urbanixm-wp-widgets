import { useState, useCallback } from 'react';

/**
 * Custom hook for error handling and reporting
 * @returns {Object} { error, setError, clearError, handleError }
 */
export const useErrorHandler = () => {
  const [error, setError] = useState(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const handleError = useCallback((error, context = 'unknown context') => {
    const errorInfo = {
      message: error?.message || String(error) || 'Unknown error',
      stack: error?.stack,
      context,
      timestamp: new Date().toISOString(),
    };

    setError(errorInfo);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`Error in ${context}:`, error);
    }

    // You could also send to error reporting service here
    // errorReportingService.captureException(error, { context });
  }, []);

  return {
    error,
    setError,
    clearError,
    handleError,
  };
};

/**
 * Higher-order hook that wraps other hooks with error handling
 * @param {Function} hookFn - The hook function to wrap
 * @param {string} hookName - Name of the hook for error reporting
 * @returns {Function} Wrapped hook function
 */
export const withErrorHandling = (hookFn, hookName) => {
  return (...args) => {
    const { handleError } = useErrorHandler();

    try {
      return hookFn(...args);
    } catch (error) {
      handleError(error, `Hook: ${hookName}`);
      // Return safe defaults
      return {
        data: null,
        loading: false,
        error: error,
      };
    }
  };
};
