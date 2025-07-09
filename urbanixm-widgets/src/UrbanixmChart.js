import React, { Suspense } from 'react';
import PropTypes from 'prop-types';
import { Link45deg } from 'react-bootstrap-icons';
import './Urbanixm.css';
import { useUrbanixmData } from './hooks';
import { ErrorBoundary } from './components';

// Lazy load the heavy chart components
const ChartTriage = React.lazy(() => import('./ChartComponents'));

function UrbanixmChart(props) {
  // Use custom hook for data fetching
  const { data: chartPayload, loading, error } = useUrbanixmData(
    props.data_payload_label,
    props.is_demo,
    props.url_prefix,
    props.url_suffix
  );

  // Handle loading state
  if (loading) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Chart Widget">
        <div className="urbanixm-loading" role="status" aria-live="polite">
          <p>Loading data...</p>
        </div>
      </section>
    );
  }

  // Handle error state
  if (error) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Chart Widget">
        <div className="urbanixm-error" role="alert" aria-live="assertive">
          <p>Error loading chart data. Please try again later.</p>
        </div>
      </section>
    );
  }

  // Handle missing data
  if (!chartPayload) {
    return (
      <section className="urbanixm-container" role="main" aria-label="Chart Widget">
        <div className="urbanixm-loading" role="status" aria-live="polite">
          <p>Loading data...</p>
        </div>
      </section>
    );
  }
  return (
    <section className="urbanixm-container" role="main" aria-label="Interactive Chart Widget">
      <header className="urbanixm-header">
        <h2 className="urbanixm-header-label" id="chart-title">
          Figure: {chartPayload.summary}
        </h2>
      </header>
      <div className="urbanixm-chart" role="img" aria-labelledby="chart-title" aria-describedby="chart-description">
        <div id="chart-description" className="sr-only">
          Data visualization chart showing {chartPayload.summary}. Chart data is sourced from referenced materials.
        </div>
        <Suspense
          fallback={
            <div className="urbanixm-loading" role="status" aria-live="polite">
              <p>Loading chart...</p>
            </div>
          }
        >
          <ErrorBoundary 
            errorMessage="Failed to load chart components. This may be due to a rendering issue."
          >
            <ChartTriage
              chartType={props.chart_type}
              chartPayload={chartPayload}
            />
          </ErrorBoundary>
        </Suspense>
      </div>
      <section className="urbanixm-sources" aria-labelledby="sources-title">
        <h3 id="sources-title" className="urbanixm-sources-label">Sources</h3>
        <ChartSources chartPayload={chartPayload} />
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
    </section>
  );
}

function ChartSources(props) {
  switch (props.chartPayload.type) {
    case 'percentage-groups':
      return (
        <div className="urbanixm-sources-groups" role="list" aria-label="Data sources">
          {props.chartPayload.groups.map((group, group_idx) => (
            <div key={group_idx} className="urbanixm-sources-group" role="listitem">
              <span className="source-group-title">{group.title}</span>
              {group.sources.map((source, source_idx) => (
                <a
                  key={source_idx}
                  href={source.url}
                  title={source.site.title + ' (' + source.year + ')'}
                  aria-label={`Source: ${source.site.title}, ${source.year}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Link45deg aria-hidden="true" />
                  <span className="sr-only">External link</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      );
    default:
      return <p>Unknown sources</p>;
  }
}

UrbanixmChart.propTypes = {
  data_payload_label: PropTypes.string.isRequired,
  chart_type: PropTypes.string.isRequired,
  is_demo: PropTypes.string,
  url_prefix: PropTypes.string,
  url_suffix: PropTypes.string,
};

ChartSources.propTypes = {
  chartPayload: PropTypes.object.isRequired,
};

export default UrbanixmChart;
