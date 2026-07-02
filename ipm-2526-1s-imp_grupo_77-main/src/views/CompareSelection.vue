<template>

  <div class="compare-select-container">
    <div class="content">
      <button @click="goBack" class="btn-back">← Voltar</button>

      <div class="intro-section">
        <h1>Com que cidade pretende comparar {{ currentCityName }}?</h1>

        
        <div class="search-bar">
          <input 
            type="text" 
            placeholder="Procure uma cidade..." 
            v-model="searchQuery" 
          />

          <button class="btn-search">Pesquisar</button>
        </div>
      </div>

      <div class="popular-cities">
        <h2>Cidades Populares</h2>
        

        <div v-if="loading" class="loading-msg">A carregar cidades...</div>

        <div class="cities-grid" v-else>
          <div 
            v-for="city in filteredCities" 

            :key="city.id"
            class="city-card-wrapper"
            @click="selectCity(city.id)"

          >
            <div class="city-card">
              <h3>{{ city.name }}</h3>
              <img :src="city.image" :alt="`Mapa de ${city.name}`" class="map-image" />

            </div>
          </div>
          
          <p v-if="filteredCities.length === 0 && !loading" class="no-results">

            Nenhuma cidade encontrada.
          </p>
        </div>

      </div>

    </div>
  </div>

</template>

<script setup>

import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

// ID da cidade de onde viemos (ex: Lisboa)
const originCityId = route.params.originId;
const currentCityName = ref('...'); // Vamos buscar o nome depois

const searchQuery = ref('');
const cities = ref([]);
const loading = ref(true);

// 1. Carregar cidades
const fetchCities = async () => {

  try {
    const res = await fetch('http://localhost:3000/cities');
    const data = await res.json();
    
    // Remover a cidade atual da lista (não queremos comparar Lisboa com Lisboa)
    cities.value = data.filter(c => c.id != originCityId);
    
    // Encontrar o nome da cidade atual para o título
    const originCity = data.find(c => c.id == originCityId);
    if (originCity) currentCityName.value = originCity.name;
    
  } catch (error) {

    console.error('Erro:', error);

  } finally {
    loading.value = false;
  }
};

// 2. Filtrar
const filteredCities = computed(() => {

  if (!searchQuery.value) return cities.value;
  return cities.value.filter(city => 
    city.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});


// 3. Ação de Selecionar
const selectCity = (targetId) => {

  // Navega para a página de comparação: /compare/1/2
  router.push(`/compare/${originCityId}/${targetId}`);
};

// 4. Voltar
const goBack = () => {
  router.back();
};

// Iniciar carregamento
onMounted(() => {
  fetchCities();
});

</script>

<style scoped>

/* ESTILIZAÇÃO GERAL */
.content { max-width: 1200px; margin: 2rem auto; padding: 0 1rem; position: relative; }

.btn-back {
  background: #666; color: white; border: none; padding: 8px 16px; 
  border-radius: 20px; cursor: pointer; margin-bottom: 20px;
}

.intro-section { text-align: center; margin-bottom: 3rem; }
.intro-section h1 { font-size: 2rem; margin-bottom: 1.5rem; }

/* BARRA REDONDA (Igual à que fizemos antes) */
.search-bar { 
  display: flex; justify-content: center; max-width: 600px; margin: 0 auto; 
}
.search-bar input { 
  width: 70%; padding: 15px 20px; border: 1px solid #CCC; border-right: none; 
  border-radius: 50px 0 0 50px; outline: none; 
}
.btn-search { 
  padding: 15px 30px; border: 1px solid #7DA476; background-color: #7DA476; 
  color: white; border-radius: 0 50px 50px 0; cursor: pointer; 
}

/* GRELHA & CARTÕES */
.popular-cities h2 { text-align: center; margin-bottom: 2rem; }

.cities-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); 
  gap: 2rem; 
}

.city-card-wrapper { cursor: pointer; text-decoration: none; color: inherit; }

.city-card { 
  border: 1px solid #EEE; border-radius: 8px; overflow: hidden; 
  box-shadow: 0 4px 12px rgba(0,0,0,0.05); 
  transition: transform 0.2s; 
}
.city-card:hover { transform: translateY(-5px); }
.city-card h3 { padding: 1rem; margin: 0; }
.map-image { width: 100%; height: 250px; object-fit: cover; }

.no-results { grid-column: 1/-1; text-align: center; color: #888; }
.loading-msg { text-align: center; color: #666; }

</style>