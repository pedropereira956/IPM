<template>

  <AppHeader />
  
  <main class="app-content">
    <router-view />
  </main>

  <AppFooter />
</template>

<script setup>

import AppHeader from './components/layout/AppHeader.vue';
import AppFooter from './components/layout/AppFooter.vue';

</script>

<style>
/* Estilos globais */
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: #F4F6F8;
  color: #333;
}


.app-content {
  
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem;
}
</style>