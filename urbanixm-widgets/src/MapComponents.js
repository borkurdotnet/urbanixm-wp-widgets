import {
  MapContainer,
  CircleMarker,
  Popup,
  Tooltip,
  Polygon,
  GeoJSON,
  useMap,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useMapPlaces, useMapConfig } from './hooks';
import { ErrorBoundary } from './components';

function UrbanixmMapLeaflet(props) {
  // Use custom hooks for data processing
  const { countries, towns, isEmpty } = useMapPlaces(props.quoteData);
  const { zoomLevel, defaultCenter } = useMapConfig(props.zoomLevel);

  if (!props.quoteData || isEmpty) {
    return (
      <MapContainer 
        center={defaultCenter} 
        zoom={1}
        tabIndex={0}
        aria-label="Interactive map with coastal boundaries"
        role="application"
      >
        <GeoJSON data={props.coast} color={'black'} weight={1} />
      </MapContainer>
    );
  }

  return (
    <MapContainer
      center={defaultCenter}
      zoom={zoomLevel}
      ref={props.mapRef}
      tabIndex={0}
      aria-label="Interactive map showing urban data with geographic markers"
      role="application"
    >
      <GeoJSON data={props.coast} color={'black'} weight={1} />
      <ErrorBoundary errorMessage="Error rendering map markers">
        {countries.map((place_quotes, index) => (
          <PlaceMarkerCountry
            key={`country-${index}`}
            place_quotes={place_quotes}
          />
        ))}
        {towns.map((place_quotes, index) => (
          <PlaceMarkerTown key={`town-${index}`} place_quotes={place_quotes} />
        ))}
      </ErrorBoundary>
      <RecenterMap lat={defaultCenter[0]} lng={defaultCenter[1]} zoomLevel={zoomLevel} />
    </MapContainer>
  );
}

function RecenterMap(props) {
  const map = useMap();
  useEffect(() => {
    map.setView([props.lat, props.lng], props.zoomLevel);
  }, [map, props.lat, props.lng, props.zoomLevel]);
  return null;
}

function PlaceMarkerGlobal(props) {
  return (
    <CircleMarker
      center={[90, 0]}
      radius={5}
      weight={1}
      color={'#0A84A3'}
      fillOpacity={1}
    >
      <Tooltip>{props.place_quotes.place.title}</Tooltip>
      <PlacePopup place_quotes={props.place_quotes} />
    </CircleMarker>
  );
}

function PlaceMarkerCountry(props) {
  if (props.place_quotes.place.place_type === 'country') {
    return (
      <Polygon
        positions={props.place_quotes.place.shape}
        weight={1}
        color={'#70267C'}
        aria-label={`Country: ${props.place_quotes.place.title}`}
      >
        <Tooltip>
          <span role="tooltip">{props.place_quotes.place.title}</span>
        </Tooltip>
        <PlacePopup place_quotes={props.place_quotes} />
      </Polygon>
    );
  }
  return null;
}

function PlaceMarkerTown(props) {
  if (props.place_quotes.place.place_type === 'town') {
    return (
      <CircleMarker
        center={[
          props.place_quotes.place.latitude,
          props.place_quotes.place.longitude,
        ]}
        radius={3}
        weight={1}
        color={'#70267C'}
        fillOpacity={1}
        aria-label={`Town: ${props.place_quotes.place.title}`}
      >
        <Tooltip>
          <span role="tooltip">{props.place_quotes.place.title}</span>
        </Tooltip>
        <PlacePopup place_quotes={props.place_quotes} />
      </CircleMarker>
    );
  }
  return null;
}

function PlacePopup(props) {
  const title = props.place_quotes?.place?.title || 'Unknown Location';
  const safeId = title.replace(/\s+/g, '-').toLowerCase();
  
  return (
    <Popup maxWidth={500} maxHeight={300} role="dialog" aria-label={`Information for ${title}`}>
      <div>
        <h2 id={`popup-title-${safeId}`}>
          {title}
        </h2>
        <p aria-describedby={`popup-title-${safeId}`}>
          {props.place_quotes?.summary || 'No description available'}
        </p>
        <SourceReferences sources={props.place_quotes?.sources || []} />
      </div>
    </Popup>
  );
}

function SourceReferences(props) {
  return (
    <section className="source-references" aria-labelledby="popup-sources-title">
      <h3 id="popup-sources-title" className="source-reference-head">Sources</h3>
      <ul>
        {props.sources &&
          props.sources.map((source, index) => (
            <SourceReference key={index} source={source} />
          ))}
      </ul>
    </section>
  );
}

function SourceReference(props) {
  return (
    <li>
      <a
        href={props.source.url}
        target="_blank"
        rel="noopener noreferrer"
        title={props.source.title}
        aria-label={`Source: ${props.source.host} - ${props.source.title}`}
      >
        {props.source.host}
        <span className="sr-only"> (opens in new tab)</span>
      </a>
    </li>
  );
}

// PropTypes
UrbanixmMapLeaflet.propTypes = {
  mapRef: PropTypes.object,
  coast: PropTypes.object.isRequired,
  quoteData: PropTypes.object.isRequired,
  zoomLevel: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

RecenterMap.propTypes = {
  lat: PropTypes.number.isRequired,
  lng: PropTypes.number.isRequired,
  zoomLevel: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

PlaceMarkerCountry.propTypes = {
  place_quotes: PropTypes.object.isRequired,
};

PlaceMarkerTown.propTypes = {
  place_quotes: PropTypes.object.isRequired,
};

PlaceMarkerGlobal.propTypes = {
  place_quotes: PropTypes.object.isRequired,
};

PlacePopup.propTypes = {
  place_quotes: PropTypes.object.isRequired,
};

SourceReferences.propTypes = {
  sources: PropTypes.array.isRequired,
};

SourceReference.propTypes = {
  source: PropTypes.object.isRequired,
};

export default UrbanixmMapLeaflet;
