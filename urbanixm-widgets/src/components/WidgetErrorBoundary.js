import React from 'react';
import PropTypes from 'prop-types';
import ErrorBoundary from './ErrorBoundary';

/**
 * Specialized error boundary for Urbanixm widgets
 */
function WidgetErrorBoundary({ children, widgetType, ...props }) {
  const getErrorMessage = () => {
    switch (widgetType) {
      case 'map':
        return 'Unable to load the map widget. This may be due to network issues or data problems.';
      case 'chart':
        return 'Unable to load the chart widget. This may be due to network issues or data problems.';
      default:
        return 'Unable to load the widget. This may be due to network issues or data problems.';
    }
  };

  const fallbackUI = (
    <section className="urbanixm-container" role="alert" aria-label="Widget Error">
      <div className="urbanixm-widget-error">
        <div className="urbanixm-error-icon" aria-hidden="true">📊</div>
        <h3 id="widget-error-title">Widget Unavailable</h3>
        <p id="widget-error-message">{getErrorMessage()}</p>
        <section className="urbanixm-error-suggestions" aria-labelledby="suggestions-title">
          <h4 id="suggestions-title">Possible solutions:</h4>
          <ul>
            <li>Check your internet connection</li>
            <li>Refresh the page</li>
            <li>Contact support if the problem persists</li>
          </ul>
        </section>
        <footer className="urbanixm-powered-by">
          Powered by{' '}
          <a 
            href="https://urbanixm.com/"
            aria-label="Visit Urbanixm website"
            target="_blank"
            rel="noopener noreferrer"
          >
            <strong>urban</strong>ixm
          </a>
        </footer>
      </div>
    </section>
  );

  return (
    <ErrorBoundary
      fallback={fallbackUI}
      errorMessage={getErrorMessage()}
      {...props}
    >
      {children}
    </ErrorBoundary>
  );
}

WidgetErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  widgetType: PropTypes.oneOf(['map', 'chart']).isRequired,
};

export default WidgetErrorBoundary;
