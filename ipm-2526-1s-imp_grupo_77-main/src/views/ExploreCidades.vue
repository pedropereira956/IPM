<template>

  <div class="explore-container">
    <main class="content">

      <div class="intro-section">

        <h1>Explora dados reais do InsideAirbnb</h1>
        <p>Transforma informação em insights sobre o mercado de alojamento local e compreende o impacto do Airbnb na tua cidade.</p>
        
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
        
        <div v-if="loading" style="text-align: center; color: #666;">A carregar cidades...</div>


        <div class="cities-grid" v-else>
          <router-link 
            v-for="city in filteredCities" 
            :key="city.id"
            :to="`/dashboard/${city.id}`" 

            class="city-card-link"
          >
            <div class="city-card">

              <h3>{{ city.name }}</h3>
              <img :src="city.image" :alt="`Mapa de ${city.name}`" class="map-image" />
            </div>
          </router-link>
          
          <p v-if="filteredCities.length === 0 && !loading" style="grid-column: 1/-1; text-align: center;">

            Nenhuma cidade encontrada.
          </p>
        </div>

      </div>

    </main>
  </div>

</template>

<script setup>
import { ref, onMounted, computed } from 'vue'; 

const searchQuery = ref('');
const cities = ref([]); 
const loading = ref(true);

// Função para buscar cidades do backend
const fetchCities = async () => {

  try {

    const res = await fetch('http://localhost:3000/cities');
    cities.value = await res.json();
  } catch (error) {
    console.error('Erro ao carregar cidades:', error);
  } finally {

    loading.value = false;
  }
};

// Computed property para filtrar cidades com base na pesquisa
const filteredCities = computed(() => {

  if (!searchQuery.value) return cities.value;
  
  // Filtra cidades que correspondem à consulta de pesquisa
  return cities.value.filter(city => 
    city.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );

});

// Carregar cidades ao montar o componente
onMounted(() => {
  fetchCities();
});

</script>

<style scoped>
.content { max-width: 1200px; margin: 2rem auto; padding: 0 1rem; }
.intro-section { text-align: center; margin-bottom: 3rem; }
.intro-section h1 { font-size: 2.2rem; margin-bottom: 0.5rem; }
.intro-section p { font-size: 1.1rem; color: #555; margin-bottom: 1.5rem; }

/* Estilos aprimorados para a barra de pesquisa */
.search-bar { 
  display: flex; 
  justify-content: center; 
  max-width: 600px; /* Limita a largura */
  margin: 0 auto; /* Centra a barra */
}

.search-bar input { 
  width: 70%; 
  padding: 15px 20px; /* Mais espaço interno */
  border: 1px solid #CCC; 
  border-right: none; /* Remove a linha entre input e botão */
  border-radius: 50px 0 0 50px; /* Redondo à esquerda */
  outline: none; /* Remove o quadrado azul ao clicar */
}

.btn-search { 
  padding: 15px 30px; 
  border: 1px solid #7DA476; /* Borda da mesma cor do fundo */
  background-color: #7DA476; 
  color: white; 
  border-radius: 0 50px 50px 0; /* Redondo à direita */
  cursor: pointer; 
  font-size: 1rem;
}

.btn-search:hover {
  background-color: #6a8f64;
}

.popular-cities h2 { text-align: center; margin-bottom: 2rem; }
.cities-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 2rem; }
.city-card-link { text-decoration: none; color: inherit; }
.city-card { border: 1px solid #EEE; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); overflow: hidden; transition: transform 0.2s ease, box-shadow 0.2s ease; }
.city-card:hover { transform: translateY(-5px); box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08); }
.city-card h3 { padding: 1rem 1rem 0.5rem 1rem; margin: 0; }
.map-image { width: 100%; height: 250px; object-fit: cover; background-color: #F0F0F0; }
</style>