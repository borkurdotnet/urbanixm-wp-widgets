// Set the public path dynamically based on WordPress plugin data or script location
// This is crucial for WordPress plugins where chunks need to load from the plugin directory
if (typeof window !== 'undefined' && window.document) {
  // First try to use WordPress localized data
  if (window.urbanixmPluginData && window.urbanixmPluginData.pluginUrl) {
    __webpack_public_path__ = window.urbanixmPluginData.pluginUrl;
  } else {
    // Fallback: extract path from script tag
    const scripts = window.document.getElementsByTagName('script');
    let pluginPath = '';
    
    // Find the script tag that contains our main.js file
    for (let script of scripts) {
      if (script.src && script.src.includes('urbanixm-widgets') && script.src.includes('main.js')) {
        // Extract the base path up to /build/
        pluginPath = script.src.replace(/\/static\/js\/main\.js.*$/, '/');
        break;
      }
    }
    
    if (pluginPath) {
      __webpack_public_path__ = pluginPath;
    }
  }
}

import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import reportWebVitals from './reportWebVitals';
import { WidgetErrorBoundary } from './components';

// Lazy load the components
const UrbanixmMap = React.lazy(() => import('./UrbanixmMap'));
const UrbanixmChart = React.lazy(() => import('./UrbanixmChart'));
const AccessHexagonMapContainer = React.lazy(() => import('./AccessHexagonMapContainer'));

// Loading component
const LoadingSpinner = () => (
  <div className="urbanixm-container">
    <div className="urbanixm-loading">
      <p>Loading widget...</p>
    </div>
  </div>
);

const DataWidgets = document.querySelectorAll('.urbanixm-widget');
DataWidgets.forEach((Div) => {
  const widget = ReactDOM.createRoot(Div);
  const widget_type = Div.getAttribute('data-widget-type');
  const zoom_level = Div.getAttribute('data-zoom-level');
  const is_demo = Div.getAttribute('data-demo');
  const url_prefix = Div.getAttribute('data-url-prefix');
  const url_suffix = Div.getAttribute('data-url-suffix');

  if (widget_type === 'urbanixm-map') {
    const quote_map_label = Div.getAttribute('data-quote-map-label');

    widget.render(
      <React.StrictMode>
        <WidgetErrorBoundary widgetType="map">
          <Suspense fallback={<LoadingSpinner />}>
            <UrbanixmMap
              quote_map_label={quote_map_label}
              zoom_level={zoom_level}
              is_demo={is_demo}
              url_prefix={url_prefix}
              url_suffix={url_suffix}
            />
          </Suspense>
        </WidgetErrorBoundary>
      </React.StrictMode>
    );
  } else if (widget_type === 'urbanixm-chart') {
    const data_payload_label = Div.getAttribute('data-payload-label');
    const chart_type = Div.getAttribute('data-chart-type');

    widget.render(
      <React.StrictMode>
        <WidgetErrorBoundary widgetType="chart">
          <Suspense fallback={<LoadingSpinner />}>
            <UrbanixmChart
              data_payload_label={data_payload_label}
              chart_type={chart_type}
              is_demo={is_demo}
              url_prefix={url_prefix}
              url_suffix={url_suffix}
            />
          </Suspense>
        </WidgetErrorBoundary>
      </React.StrictMode>
    );
  } else if (widget_type === 'access-hexagon-map') {
    const region_label = Div.getAttribute('data-region-label');
    const language = Div.getAttribute('data-language');
    const height = Div.getAttribute('data-height');
    const zoom_level = Div.getAttribute('data-zoom-level');
    const basemap_type = Div.getAttribute('data-basemap-type');
    const basemap_api_key = Div.getAttribute('data-basemap-api-key');

    widget.render(
      <React.StrictMode>
        <WidgetErrorBoundary widgetType="map">
          <Suspense fallback={<LoadingSpinner />}>
            <AccessHexagonMapContainer
              region_label={region_label}
              language={language}
              height={height}
              zoom_level={zoom_level}
              is_demo={is_demo}
              url_prefix={url_prefix}
              url_suffix={url_suffix}
              basemap_type={basemap_type}
              basemap_api_key={basemap_api_key}
            />
          </Suspense>
        </WidgetErrorBoundary>
      </React.StrictMode>
    );
    
  }
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
