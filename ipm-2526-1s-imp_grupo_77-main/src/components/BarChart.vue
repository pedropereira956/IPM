<template>

  <div style="flex-grow: 1; position: relative;">
    <Bar
      :data="chartData"
      :options="chartOptions"
    />

  </div>

</template>

<script setup>

import { Bar } from 'vue-chartjs';

import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
} from 'chart.js';


ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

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
          display: false
        }
      },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true }
      }
    })
  }
});

</script>