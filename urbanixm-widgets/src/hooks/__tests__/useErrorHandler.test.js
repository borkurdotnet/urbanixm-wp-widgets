import { renderHook, act } from '@testing-library/react';
import { useErrorHandler } from '../useErrorHandler';

describe('useErrorHandler', () => {
  let consoleSpy;
  let originalEnv;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
  });

  afterEach(() => {
    consoleSpy.mockRestore();
    process.env.NODE_ENV = originalEnv;
  });

  it('should handle error and log to console', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Test error');
    const context = 'Test context';

    act(() => {
      result.current.handleError(testError, context);
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      `Error in ${context}:`,
      testError
    );
  });

  it('should handle error without context', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Test error');

    act(() => {
      result.current.handleError(testError);
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error in unknown context:',
      testError
    );
  });

  it('should handle string errors', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = 'String error message';
    const context = 'Test context';

    act(() => {
      result.current.handleError(testError, context);
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      `Error in ${context}:`,
      testError
    );
  });

  it('should handle null/undefined errors', () => {
    const { result } = renderHook(() => useErrorHandler());
    const context = 'Test context';

    act(() => {
      result.current.handleError(null, context);
      result.current.handleError(undefined, context);
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      `Error in ${context}:`,
      null
    );
    expect(consoleSpy).toHaveBeenCalledWith(
      `Error in ${context}:`,
      undefined
    );
  });

  it('should maintain stable reference', () => {
    const { result, rerender } = renderHook(() => useErrorHandler());
    const firstHandler = result.current.handleError;

    rerender();

    expect(result.current.handleError).toBe(firstHandler);
  });
});
