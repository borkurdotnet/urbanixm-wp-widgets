<?php
/**
 * Plugin Name: urbanixm-wp-widgets
 * Plugin URI: N/A
 * Description: Various data visualization widgets for urbanixm
 * Version: 0.1
 * Text Domain: urbanixm-wp-widgets
 * Author: Börkur Sigurbjörnsson
 * Author URI: https://www.borkur.net
 */

// First register resources with init
function urbanixm_widgets_init() {
    $path = "/urbanixm-widgets/build/static";
    wp_register_script("urbanixm_widgets_js", plugins_url($path."/js/main.js", __FILE__), array(), null, true);
    wp_register_style("urbanixm_widgets_css", plugins_url($path."/css/main.css", __FILE__), array(), null, false);
}

add_action( 'init', 'urbanixm_widgets_init' );

// React app shortcode for Urbanixm Widgets
function urbanixm_widget($atts = array(), $content = null, $tag = '') {
    wp_enqueue_script("urbanixm_widgets_js", '1.0', true);
    wp_enqueue_style("urbanixm_widgets_css");

    $data_atts=array();
    foreach ($atts as $key => $value ) {
        array_push($data_atts, 'data-'.$key.'="'.$value.'"');
    }

    return '<div class="urbanixm-widget" '.implode(' ', $data_atts).'></div>';
}

add_shortcode('uds_data_widget', 'uds_data_widget');
