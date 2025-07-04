import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import reportWebVitals from './reportWebVitals';
import { WidgetErrorBoundary } from './components';

// Lazy load the components
const UrbanixmMap = React.lazy(() => import('./UrbanixmMap'));
const UrbanixmChart = React.lazy(() => import('./UrbanixmChart'));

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
