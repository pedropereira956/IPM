<template>
  <div class="analise-page">

    <div class="header-section">
      <button class="btn-back" @click="goBack">← Voltar</button>
      <h1>Análise Temporal - {{ cityName }}</h1>
    </div>

    <div v-if="loading" class="loading">A carregar dados...</div>

    <div v-else class="content-wrapper">
      
      <div class="filters-container" v-if="!showChart">
        <div class="selectors-row">

          <div class="selector-group">
            <label>Período de Análise</label>
            <select v-model="selectedPeriod">
              <option value="6m">Últimos 6 meses</option>
              <option value="1y">Último ano</option>
              <option value="2y">Últimos 2 anos</option>
              <option value="custom">Personalizado</option>

            </select>
          </div>

          <div class="selector-group">
            <label>Métricas para Analisar</label>
            <select v-model="selectedMetric">
              <option value="price">Preço médio por noite</option>

              <option value="occupancy">Taxa de ocupação</option>
              <option value="listings">Número de Alojamentos</option>
              <option value="revenue">Receita total estimada</option>

            </select>
          </div>
        </div>

        <button class="btn-apply" @click="applyFilters">Aplicar filtros</button>
      </div>

      <div v-if="showChart" class="chart-section">
        
        <button class="btn-reset-filters" @click="showChart = false">Alterar Filtros</button>


        <div class="chart-card-large" id="temporal-chart-capture">

          <div class="chart-header">
             <div class="text-group">
               <h2>{{ chartTitle }}</h2>
               <p>Previsão e análise de tendências sazonais no mercado de {{ cityName }}.</p>
             </div>
             <button class="btn-export-green" @click="openShareModal">Exportar</button>
          </div>

          <div class="chart-container">
            <BarChart :key="chartKey" :chartData="chartData" :chartOptions="chartOptions" />
          </div>
          
          <div class="chart-footer-mark">InsideAirbnb - Análise Temporal: {{ cityName }}</div>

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
                <div v-else class="loading-preview">A gerar imagem...</div>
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

               <button class="action-btn-green" @click="copyImageToClipboard" :disabled="copySuccess">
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

import { ref, reactive, onMounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BarChart from '../components/BarChart.vue';
import html2canvas from 'html2canvas';


const route = useRoute();
const router = useRouter();

const cityId = route.params.cityId;

// Estado
const loading = ref(true);
const rawData = ref(null);
const cityName = ref('');
const showChart = ref(false);
const chartKey = ref(0);

// Filtros
const selectedPeriod = ref('1y');
const selectedMetric = ref('revenue');

// Gráfico
// Dados do gráfico
const chartData = reactive({
  labels: [],
  datasets: [{ label: 'Valor', data: [], backgroundColor: '#656d78', borderRadius: 4 }]
});

// Opções do gráfico
const chartOptions = ref({
  responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } }
});
const chartTitle = ref('');

// Modal
const showModal = ref(false);
const capturedImage = ref(null);
const copySuccess = ref(false);
const showOptionsMenu = ref(false);
const showAnnotationInput = ref(false);
const annotationText = ref('');
const rotationDegree = ref(0);

// Funções
// Buscar dados da API
const fetchData = async () => {

  try {
    const res = await fetch('http://localhost:3000/analiseTemporal');
    const data = await res.json();
    const cityInfo = data.find(c => c.cityId === cityId);
    if (cityInfo) {
      rawData.value = cityInfo;
      cityName.value = cityInfo.cityName;
    }

  } catch (error) { console.error("Erro:", error); } 
  finally { loading.value = false; }
};


const goBack = () => router.back();

// Aplicar filtros e atualizar gráfico
const applyFilters = () => {

  if (!rawData.value) return;
  chartTitle.value = rawData.value.description[selectedMetric.value];
  const allValues = rawData.value.data[selectedMetric.value];
  const allMonths = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  
  if (selectedPeriod.value === '6m') {
     chartData.labels = allMonths.slice(6, 12);
     chartData.datasets[0].data = allValues.slice(6, 12);

  } else {
     chartData.labels = allMonths;
     chartData.datasets[0].data = allValues;
  }

  chartKey.value++; 
  showChart.value = true;
};

// Resetar filtros
const resetFilters = () => { showChart.value = false; };

// Abrir modal de partilha e capturar imagem do gráfico
const openShareModal = async () => {

    showModal.value = true;
    capturedImage.value = null;
    copySuccess.value = false;
    showAnnotationInput.value = false;
    annotationText.value = '';
    rotationDegree.value = 0;

    await nextTick();
    const element = document.getElementById('temporal-chart-capture');

    if (element) {

        try {
            const btn = element.querySelector('.btn-export-green');
            if(btn) btn.style.display = 'none';
            const canvas = await html2canvas(element, { backgroundColor: '#ffffff', scale: 2 });
            capturedImage.value = canvas.toDataURL('image/png');
            if(btn) btn.style.display = 'block';
        } catch (e) { console.error(e); }
    }
};

// Fechar modal
const closeModal = () => showModal.value = false;

// Opções do modal
const toggleOptionsMenu = () => showOptionsMenu.value = !showOptionsMenu.value;

// Adicionar anotações
const enableAnnotation = () => { showAnnotationInput.value = true; showOptionsMenu.value = false; };

// Rodar imagem
const rotateImage = () => { rotationDegree.value += 90; showOptionsMenu.value = false; };

