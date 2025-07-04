import React from 'react';
import PropTypes from 'prop-types';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError() {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error caught by boundary:', error);
      console.error('Error info:', errorInfo);
    }

    // You can also log the error to an error reporting service here
    this.setState({
      error: error,
      errorInfo: errorInfo,
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <section className="urbanixm-container" role="alert" aria-label="Error">
          <div className="urbanixm-error-boundary">
            <div className="urbanixm-error-icon" aria-hidden="true">⚠️</div>
            <h3 id="error-title">Something went wrong</h3>
            <p id="error-message">
              {this.props.errorMessage ||
                'We encountered an unexpected error while loading this widget.'}
            </p>
            {this.props.showRetry && (
              <button
                onClick={this.handleRetry}
                className="urbanixm-retry-button"
                aria-describedby="error-message"
                type="button"
              >
                Try Again
              </button>
            )}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="urbanixm-error-details">
                <summary>Error Details (Development)</summary>
                <pre role="log" aria-label="Error stack trace">{this.state.error && this.state.error.toString()}</pre>
                <pre role="log" aria-label="Component stack trace">{this.state.errorInfo.componentStack}</pre>
              </details>
            )}
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
  errorMessage: PropTypes.string,
  showRetry: PropTypes.bool,
};

ErrorBoundary.defaultProps = {
  showRetry: false,
};

export default ErrorBoundary;
