<template>
  <div class="compare-page">
    <header class="compare-header">
      <button @click="goBack" class="btn-back">← Voltar</button>
      

      <div v-if="city1 && city2" class="title-container">
        <h1>{{ city1.cityName }} <span class="vs">vs</span> {{ city2.cityName }}</h1>

        <p>Comparação direta de métricas</p>
      </div>
    </header>


    <div v-if="loading" class="loading">A carregar comparação...</div>

    <div v-else class="comparison-grid">
      
      <div class="city-column">
        <h2 class="city-title">{{ city1.cityName }}</h2>
        

        <div class="chart-card" id="c1-dist">
          <div class="card-header">
            <h3>Distribuição por Tipo</h3>
            <button class="btn-export-small" @click="openShareModal('c1-dist')">Exportar</button>

          </div>

          <div class="chart-wrapper">
            <DonutChart :chartData="getDistributionData(city1)" />

          </div>
        </div>

        <div class="chart-card" id="c1-occ">
          <div class="card-header">

            <h3>Evolução da Ocupação</h3>
            <button class="btn-export-small" @click="openShareModal('c1-occ')">Exportar</button>

          </div>
          <div class="chart-wrapper">
             <BarChart :chartData="getOccupancyData(city1)" />
          </div>
        </div>
        
        <div class="chart-card" id="c1-scat">
          <div class="card-header">
            <h3>Preço vs Ocupação</h3>

            <button class="btn-export-small" @click="openShareModal('c1-scat')">Exportar</button>
          </div>
          <div class="chart-wrapper">

             <ScatterChart :chartData="getScatterData(city1)" />
          </div>
        </div>
      </div>

      <div class="city-column">
        <h2 class="city-title">{{ city2.cityName }}</h2>

        
        <div class="chart-card" id="c2-dist">
          <div class="card-header">
            <h3>Distribuição por Tipo</h3>

            <button class="btn-export-small" @click="openShareModal('c2-dist')">Exportar</button>
          </div>
          <div class="chart-wrapper">
            <DonutChart :chartData="getDistributionData(city2)" />
          </div>

        </div>

        <div class="chart-card" id="c2-occ">
          <div class="card-header">

            <h3>Evolução da Ocupação</h3>
            <button class="btn-export-small" @click="openShareModal('c2-occ')">Exportar</button>

          </div>
          <div class="chart-wrapper">
             <BarChart :chartData="getOccupancyData(city2)" />
          </div>
        </div>

        <div class="chart-card" id="c2-scat">
          <div class="card-header">

            <h3>Preço vs Ocupação</h3>
            <button class="btn-export-small" @click="openShareModal('c2-scat')">Exportar</button>

          </div>
          <div class="chart-wrapper">
             <ScatterChart :chartData="getScatterData(city2)" />
          </div>

        </div>

      </div>

    </div>

    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">

      <div class="modal-container share-mode">
        
        <div class="share-header-actions">

           <button class="btn-back-modal" @click="closeModal">← Voltar</button>
        </div>

        <div class="share-body">
          <div class="share-preview-section">
             <div class="preview-controls">
                <div class="selected-badge">1 Imagem Selecionada</div>
                
                <div class="options-wrapper">
                  <button class="btn-options-black" @click="toggleOptionsMenu">Opções ></button>
                  <div class="options-dropdown" v-if="showOptionsMenu">

                    <button @click="enableAnnotation">Adicionar Anotações</button>
                    <button @click="rotateImage">Rodar Imagem</button>

                  </div>
                </div>
             </div>
             
             <div class="image-wrapper">

               <img v-if="capturedImage" :src="capturedImage" class="captured-chart" :style="{ transform: `rotate(${rotationDegree}deg)` }" />
               <div v-else class="loading-preview">A processar imagem...</div>
               <div v-if="annotationText" class="annotation-display">📝 {{ annotationText }}</div>

             </div>
          </div>
          
          <div v-if="showAnnotationInput" class="annotation-input-box">

            <input type="text" v-model="annotationText" placeholder="Escreva a sua nota..." autofocus />
            <button class="btn-small-close" @click="showAnnotationInput = false">✕</button>
          </div>

          <div class="share-options-box">
            <h3>Compartilhar como:</h3>

            
            <div class="social-buttons-row">
               <button class="pill-btn" @click="shareTo('facebook')">Facebook</button>

               <button class="pill-btn" @click="shareTo('email')">E-mail</button>
               <button class="pill-btn" @click="shareTo('whatsapp')">Whatsapp</button>
               <button class="pill-btn" @click="shareTo('mensagens')">Mensagens</button>
               <button class="pill-btn" @click="shareTo('instagram')">Instagram</button>
            </div>

            <div class="action-buttons-row">

               <button class="action-btn-green" @click="printChart">Imprimir</button>
               <button class="action-btn-green" @click="copyImage" :disabled="copySuccess">

                  {{ copySuccess ? 'Copiado!' : 'Copiar Imagem' }}
               </button>
            </div>

          </div>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>

