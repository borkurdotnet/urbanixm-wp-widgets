import React, { useRef, Suspense } from 'react';
import { useUrbanixmData } from './hooks';
import { AccessHexagonMap, ErrorBoundary } from './components';

function AccessHexagonMapContainer(props) {
    const mapRef = useRef();

    const data_label = "service_access_level_" + props.region_label;

    const { data: hexagonData, loading: hexagonLoading, error: hexagonError } = useUrbanixmData(
        data_label, 
        props.is_demo,
        props.url_prefix,
        props.url_suffix
    );

    const zoomLevel = props.zoom_level ? Number(props.zoom_level) : 1;
    const isLoading = hexagonLoading;
    const hasError = hexagonError;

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
    if (!hexagonData) {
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
                Service Access Level: N/A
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
                        <AccessHexagonMap
                            mapRef={mapRef}
                            hexagonData={hexagonData}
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

export default AccessHexagonMapContainer;