// Imprimir gráfico
const printChart = () => window.print();

// Copiar imagem para a área de transferência
const copyImageToClipboard = async () => { 

  if (!capturedImage.value) return; 

  try { 

    const res = await fetch(capturedImage.value); 
    const blob = await res.blob(); 
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); 
    copySuccess.value = true; 
    setTimeout(() => { copySuccess.value = false; }, 3000); 

  } catch(e) { alert("Erro ao copiar."); } 
};

// Partilhar em redes sociais
const shareTo = (platform) => {

  const text = `Análise Temporal de ${cityName.value} - Dados InsideAirbnb`;
  const url = window.location.href;

  switch (platform) {

    case 'facebook':
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
      break;

    case 'email':
      window.location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent('Vê este gráfico: ' + url)}`;
      break;

    case 'whatsapp':
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
      break;

    case 'mensagens':
      window.location.href = `sms:?body=${encodeURIComponent(text + ' ' + url)}`;
      break;

    case 'instagram':
      alert("O Instagram não permite partilha direta. Copie a imagem e publique manualmente.");
      break;
  }
};

// Montagem do componente
onMounted(() => fetchData());
</script>

<style scoped>
/* Estilos para a página de Análise Temporal */
.analise-page { padding: 40px; background-color: #FFFFFF; min-height: 100vh; text-align: center; }
.header-section { display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 60px; max-width: 1200px; margin-left: auto; margin-right: auto;}
.header-section h1 { font-size: 2.5rem; font-weight: 400; color: #000; margin: 0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); padding: 10px 30px; border-radius: 8px; background: white;}
.btn-back { position: absolute; left: 0; background: #757575; color: white; border: none; padding: 10px 25px; border-radius: 30px; font-size: 1rem; cursor: pointer; }

.content-wrapper { display: flex; justify-content: center; width: 100%; }

.filters-container { display: flex; flex-direction: column; align-items: flex-end; gap: 30px; width: 100%; max-width: 800px; }
.selectors-row { display: flex; justify-content: space-between; width: 100%; }
.selector-group { display: flex; flex-direction: column; text-align: left; width: 45%; }
.selector-group label { background: #D9D9D9; padding: 10px 15px; font-weight: bold; color: #333; display: block; border-radius: 4px 4px 0 0;}
.selector-group select { padding: 15px; border: none; background: #D9D9D9; font-size: 1rem; margin-top: 2px; cursor: pointer; width: 100%; border-radius: 0 0 4px 4px;}
.btn-apply { background: #757575; color: white; border: none; padding: 12px 30px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 1rem; }
.btn-apply:hover { background: #555; }

.chart-section { width: 100%; max-width: 900px; text-align: right; }
.btn-reset-filters { background: transparent; border: 1px solid #ccc; color: #666; padding: 5px 15px; border-radius: 20px; cursor: pointer; margin-bottom: 10px; }
.chart-card-large { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); text-align: center; width: 100%; }
.chart-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
.text-group { text-align: center; flex-grow: 1; }
.text-group h2 { margin: 0 0 10px 0; font-size: 1.3rem; color: #333; font-weight: normal;}
.text-group p { color: #666; margin: 0; max-width: 600px; margin: 0 auto; }
.btn-export-green { background-color: #61a06e; color: white; border: none; padding: 8px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; height: fit-content;}
.chart-container { height: 400px; width: 100%; }
.chart-footer-mark { margin-top: 20px; font-size: 0.8rem; color: #ccc; }
.loading { font-size: 1.5rem; color: #888; margin-top: 50px; }

.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-container.share-mode { width: 900px; background: white; border-radius: 12px; padding: 30px; }
.share-header-actions { margin-bottom: 20px; text-align: left; }
.btn-back-modal { background: #666; color: white; border: none; padding: 5px 15px; border-radius: 15px; cursor: pointer; }
.share-preview-section { display: flex; justify-content: center; margin-bottom: 30px; }
.preview-controls { display: flex; flex-direction: column; gap: 10px; margin-right: 20px; position: relative; }
.selected-badge { background: #eee; padding: 5px 15px; border-radius: 5px; font-weight: bold; margin-bottom: 10px; color: #333; }
.image-wrapper { width: 500px; height: 300px; background: #f9f9f9; border: 1px solid #ddd; display: flex; justify-content: center; align-items: center; position: relative; overflow: hidden; }
.captured-chart { max-width: 95%; max-height: 95%; object-fit: contain; }
.annotation-display { position: absolute; bottom: 10px; background: #fffbe6; padding: 5px; border: 1px solid #ffe58f; z-index: 5; }
.share-options-box { background: #eee; padding: 20px; border-radius: 10px; text-align: center; }
.social-buttons-row { display: flex; justify-content: center; gap: 15px; margin-bottom: 30px; flex-wrap: wrap; }
.pill-btn { background: black; color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer; }
.action-btn-green { background: #61a06e; color: white; border: none; padding: 10px 30px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.options-wrapper { position: relative; }
.btn-options-black { background: black; color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer; }
.options-dropdown { position: absolute; top: 100%; left: 0; background: white; border: 1px solid #ddd; width: 180px; display: flex; flex-direction: column; z-index: 10; }
.options-dropdown button { padding: 10px; border: none; background: white; text-align: left; cursor: pointer; border-bottom: 1px solid #eee; }
.annotation-input-box { display: flex; gap: 10px; width: 400px; margin: 0 auto 20px auto; }
</style>