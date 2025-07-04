import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import React from 'react';
import PropTypes from 'prop-types';

function PercentageBars(props) {
  // Generate accessible data description
  const chartData = props.chartPayload.groups;
  const dataDescription = `Bar chart with ${chartData.length} categories. ${props.chartPayload.series.map(series => series.title).join(', ')} are shown as stacked percentages.`;
  
  return (
    <div role="img" aria-label={`Bar chart: ${props.chartPayload.summary || 'Data visualization'}`}>
      <div className="sr-only">
        {dataDescription}
        {chartData.map((group, idx) => (
          <span key={idx}>
            {group.title}: {props.chartPayload.series.map(series => 
              `${series.title} ${group.values[series.label] || 0}%`
            ).join(', ')}. 
          </span>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={500}>
        <BarChart 
          width={500} 
          height={500} 
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="title" 
            tick={{ fontSize: 12 }}
            aria-label="Categories"
          />
          <YAxis 
            unit="%" 
            tick={{ fontSize: 12 }}
            aria-label="Percentage values"
          />
          <Tooltip 
            formatter={(value, name) => [`${value}%`, name]}
            labelFormatter={(label) => `Category: ${label}`}
          />
          <Legend 
            wrapperStyle={{ fontSize: '14px' }}
          />
          {props.chartPayload.series.map((bar, index) => (
            <Bar
              key={index}
              dataKey={'values.' + bar.label}
              name={bar.title}
              stackId="all"
              fill={bar.color}
              aria-label={`Data series: ${bar.title}`}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartTriage(props) {
  switch (props.chartType) {
    case 'percentage-bars':
      return <PercentageBars chartPayload={props.chartPayload} />;
    default:
      return (
        <div role="alert" aria-live="polite">
          <p>Unknown chart type: {props.chartType}</p>
        </div>
      );
  }
}

ChartTriage.propTypes = {
  chartType: PropTypes.string.isRequired,
  chartPayload: PropTypes.object.isRequired,
};

PercentageBars.propTypes = {
  chartPayload: PropTypes.object.isRequired,
};

export default ChartTriage;
