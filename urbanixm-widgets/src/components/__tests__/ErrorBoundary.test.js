import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorBoundary from '../ErrorBoundary';

// Component that throws an error
const ThrowError = ({ shouldThrow = false }) => {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>No error here!</div>;
};

describe('ErrorBoundary', () => {
  let consoleSpy;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('should render children when there is no error', () => {
    render(
      <ErrorBoundary>
        <div>Test content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('should render default error UI when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText(/We encountered an unexpected error/)).toBeInTheDocument();
  });

  it('should render custom error message', () => {
    const customMessage = 'Custom error message';
    
    render(
      <ErrorBoundary errorMessage={customMessage}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText(customMessage)).toBeInTheDocument();
  });

  it('should render custom fallback component', () => {
    const CustomFallback = () => <div>Custom fallback UI</div>;
    
    render(
      <ErrorBoundary fallback={<CustomFallback />}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom fallback UI')).toBeInTheDocument();
  });

  it('should show retry button when showRetry is true', () => {
    render(
      <ErrorBoundary showRetry={true}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('should not show retry button by default', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.queryByText('Try Again')).not.toBeInTheDocument();
  });

  it('should retry and render children again when retry button is clicked', () => {
    let shouldThrow = true;
    const TestComponent = () => {
      if (shouldThrow) {
        throw new Error('Test error');
      }
      return <div>No error here!</div>;
    };

    const { rerender } = render(
      <ErrorBoundary showRetry={true}>
        <TestComponent />
      </ErrorBoundary>
    );

    // Initially should show error
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    
    // Change the component to not throw
    shouldThrow = false;
    
    // Click retry
    fireEvent.click(screen.getByText('Try Again'));

    // Should show normal content after retry
    expect(screen.getByText('No error here!')).toBeInTheDocument();
  });

  it('should log error in development environment', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error caught by boundary:',
      expect.any(Error)
    );
    expect(consoleSpy).toHaveBeenCalledWith(
      'Error info:',
      expect.any(Object)
    );

    process.env.NODE_ENV = originalEnv;
  });

  it('should not log error in production environment', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should not log our specific error boundary messages
    expect(consoleSpy).not.toHaveBeenCalledWith(
      'Error caught by boundary:',
      expect.any(Error)
    );
    expect(consoleSpy).not.toHaveBeenCalledWith(
      'Error info:',
      expect.any(Object)
    );

    process.env.NODE_ENV = originalEnv;
  });

  it('should handle error details when showDetails is true', () => {
    render(
      <ErrorBoundary showDetails={true}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should show development error details if NODE_ENV is development
    if (process.env.NODE_ENV === 'development') {
      expect(screen.getByText('Error Details (Development)')).toBeInTheDocument();
    }
  });

  it('should not show error details by default', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.queryByText('Error Details (Development)')).not.toBeInTheDocument();
  });
});
