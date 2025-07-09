import React, { useRef, Suspense } from 'react';
import PropTypes from 'prop-types';
import './Urbanixm.css';
import { useCoastData, useUrbanixmData } from './hooks';
import { ErrorBoundary } from './components';

// Lazy load the heavy Leaflet components
const UrbanixmMapLeaflet = React.lazy(() => import('./MapComponents'));

function UrbanixmMap(props) {
  const mapRef = useRef();
  
  // Use custom hooks for data fetching
  const { data: coast, loading: coastLoading, error: coastError } = useCoastData();
  const { data: quoteData, loading: quoteLoading, error: quoteError } = useUrbanixmData(
    props.quote_map_label, 
    props.is_demo,
    props.url_prefix,
    props.url_suffix
  );

  const zoomLevel = props.zoom_level ? Number(props.zoom_level) : 1;
  const isLoading = coastLoading || quoteLoading;
  const hasError = coastError || quoteError;

  // Handle loading states
  if (isLoading) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Map Widget">
        <div className="urbanixm-loading" role="status" aria-live="polite">
          <p>Loading data...</p>
        </div>
      </section>
    );
  }

  // Handle error states
  if (hasError) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Map Widget">
        <div className="urbanixm-error" role="alert" aria-live="assertive">
          <p>Error loading map data. Please try again later.</p>
        </div>
      </section>
    );
  }

  // Handle missing data
  if (!coast || !quoteData) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Map Widget">
        <div className="urbanixm-error" role="alert" aria-live="polite">
          <p>No data available</p>
        </div>
      </section>
    );
  }

  try {
    return (
      <section className="urbanixm-container" role="main" aria-label="Interactive Map Widget">
        <header className="urbanixm-header">
          <h2 className="urbanixm-header-label" id="map-title">
            Map: {quoteData.title}
          </h2>
        </header>
        <Suspense
          fallback={
            <div className="urbanixm-loading" role="status" aria-live="polite">
              <p>Loading map...</p>
            </div>
          }
        >
          <ErrorBoundary 
            errorMessage="Failed to load map components. This may be due to a rendering issue."
          >
            <div role="application" aria-labelledby="map-title" aria-describedby="map-description">
              <div id="map-description" className="sr-only">
                Interactive map showing urban data visualization. Use keyboard navigation to explore map features.
              </div>
              <UrbanixmMapLeaflet
                mapRef={mapRef}
                coast={coast}
                quoteData={quoteData}
                zoomLevel={zoomLevel}
              />
            </div>
          </ErrorBoundary>
        </Suspense>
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
      </section>
    );
  } catch (e) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Map Widget">
        <div className="urbanixm-error" role="alert" aria-live="assertive">
          <p>Encountered error while loading map</p>
        </div>
      </section>
    );
  }
}

UrbanixmMap.propTypes = {
  quote_map_label: PropTypes.string.isRequired,
  zoom_level: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  is_demo: PropTypes.string,
  url_prefix: PropTypes.string,
  url_suffix: PropTypes.string,
};

export default UrbanixmMap;
