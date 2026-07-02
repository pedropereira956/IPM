<template>
  <div style="flex-grow: 1; width: 100%; min-height: 300px;">
    <LMap
      ref="map"
      v-model:zoom="zoom"
      :center="center"
      :use-global-leaflet="false"
    >

      <LTileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&amp;copy; <a href=&quot;https://www.openstreetmap.org/&quot;>OpenStreetMap</a> contributors"
      />
      

      <LCircleMarker
        v-for="listing in listings"
        :key="listing.id"
        :lat-lng="listing.coords"
        :radius="3"
        color="#D9534F"
        :fill="true"
        :fillOpacity="0.7"
        stroke-width="1"
      />

    </LMap>
  </div>

</template>

<script setup>

import { ref } from 'vue';
import { LMap, LTileLayer, LCircleMarker } from "@vue-leaflet/vue-leaflet";

const zoom = ref(12);

defineProps({

  listings: {
    type: Array,
    required: true
  },
  
  center: {
    type: Array,
    default: () => [38.7223, -9.1393] // Default Lisboa (caso falhe)
  }
});

</script>