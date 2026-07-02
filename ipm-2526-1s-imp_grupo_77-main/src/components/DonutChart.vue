<template>

  <div style="flex-grow: 1; position: relative;">
    <Doughnut 
      :data="chartData" 
      :options="chartOptions" 
    />
  </div>

</template>

<script setup>

import { Doughnut } from 'vue-chartjs';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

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
      plugins: {
        legend: {
          position: 'bottom', 
        }
      }
    })
  }
});
</script>