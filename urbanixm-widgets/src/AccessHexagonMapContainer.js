import React, { useRef, Suspense } from 'react';
import { useUrbanixmData } from './hooks';
import { AccessHexagonMap, ErrorBoundary } from './components';
import './Urbanixm.css';

function AccessHexagonMapContainer(props) {
    const mapRef = useRef();

    const data_label = "service_access_level_" + props.region_label;
    const metadata_label = "service_access_level_" + props.region_label + "_metadata";

    const { data: hexagonData, loading: hexagonLoading, error: hexagonError } = useUrbanixmData(
        data_label, 
        props.is_demo,
        props.url_prefix,
        props.url_suffix
    );

    const { data: metaData, loading: metadataLoading, error: metadataError } = useUrbanixmData(
        metadata_label, 
        props.is_demo,
        props.url_prefix,
        props.url_suffix
    );

    const zoomLevel = props.zoom_level ? Number(props.zoom_level) : 1;
    const isLoading = hexagonLoading || metadataLoading;
    const hasError = hexagonError || metadataError;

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
    if (!hexagonData || !metaData) {
        return (
        <section className="urbanixm-container" role="main" aria-label="Map Widget">
            <div className="urbanixm-error" role="alert" aria-live="polite">
            <p>No data available</p>
            </div>
        </section>
        );
    }

    try {
        var mapHeader = "Map: Services accessible within 15 minute walk";
        if (props.language === "is") {
            mapHeader = "Kort: Þjónusta í 15 mínútna göngufæri";
        }

        const mapSourcesLabel = props.language === "is" ? "Uppruni gagna: " : "Data sources: ";
        const mapSources = metaData['sources'].map((source, index) => {
            const sourceCitation = props.language === "is" ? source["provider"]["is"] : source["provider"]["en"];
            return (
                <React.Fragment key={index}>
                    <a href={source["url"]} target="_blank" rel="noopener noreferrer">
                        {sourceCitation}
                    </a>
                    {index < metaData['sources'].length - 1 ? ' ' : ''}
                </React.Fragment>
            );
        });

        const region_name = props.language === "is" 
        ? metaData['region']['name_is'] 
        : metaData['region']['name_en'];

        return (
        <section className="urbanixm-container" role="main" aria-label="Interactive Map Widget">
            <header className="urbanixm-header">
            <h2 className="urbanixm-header-label" id="map-title">
                {mapHeader}
            </h2>
            <p>
                {region_name}
            </p>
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
                            metaData={metaData}
                            zoomLevel={zoomLevel}
                            language={props.language}
                            height={props.height}
                            zoom_level={props.zoom_level}
                            basemapType={props.basemap_type}
                            basemapApiKey={props.basemap_api_key}
                        />
                    </div>
                </ErrorBoundary>
            </Suspense>

            <div className="urbanixm-sources">
                <h3>{mapSourcesLabel}</h3>
                <p>
                    {mapSources}
                </p>
            </div>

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