import { ref, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';

import BarChart from '../components/BarChart.vue';
import DonutChart from '../components/DonutChart.vue';
import ScatterChart from '../components/ScatterChart.vue';

const props = defineProps(['originId', 'targetId']);
const router = useRouter();

const loading = ref(true);
const city1 = ref(null);
const city2 = ref(null);

// --- ESTADOS DO MODAL ---
const showModal = ref(false);
const capturedImage = ref(null);
const copySuccess = ref(false);
const showOptionsMenu = ref(false);
const showAnnotationInput = ref(false);
const annotationText = ref('');
const rotationDegree = ref(0);

// --- FUNÇÕES DE GRÁFICOS ---
// Funções para formatar dados para os gráficos
const getDistributionData = (cityData) => ({

  labels: ['Casa/Apt', 'Quarto Privado', 'Hotel', 'Partilhado'],
  datasets: [{
    data: cityData.charts.distribution,
    backgroundColor: ['#7DA476', '#E67E22', '#F1C40F', '#3498DB']
  }]
});

// Função para formatar dados de ocupação mensal
const getOccupancyData = (cityData) => ({

  labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  datasets: [{
    label: 'Ocupação',
    data: cityData.charts.occupancy,
    backgroundColor: '#3b82f6'
  }]
});

// Função para formatar dados de dispersão preço vs ocupação
const getScatterData = (cityData) => ({

  datasets: [{
    label: 'Imóveis',
    data: cityData.charts.priceVsOccupancy,
    backgroundColor: 'rgba(125, 164, 118, 0.7)'
  }]
});

// --- LÓGICA DO MODAL ---
// Função para abrir o modal e capturar a imagem do gráfico

const openShareModal = async (cardId) => {

  capturedImage.value = null;
  copySuccess.value = false;
  showOptionsMenu.value = false;
  showAnnotationInput.value = false;
  annotationText.value = '';

  rotationDegree.value = 0;

  
  showModal.value = true;
  await nextTick();
  
  const cardElement = document.getElementById(cardId);
  if (cardElement) {
    const canvas = cardElement.querySelector('canvas');

    if (canvas) capturedImage.value = canvas.toDataURL('image/png');
    else {
      const img = cardElement.querySelector('img');
      if (img) capturedImage.value = img.src;

    }
  }
};

// Função para fechar o modal
const closeModal = () => { showModal.value = false; };

// Funções para opções do modal
const toggleOptionsMenu = () => { showOptionsMenu.value = !showOptionsMenu.value; };
// Adicionar anotação
const enableAnnotation = () => { showAnnotationInput.value = true; showOptionsMenu.value = false; };
// Rodar imagem
const rotateImage = () => { rotationDegree.value += 90; showOptionsMenu.value = false; };

// Função para compartilhar
const shareTo = (platform) => {

  const url = window.location.href;
  const text = "Vê esta comparação de cidades no InsideAirbnb!";

  switch (platform) {

    case 'facebook': window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank'); break;
    case 'email': window.location.href = `mailto:?subject=Comparação Airbnb&body=${encodeURIComponent(text + '\n' + url)}`; break;
    case 'whatsapp': window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank'); break;
    case 'mensagens': window.location.href = `sms:?body=${encodeURIComponent(text + ' ' + url)}`; break;
    case 'instagram': alert("Use 'Copiar Imagem' e cole no Instagram."); break;
  }
};

// Função para copiar imagem para a área de transferência
const copyImage = async () => {

  if (!capturedImage.value) return;

  try {
    const res = await fetch(capturedImage.value);
    const blob = await res.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    copySuccess.value = true;
    setTimeout(() => { copySuccess.value = false; }, 3000);

  } catch(e) { alert("Erro ao copiar."); }
};

const printChart = () => { window.print(); };

// --- CARREGAMENTO INICIAL ---
onMounted(async () => {

  try {
    const res = await fetch(`http://localhost:3000/dashboard`);
    const allData = await res.json();
    city1.value = allData.find(c => c.cityId == props.originId);
    city2.value = allData.find(c => c.cityId == props.targetId);

  } catch (error) {
    console.error("Erro ao carregar comparação:", error);

  } finally {
    loading.value = false;
  }
});

// Função para voltar à página anterior
const goBack = () => router.back();

</script>

<style scoped>
  
/* Layout da Página */
.compare-page { padding: 2rem; background-color: #f5f5f5; min-height: 100vh; }
.compare-header { text-align: center; margin-bottom: 3rem; position: relative; }
.btn-back { position: absolute; left: 0; top: 0; background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; }
.title-container h1 { font-size: 2.5rem; color: #333; }
.vs { color: #888; font-style: italic; padding: 0 10px; font-size: 2rem; }

/* Grid Lado a Lado */
.comparison-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; max-width: 1400px; margin: 0 auto; }
.city-column { display: flex; flex-direction: column; gap: 2rem; }
.city-title { text-align: center; font-size: 2rem; color: #333; padding-bottom: 1rem; border-bottom: 2px solid #ddd; background: white; padding: 1rem; border-radius: 8px; }

/* Cartões */
.chart-card { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.card-header h3 { margin: 0; font-size: 1.1rem; }
.btn-export-small { background: #61a06e; color: white; border: none; padding: 5px 15px; border-radius: 4px; font-size: 0.8rem; cursor: pointer; transition: background 0.3s; }
.btn-export-small:hover { background: #4e8559; }
.chart-wrapper { height: 300px; position: relative; }
.loading { text-align: center; font-size: 1.5rem; color: #666; margin-top: 50px; }

/* === ESTILOS DO MODAL (Copiados do Dashboard) === */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-container.share-mode { background-color: white; width: 900px; max-width: 95%; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }

.share-layout { padding: 40px; text-align: left; }
.share-header-actions { margin: 20px; }
.btn-back-modal { background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; }

.share-body { display: flex; flex-direction: column; align-items: center; gap: 30px; padding: 0 40px 40px 40px; }
.share-preview-section { display: flex; width: 100%; justify-content: space-between; align-items: flex-start; }
.preview-controls { display: flex; flex-direction: column; gap: 10px; position: relative; }
.selected-badge { background: #DDD; padding: 10px 20px; border-radius: 5px; font-weight: bold; color: #333; }

.options-wrapper { position: relative; }
.btn-options-black { background: black; color: white; border: none; padding: 10px 20px; border-radius: 20px; font-weight: bold; cursor: pointer; }
.options-dropdown { position: absolute; top: 100%; left: 0; margin-top: 5px; background: white; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); width: 180px; display: flex; flex-direction: column; z-index: 10; }
.options-dropdown button { background: white; border: none; padding: 10px 15px; text-align: left; cursor: pointer; border-bottom: 1px solid #eee; }
.options-dropdown button:hover { background: #f0f0f0; }

.image-wrapper { width: 400px; height: 250px; border: 1px solid #EEE; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.captured-chart { max-width: 100%; max-height: 100%; object-fit: contain; transition: transform 0.3s; }
.annotation-display { margin-top: 10px; padding: 5px 10px; background: #fffbe6; border: 1px solid #ffe58f; border-radius: 4px; font-size: 0.9rem; color: #333; max-width: 90%; text-align: center; z-index: 5; position: absolute; bottom: 10px; }
.annotation-input-box { display: flex; gap: 10px; width: 100%; max-width: 400px; }
.annotation-input-box input { flex-grow: 1; padding: 10px; border: 1px solid #ccc; border-radius: 4px; }
.btn-small-close { background: #ff4d4f; color: white; border: none; width: 30px; border-radius: 4px; cursor: pointer; }

.share-options-box { background-color: #E0E0E0; width: 100%; padding: 30px; border-radius: 15px; text-align: center; }
.share-options-box h3 { margin-top: 0; margin-bottom: 20px; color: #000; font-weight: bold; }
.social-buttons-row { display: flex; justify-content: center; gap: 15px; margin-bottom: 25px; flex-wrap: wrap; }
.pill-btn { background: black; color: white; border: none; padding: 12px 30px; border-radius: 30px; font-weight: bold; cursor: pointer; font-size: 0.9rem; }
.action-buttons-row { display: flex; justify-content: center; gap: 20px; }
.action-btn-green { background: #61a06e; color: white; border: none; padding: 12px 40px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 1rem; transition: background 0.3s; }
.action-btn-green:disabled { background: #88c999; cursor: default; }
</style>