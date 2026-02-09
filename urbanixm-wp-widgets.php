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
    
    // Register vendor scripts first (dependencies)
    wp_register_script("urbanixm_widgets_vendors_js", plugins_url($path."/js/vendors.js", __FILE__), array(), null, true);
    
    // Register main script with vendor dependency
    wp_register_script("urbanixm_widgets_js", plugins_url($path."/js/main.js", __FILE__), array("urbanixm_widgets_vendors_js"), null, true);
    
    // Register main CSS (contains Leaflet core styles)
    wp_register_style("urbanixm_widgets_main_css", plugins_url($path."/css/main.css", __FILE__), array(), null, "all");
    
    // Register CSS chunks - the build splits CSS into chunks
    $css_files = glob(plugin_dir_path(__FILE__) . 'urbanixm-widgets/build/static/css/*.chunk.css');
    foreach ($css_files as $index => $css_file) {
        $css_filename = basename($css_file);
        wp_register_style("urbanixm_widgets_css_" . $index, plugins_url($path."/css/".$css_filename, __FILE__), array(), null, "all");
    }
}

add_action( 'init', 'urbanixm_widgets_init' );

// React app shortcode for Urbanixm Widgets
function urbanixm_widget($atts = array(), $content = null, $tag = '') {
    wp_enqueue_script("urbanixm_widgets_vendors_js");
    wp_enqueue_script("urbanixm_widgets_js");
    
    // Pass the plugin URL to JavaScript so it knows where to load chunks from
    wp_localize_script("urbanixm_widgets_js", "urbanixmPluginData", array(
        "pluginUrl" => plugins_url("/urbanixm-widgets/build/", __FILE__)
    ));
    
    // Enqueue main CSS first (contains Leaflet core styles)
    wp_enqueue_style("urbanixm_widgets_main_css");
    
    // Enqueue all CSS chunks
    $css_files = glob(plugin_dir_path(__FILE__) . 'urbanixm-widgets/build/static/css/*.chunk.css');
    foreach ($css_files as $index => $css_file) {
        wp_enqueue_style("urbanixm_widgets_css_" . $index);
    }

    $data_atts=array();
    foreach ($atts as $key => $value ) {
        array_push($data_atts, 'data-'.$key.'="'.$value.'"');
    }

    return '<div class="urbanixm-widget" '.implode(' ', $data_atts).'></div>';
}

add_shortcode('urbanixm_widget', 'urbanixm_widget');
