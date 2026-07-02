<template>
  <header class="app-header" v-if="!isAuthPage">

    <router-link to="/explore" class="logo-link">
      InsideAirbnb Dashboard
    </router-link>

    <button @click="logout" class="btn-logout">Sair</button>
  </header>

</template>

<script setup>

import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

// Esconde o header nas páginas de autenticação

const isAuthPage = computed(() => {
  return route.name === 'Login' || route.name === 'Registo';
});


const logout = () => {
  // Lógica de logout (limpar tokens, etc.)
  console.log('Logout...');
  router.push('/login');
};

</script>

<style scoped>

.app-header {
  background-color: #7DA476;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.logo-link {
  font-size: 1.25rem;
  font-weight: bold;
  color: white;
  text-decoration: none;
  display: flex;
  align-items: center;
}

.logo-img { height: 30px; margin-right: 10px; }

.btn-logout {
  background-color: white;
  color: #7DA476;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

</style>