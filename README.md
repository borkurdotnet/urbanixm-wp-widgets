# Urbanixm WordPress Widgets

This project contains a WordPress widget plugin for [Urbanixm](https://www.urbanixm.com/) 
— the urban knowledge discovery engine.

The widgets are written in React, packaged using webpack and served through a php plugin
configuration file.

There are two types of widgets: Urbanixm Maps and Urbanixm Charts.

Both types of widgets use prorietary data generated through the Urbanixm knowledge discovery engine,
a public access API to the Urbanixm knowledge discovery engine is planned.

## Urbanixm Maps

Urbanixm Maps take as input a summary of an urbanism topic 
and how it is manifested in different places across the globe,
and makes the information browsable on a world map.

The figures below shows screenshots of an Urbanixm Map generated from 
a [sample file](urbanixm-widgets/src/data/urbanixm/341446fc82f1bcec.json) 
giving an overview of the impact of bikeways (bike lanes, cycle paths, etc.) 
on the number of people who choose to cycle.

![UrbanixmMap Widget](documentation/urbanixm-map.png)

![UrbanixmMap Widget Popup](documentation/urbanixm-map-popup.png)

An interactive application of the map widget can be seen on the Urbanixm website

- [Bike lanes and cyclists: If you build them, will they come?](https://www.urbanixm.com/bike-lanes-and-cyclists-if-you-build-them-will-they-come/)

More applications of the widget can be found in various stories on the Urbanixm website

- [Urbanixm Stories](https://www.urbanixm.com/category/stories/)

### Access Hexagon Map basemap

For `data-widget-type="access-hexagon-map"`, set `data-basemap-api-key` to your
CARTO API key and optionally set `data-basemap-type` (defaults to `voyager`).
For the WordPress shortcode, use `basemap-api-key` and `basemap-type` without
the `data-` prefix. The key is sent to CARTO in tile requests and is visible
in the browser; use a key intended for client-side maps.

## Urbanixm Charts

Urbanixm Carts is a widget for displaying various data charts to support Urbanixm Stories.
At the time of writing it only suppors stacked barcharts as seen in the screenshots below
which are based on 
a [sample file](urbanixm-widgets/src/data/urbanixm/impact-e-scooters-modal-share-table.json)
giving statistics on how e-scooters have affected the use of other mobility modes in a 
selection of cities across the globe.

![UrbanixmChart Widget](documentation/urbanixm-chart.png)

![UrbanixmChart Widget Popup](documentation/urbanixm-chart-popup.png)

An interactive application of the chart widget can be seen on the Urbanixm website

- [The impact of e-scooters on other transport modes](https://www.urbanixm.com/the-impact-of-e-scooters-on-other-transport-modes/)


# Widget development

Enter into the widget project

```
cd urbanixm-widgets
```

Start the development server

```
npm run start
```

Run tests

```
npm run test
npm run test:watch
npm run test:coverage
```

Build the project for production deployment

```
npm run build
```

Copy the contents of the `build` folder as well as `urbanixm-wp-widgets.php` 
into the plugin folder of the WordPress installation.
