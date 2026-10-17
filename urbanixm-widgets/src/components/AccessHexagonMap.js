import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  GeoJSON,
  TileLayer,
  useMap,
} from 'react-leaflet';
import React, { useEffect, useRef } from 'react';
import { useHexagonMapConfig } from '../hooks';
import { ErrorBoundary } from '.';

/**
 * Escapes HTML special characters to prevent XSS attacks
 * @param {string} text - The text to escape
 * @returns {string} The escaped text
 */
function escapeHtml(text) {
    if (text === null || text === undefined) {
        return '';
    }
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
}

function AccessHexagonMap(props) {

    const { zoomLevel, defaultCenter, bounds } = useHexagonMapConfig(props.zoomLevel, props.hexagonData);
    const hexRef = useRef();
    
    // Coerce zoom_level to number (it may be a string from data-zoom-level attribute)
    const parsedZoomLevel = props.zoom_level ? Number(props.zoom_level) : NaN;
    const zoomLevelFinal = !isNaN(parsedZoomLevel) ? parsedZoomLevel : zoomLevel;

    const service_categories = {};
    for (const category of props.metaData['service_categories']) {
        if (props.language === "is") {
            service_categories[category['label']] = category['name_is'];
        } else {
            service_categories[category['label']] = category['name_en'];
        }
    }

    const mapHeight = props.height ? props.height: "400px";

    //console.log('Hexagon data:', props.hexagonData);
    //console.log('Map center:', defaultCenter, 'Zoom:', zoomLevel);

    // Style function for hexagons based on service level
    const getHexagonStyle = (feature) => {
        const score = feature.properties?.service_level_score || 0;
        
        // Color based on service level score
        let color, fillColor, fillOpacity;

        fillColor = '#70267c'; // Dark green
        color = '#70267c';
        if (score > 0.9) {
            fillOpacity = 1.0;
        } else if (score >= 0.8) {
            fillOpacity = 0.8;
        } else if (score >= 0.6) {
            fillOpacity = 0.6;
        } else if (score >= 0.4) {
            fillOpacity = 0.4;
        } else if (score >= 0.2) {
            fillOpacity = 0.2;
        } else {
            fillOpacity = 0.1;
        }
        
        return {
            fillColor,
            color,
            weight: 1,
            fillOpacity,
            opacity: 0.9
        };
    };

    const onEachFeature = (feature, layer) => {
        if (feature.properties) {
            const { cell_id, name, landuse_en, landuse_is, service_level_score, ...services } = feature.properties;
            
            // Store original style for restoration
            const originalStyle = getHexagonStyle(feature);
            
            // Add hover effects
            layer.on({
                mouseover: (e) => {
                    e.target.setStyle({
                        fillOpacity: 0,
                        opacity: 0
                    });
                },
                mouseout: (e) => {
                    e.target.setStyle(originalStyle);
                }
            });
            
            // Create popup content with green ticks and red x's
            const servicesList = Object.entries(services)
                .map(([service, available]) => {
                    const serviceName = service_categories[service] || service;
                    const icon = available ? '<span style="color: green; font-weight: bold;">✓</span>' : '<span style="color: red; font-weight: bold;">✗</span>';
                    return `<li>${icon} ${escapeHtml(serviceName)}</li>`;
                })
                .join('');
                
            const slsLabel = props.language === "is" ? "Þjónustustig" : "Service level score";
            const sLabel = props.language == "is" ? "Þjónustur" : "Services";
            const scoreLabel = props.language == "is" ? "Stig" : "Score";
            // We might consider displaying land-use information in the future
            //const landuseLabel = props.language === "is" ? "Landnotkun" : "Landuse";
            //const landuse = props.language == "is" ? landuse_is : landuse_en;

            layer.bindPopup(`
                <div>
                    <h3>${escapeHtml(name)}</h3>
                    <p><strong>${escapeHtml(slsLabel)}:</strong> ${escapeHtml((service_level_score * 100).toFixed(0))}%</p>
                    <p><strong>${escapeHtml(sLabel)}:</strong></p>
                    <ul style="margin: 5px 0; padding-left: 20px; list-style-type: none;">${servicesList}</ul>
                </div>
            `);
            
            layer.bindTooltip(`${escapeHtml(scoreLabel)}: ${escapeHtml((service_level_score * 100).toFixed(0))}%`, {
                permanent: false,
                direction: 'top',
            });
        }
    };

    const basemapType = props.basemapType != null ? props.basemapType : "voyager";
    const basemapUrl = "https://basemaps.cartocdn.com/rastertiles/"+basemapType+"/{z}/{x}/{y}.png?key="+props.basemapApiKey;

    return (
        <MapContainer
            center={defaultCenter}
            zoom={zoomLevelFinal}
            ref={props.mapRef}
            tabIndex={0}
            aria-label="Interactive map showing service access levels with hexagonal grid"
            role="application"
            style={{ height: mapHeight }}  
            >
            <TileLayer
                attribution='&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url={basemapUrl}
            />
            <GeoJSON 
                ref={hexRef} 
                data={props.hexagonData} 
                style={getHexagonStyle}
                onEachFeature={onEachFeature}
            />
            <ErrorBoundary errorMessage="Error rendering map markers">
            </ErrorBoundary>
            <RecenterMap lat={defaultCenter[0]} lng={defaultCenter[1]} zoomLevel={zoomLevelFinal} bounds={bounds} manualZoom={!isNaN(parsedZoomLevel)} />
        </MapContainer>
    );
} 

function RecenterMap(props) {
    const map = useMap();
    useEffect(() => {
        // If manual zoom is set, always use it with center point (ignore bounds)
        if (props.manualZoom) {
            map.setView([props.lat, props.lng], props.zoomLevel);
        } else if (props.bounds) {
            // Fit bounds if available and no manual zoom, with some padding
            map.fitBounds(props.bounds, { padding: [20, 20] });
        } else {
            map.setView([props.lat, props.lng], props.zoomLevel);
        }
    }, [map, props.lat, props.lng, props.zoomLevel, props.bounds, props.manualZoom]);
    return null;
}

export default AccessHexagonMap;