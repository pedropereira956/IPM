<template>
  <div style="flex-grow: 1; position: relative;">

    <Scatter 
      :data="chartData" 
      :options="chartOptions" 
    />

  </div>

</template>

<script setup>

import { Scatter } from 'vue-chartjs';
import { Chart as ChartJS, LinearScale, PointElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

defineProps({

  chartData: {
    type: Object,
    required: true
  },

  chartOptions: {
    type: Object,
    default: () => ({
      responsive: true,
      maintainAspectRatio: false, 
      scales: {
        x: {
          title: { display: true, text: 'Preço Médio/Noite' }
        },
        y: {
          title: { display: true, text: 'Ocupação' }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    })
    
  }
});

</script>