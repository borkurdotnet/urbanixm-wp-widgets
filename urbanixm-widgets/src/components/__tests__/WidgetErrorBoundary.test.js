import React from 'react';
import { render, screen } from '@testing-library/react';
import WidgetErrorBoundary from '../WidgetErrorBoundary';

// Component that throws an error
const ThrowError = ({ shouldThrow = false }) => {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>Widget content</div>;
};

describe('WidgetErrorBoundary', () => {
  it('should render children when there is no error', () => {
    render(
      <WidgetErrorBoundary widgetType="map">
        <div>Widget content</div>
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Widget content')).toBeInTheDocument();
  });

  it('should render widget-specific error message for map', () => {
    render(
      <WidgetErrorBoundary widgetType="map">
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Widget Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Unable to load the map widget/)).toBeInTheDocument();
  });

  it('should render widget-specific error message for chart', () => {
    render(
      <WidgetErrorBoundary widgetType="chart">
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Widget Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Unable to load the chart widget/)).toBeInTheDocument();
  });

  it('should render default error message for unknown widget type', () => {
    render(
      <WidgetErrorBoundary widgetType="unknown">
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Widget Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Unable to load the widget/)).toBeInTheDocument();
  });

  it('should render default error message when no widget type provided', () => {
    render(
      <WidgetErrorBoundary>
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Widget Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Unable to load the widget/)).toBeInTheDocument();
  });

  it('should show error suggestions', () => {
    render(
      <WidgetErrorBoundary widgetType="map">
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Possible solutions:')).toBeInTheDocument();
    expect(screen.getByText('Check your internet connection')).toBeInTheDocument();
    expect(screen.getByText('Refresh the page')).toBeInTheDocument();
    expect(screen.getByText('Contact support if the problem persists')).toBeInTheDocument();
  });

  it('should show urbanixm branding', () => {
    render(
      <WidgetErrorBoundary widgetType="map">
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(screen.getByText('Powered by')).toBeInTheDocument();
    expect(screen.getByText((content, element) => {
      return element.tagName.toLowerCase() === 'strong' && content.includes('urban');
    })).toBeInTheDocument();
    expect(screen.getByText((content, element) => {
      return element.tagName.toLowerCase() !== 'strong' && content.includes('ixm');
    })).toBeInTheDocument();
    
    const link = screen.getByRole('link', { name: 'Visit Urbanixm website' });
    expect(link).toHaveAttribute('href', 'https://urbanixm.com/');
  });

  it('should pass through additional props to ErrorBoundary', () => {
    const onError = jest.fn();
    
    render(
      <WidgetErrorBoundary widgetType="map" onError={onError}>
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    // Error should still be caught and displayed
    expect(screen.getByText('Widget Unavailable')).toBeInTheDocument();
  });

  it('should have proper CSS classes for styling', () => {
    render(
      <WidgetErrorBoundary widgetType="map">
        <ThrowError shouldThrow={true} />
      </WidgetErrorBoundary>
    );

    expect(document.querySelector('.urbanixm-container')).toBeInTheDocument();
    expect(document.querySelector('.urbanixm-widget-error')).toBeInTheDocument();
    expect(document.querySelector('.urbanixm-error-icon')).toBeInTheDocument();
    expect(document.querySelector('.urbanixm-error-suggestions')).toBeInTheDocument();
    expect(document.querySelector('.urbanixm-powered-by')).toBeInTheDocument();
  });
});
