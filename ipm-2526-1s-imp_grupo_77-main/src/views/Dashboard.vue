<template>
  <div class="dashboard-layout">

    <div class="dashboard-container" v-if="dashboardData">

      
      <aside class="sidebar">
        <div class="sidebar-section">

          <h3><router-link to="/explore">&lt; Voltar</router-link> ({{ dashboardData.cityName }})</h3>
        </div>
        
        <div class="sidebar-section">
          <h3>Filtros</h3>
          
          <div class="filter-group">
            <label>Tipo de Alojamento</label>
            <select v-model="filters.tipo">

              <option value="todos">Todos</option>
              <option value="Private room">Quarto Individual</option>

              <option value="Shared room">Quarto Partilhado</option>
              <option value="Entire home/apt">Casa/Apartamento</option>
              <option value="Hotel room">Hotel</option>
            </select>
          </div>

          <div class="filter-group">

            <label>Zonas</label>
            <select v-model="filters.zona">

              <option value="todas">Todas</option>
              <option v-for="zone in dashboardData.zones" :key="zone" :value="zone">{{ zone }}</option>
            </select>
          </div>

          <div class="filter-group">

            <label>Preço máx: {{ filters.precoMax }}€</label>
            <input type="range" min="50" max="1000" step="10" v-model="filters.precoMax" />

          </div>
          
          <button class="btn-filter" @click="applyFilters">Aplicar filtros</button>
          <button class="btn-filter-reset" @click="resetFilters">Restaurar filtros</button>

        </div>

        <nav class="sidebar-section navigation">

          <h3>Análise e Navegação</h3>
          <ul>

            <li><router-link :to="`/analise/${props.cidade}`">Análise Temporal</router-link></li>
            <li><router-link :to="`/tendencias/${props.cidade}`">Tendências</router-link></li>
            <li><a href="#" @click.prevent="goToCompare">Comparar cidades</a></li>
            <li><router-link :to="`/casos/${props.cidade}`">Casos emblemáticos</router-link></li>
          </ul>
        </nav>

        <div class="sidebar-section update-box">

          <p>Quer os dados em tempo real?</p>
          <button class="btn-update" @click="handleRealTimeUpdate">
             {{ isUpdated ? 'Dados Atualizados' : 'Atualizar' }}
          </button>
        </div>

        <div class="sidebar-actions">

          <button class="btn-export" @click="openDataModal">Exportar CSV/JSON</button>
          <button class="btn-help" @click="showHelpModal = true">Ajuda</button>
        </div>
      </aside>

      <main class="main-content">

        <div class="kpi-grid">

          <div class="kpi-card"><span class="kpi-title">Total Alojamentos</span><span class="kpi-value">{{ dashboardData.kpis.totalListings }}</span></div>
          <div class="kpi-card"><span class="kpi-title">Preço Médio</span><span class="kpi-value">{{ dashboardData.kpis.avgPrice }}€</span></div>
          <div class="kpi-card"><span class="kpi-title">Ocupação</span><span class="kpi-value">{{ dashboardData.kpis.occupancyRate }}%</span></div>
          <div class="kpi-card"><span class="kpi-title">Reviews</span><span class="kpi-value">{{ dashboardData.kpis.reviews }}</span></div>
          <div class="kpi-card"><span class="kpi-title">Mercado Habitacional</span><span class="kpi-value">1.240...</span></div>
          <div class="kpi-card"><span class="kpi-title">Densidade por Zona</span><span class="kpi-value">3 zonas...</span></div>
          <div class="kpi-card"><span class="kpi-title">Ocupação Média Anual</span><span class="kpi-value">245...</span></div>
          <div class="kpi-card"><span class="kpi-title">Crescimento Anual</span><span class="kpi-value">{{ dashboardData.kpis.growthRate }}</span></div>
        </div>

        <div class="charts-grid">

          <div class="chart-card" id="card-map">
            <div class="card-header">

              <h3>Mapa de Alojamentos - {{ dashboardData.cityName }}</h3>
              <button class="btn-export-small" @click="openShareModal('card-map')">Exportar</button>
            </div>

            <CityMap :listings="mapListingsData" :center="currentMapCenter" />
          </div>

          <div class="chart-card" id="card-occupancy"><div class="card-header"><h3>Evolução da ocupação - 12 meses</h3><button class="btn-export-small" @click="openShareModal('card-occupancy')">Exportar</button></div><BarChart :key="chartKey" :chartData="occupancyData" :chartOptions="occupancyOptions" /></div>
          <div class="chart-card" id="card-nights"><div class="card-header"><h3>Número de Noites por Reserva</h3><button class="btn-export-small" @click="openShareModal('card-nights')">Exportar</button></div><BarChart :key="chartKey" :chartData="nightsData" /></div>
          <div class="chart-card" id="card-scatter"><div class="card-header"><h3>Preço vs Ocupação</h3><button class="btn-export-small" @click="openShareModal('card-scatter')">Exportar</button></div><ScatterChart :key="chartKey" :chartData="priceVsOccupancyData" /></div>
          <div class="chart-card" id="card-top"><div class="card-header"><h3>Top 5 zonas com mais Alojamentos</h3><button class="btn-export-small" @click="openShareModal('card-top')">Exportar</button></div><BarChart :key="chartKey" :chartData="topZonasData" /></div>
          <div class="chart-card" id="card-dist"><div class="card-header"><h3>Distribuição por Tipo de Alojamento</h3><button class="btn-export-small" @click="openShareModal('card-dist')">Exportar</button></div><DonutChart :key="chartKey" :chartData="distributionData" :chartOptions="distributionOptions" /></div>
        </div>
        
        <div class="info-banner-gray" v-if="dashboardData.alerts && dashboardData.alerts[0]">{{ dashboardData.alerts[0] }}</div>
        <div class="info-banner-blue" v-if="dashboardData.alerts && dashboardData.alerts[1]">{{ dashboardData.alerts[1] }}</div>
      </main>

    </div>
    
    <div v-else style="padding: 3rem; text-align: center; font-size: 1.2rem; color: #666;">
      <p>A carregar dados de {{ cidade }}...</p>
    </div>


    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-container" :class="{ 'share-mode': modalMode === 'share' }">

        <div v-if="modalMode === 'data'">
          <div class="modal-header" v-if="exportStep === 'success'"><div class="success-bar">InsideAirbnb Dashboard</div></div>
          <div v-if="exportStep === 'select'" class="modal-content"><h2>Exportar dados como:</h2><div class="export-options">
            <button class="btn-modal-option black" @click="handleExport('json')">JSON</button><button class="btn-modal-option black" @click="handleExport('csv')">CSV</button></div></div>

          <div v-else-if="exportStep === 'success'" class="modal-content success-content"><h2>Resultados exportados com sucesso!</h2></div>

          <div class="modal-footer"><button class="btn-modal-action green-outline" @click="closeModal">Cancelar</button>
            <button class="btn-modal-action green-filled" @click="closeModal">{{ exportStep === 'success' ? 'Fechar' : 'Exportar' }}</button></div>
        </div>

        <div v-else-if="modalMode === 'share'" class="share-layout">

          <div class="share-header-actions"><button class="btn-back-modal" @click="closeModal">← Voltar</button></div>
          <div class="share-body">

            <div class="share-preview-section">
               <div class="preview-controls">

                  <div class="selected-badge">1 Imagem Selecionada</div>

                  <div class="options-wrapper"><button class="btn-options-black" @click="toggleOptionsMenu">Opções ></button>
                    <div class="options-dropdown" v-if="showOptionsMenu"><button @click="enableAnnotation">Adicionar Anotações</button><button @click="rotateImage">Rodar Imagem</button></div></div>
               </div>

               <div class="image-wrapper">
                 <img v-if="capturedImage" :src="capturedImage" class="captured-chart" :style="{ transform: `rotate(${rotationDegree}deg)` }" />
                 <div v-else class="loading-preview">A processar imagem...</div>

                 <div v-if="annotationText" class="annotation-display">📝 {{ annotationText }}</div>
               </div>
            </div>
            <div v-if="showAnnotationInput" class="annotation-input-box"><input type="text" v-model="annotationText" placeholder="Escreva a sua nota..." autofocus /><button class="btn-small-close" @click="showAnnotationInput = false">✕</button></div>
            <div class="share-options-box">
              <h3>Compartilhar como:</h3>
              <div class="social-buttons-row"><button class="pill-btn" @click="shareTo('facebook')">Facebook</button><button class="pill-btn" @click="shareTo('email')">E-mail</button>
                <button class="pill-btn" @click="shareTo('whatsapp')">Whatsapp</button><button class="pill-btn" @click="shareTo('mensagens')">Mensagens</button><button class="pill-btn" @click="shareTo('instagram')">Instagram</button></div>

              <div class="action-buttons-row"><button class="action-btn-green" @click="printChart">Imprimir</button><button class="action-btn-green" @click="copyImage" :disabled="copySuccess">{{ copySuccess ? 'Copiado!' : 'Copiar Imagem' }}</button></div>
            </div>

          </div>

        </div>

      </div>
    </div>

    <HelpModal v-if="showHelpModal" @close="showHelpModal = false" />

    <div v-if="showToast" class="toast-notification" :class="toastType">

      <div class="toast-icon">{{ toastType === 'error' ? '⚠️' : 'ℹ️' }}</div>
      <div class="toast-message">{{ toastMessage }}</div>
    </div>

  </div>
</template>

<script setup>

import { reactive, ref, onMounted, watch, nextTick, computed } from 'vue';
import { useRouter } from 'vue-router';

import BarChart from '../components/BarChart.vue';
import DonutChart from '../components/DonutChart.vue';
import ScatterChart from '../components/ScatterChart.vue';
import CityMap from '../components/CityMap.vue';
import HelpModal from '../components/HelpModal.vue';


const props = defineProps({ cidade: String });


const cityCoordinates = {
  'lisboa': [38.7223, -9.1393],
  'porto': [41.1579, -8.6291],
  'madrid': [40.4168, -3.7038],
  'paris': [48.8566, 2.3522],
  'londres': [51.5074, -0.1278],
  'nova-iorque': [40.7128, -74.0060]
};

const router = useRouter();

// --- COMPUTED: CENTRO DO MAPA ---
const currentMapCenter = computed(() => {

  // 1. Tenta ir buscar ao objeto dashboardData se a API retornar isso (idealmente)
  if (dashboardData.value && dashboardData.value.coords) {
    return dashboardData.value.coords;
  }
  // 2. Se não, usa o nosso dicionário local baseado no ID da URL

  if (cityCoordinates[props.cidade]) {
    return cityCoordinates[props.cidade];
  }

  // 3. Fallback para Lisboa
  return [38.7223, -9.1393];
});

// DADOS
const dashboardData = ref(null);
const originalData = ref(null); // BACKUP
const filters = reactive({ tipo: 'todos', zona: 'todas', precoMax: 1000 });

const lastAppliedFilters = ref(null); // Para comparar

// ESTADOS
const isUpdated = ref(false);

const showToast = ref(false);
const toastMessage = ref('');
const toastType = ref('success'); // 'success' ou 'error'
const chartKey = ref(0);


// GRÁFICOS
const mapListingsData = ref([]);
const occupancyData = reactive({ labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], datasets: [{ data: [], backgroundColor: '#7DA476' }] });
const occupancyOptions = ref({ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } });
const nightsData = reactive({ labels: ['1', '2', '3', '4', '5', '6', '7-14', '15-30', '30+'], datasets: [{ data: [], backgroundColor: '#7DA476' }] });
const priceVsOccupancyData = reactive({ datasets: [{ data: [], backgroundColor: 'rgba(125, 164, 118, 0.7)' }] });
const topZonasData = reactive({ labels: [], datasets: [{ data: [], backgroundColor: '#7DA476' }] });
const distributionData = reactive({ labels: ['Casa/apartamento inteiro', 'Quarto privado', 'Quarto de hotel', 'Quarto partilhado'], datasets: [{ data: [], backgroundColor: ['#7DA476', '#E67E22', '#F1C40F', '#3498DB'] }] });
const distributionOptions = ref({ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', } } });

// MODAIS
const showModal = ref(false);
const showHelpModal = ref(false);
const modalMode = ref('data'); 
const exportStep = ref('select');
const dataToExport = ref(null);
const capturedImage = ref(null);
const copySuccess = ref(false);
const showOptionsMenu = ref(false);
const showAnnotationInput = ref(false);
const annotationText = ref('');
const rotationDegree = ref(0);

// --- HELPER: ATUALIZAR GRÁFICOS ---
const updateCharts = (data) => {

  mapListingsData.value = data.charts.mapListings;
  occupancyData.datasets[0].data = data.charts.occupancy;
  nightsData.datasets[0].data = data.charts.nights;
  priceVsOccupancyData.datasets[0].data = data.charts.priceVsOccupancy;
  topZonasData.labels = data.charts.topZonas.labels;
  topZonasData.datasets[0].data = data.charts.topZonas.data;
  distributionData.datasets[0].data = data.charts.distribution;
  chartKey.value++;

};

// --- TOAST ---
const triggerToast = (msg, type = 'success') => {
  toastMessage.value = msg;
  toastType.value = type;
  showToast.value = true;
  setTimeout(() => { showToast.value = false; }, 3000);
};

// --- APLICAR FILTROS (SIMULAÇÃO INTELIGENTE) ---
const applyFilters = () => {

  // 1. Validação de Filtros Iguais
  if (JSON.stringify(filters) === JSON.stringify(lastAppliedFilters.value)) {
    triggerToast("Atenção: Estes filtros já estão aplicados.", "error");
    return;
  }
  
  if (!originalData.value) return;

  // 2. Criar cópia para modificar (Simulação)
  let filtered = JSON.parse(JSON.stringify(originalData.value));
  let factor = 1.0; // Fator de redução base

  // Lógica de Tipo
  if (filters.tipo !== 'todos') {
    factor *= 0.4; // Reduz para 40%
    // Ajusta o gráfico de Distribuição (Donut) para destacar o tipo
    const mapTipos = { 'Entire home/apt': 0, 'Private room': 1, 'Hotel room': 2, 'Shared room': 3 };
    const idx = mapTipos[filters.tipo];
    if (idx !== undefined) {
        // Zera os outros e põe valor no selecionado
        filtered.charts.distribution = [0, 0, 0, 0];
        filtered.charts.distribution[idx] = Math.floor(Math.random() * 5000) + 500;
    }
  }

  // Lógica de Zona
  if (filters.zona !== 'todas') {

    factor *= 0.3; // Reduz mais se for zona específica
    // Ajusta Top Zonas para mostrar só esta
    filtered.charts.topZonas.labels = [filters.zona];

    filtered.charts.topZonas.data = [Math.floor(Math.random() * 800) + 200];
  }

  // Lógica de Preço
  if (filters.precoMax < 1000) {

    // Se preço for baixo, fator diminui
    const priceRatio = filters.precoMax / 1000;
    factor *= Math.max(0.1, priceRatio); 
    // Filtra pontos do Scatter Chart
    if (filtered.charts.priceVsOccupancy) {
       filtered.charts.priceVsOccupancy = filtered.charts.priceVsOccupancy.filter(p => p.x <= filters.precoMax);
    }

    // Ajusta preço médio
    filtered.kpis.avgPrice = Math.min(filtered.kpis.avgPrice, Math.floor(filters.precoMax * 0.8));
  }

  // Aplica a redução aos números globais

  filtered.kpis.totalListings = Math.floor(originalData.value.kpis.totalListings * factor);
  filtered.charts.occupancy = filtered.charts.occupancy.map(v => Math.floor(v * factor));
  filtered.charts.nights = filtered.charts.nights.map(v => Math.floor(v * factor));

  // Atualiza
  dashboardData.value = filtered;
  updateCharts(filtered);
  
  lastAppliedFilters.value = JSON.parse(JSON.stringify(filters));
  triggerToast("Filtros aplicados com sucesso!", "success");
};


// --- RESTAURAR FILTROS ---
const resetFilters = () => {

  filters.tipo = 'todos';
  filters.zona = 'todas';
  filters.precoMax = 1000;
  
  if (originalData.value) {

    dashboardData.value = JSON.parse(JSON.stringify(originalData.value)); // Restaura do backup
    updateCharts(dashboardData.value);
    lastAppliedFilters.value = null;
    triggerToast("Filtros restaurados.", "success");
  }
};

// ATUALIZAR
const handleRealTimeUpdate = () => {

  if (isUpdated.value) {
    triggerToast("Os dados já se encontram atualizados em tempo real.", "error");
  } else {

    if (dashboardData.value) {
       dashboardData.value.kpis.totalListings += 77; 
       dashboardData.value.kpis.avgPrice += 2;
    }
    isUpdated.value = true;
    triggerToast("Dados atualizados com sucesso!", "success");
  }

};

// MODAL E FETCH (Código padrão)
// EXPORTAÇÃO DE DADOS
const openDataModal = () => { modalMode.value = 'data'; dataToExport.value = dashboardData.value; exportStep.value = 'select'; showModal.value = true; };

// PARTILHA DE IMAGENS
const openShareModal = async (cardId) => { modalMode.value = 'share'; capturedImage.value = null; copySuccess.value = false; showOptionsMenu.value = false; showAnnotationInput.value = false; annotationText.value = ''; rotationDegree.value = 0; showModal.value = true; await nextTick(); const cardElement = document.getElementById(cardId); if (cardElement) { const canvas = cardElement.querySelector('canvas'); if (canvas) capturedImage.value = canvas.toDataURL('image/png'); else { const img = cardElement.querySelector('img'); if (img) capturedImage.value = img.src; } } };

// FECHAR MODAL
const closeModal = () => { showModal.value = false; };

// OPÇÕES DE PARTILHA
const toggleOptionsMenu = () => { showOptionsMenu.value = !showOptionsMenu.value; };

// ANOTAÇÕES E ROTAÇÃO
const enableAnnotation = () => { showAnnotationInput.value = true; showOptionsMenu.value = false; };

// RODAR IMAGEM
const rotateImage = () => { rotationDegree.value += 90; showOptionsMenu.value = false; };

// PARTILHA
const shareTo = (platform) => {

  const text = `Dados Airbnb de ${dashboardData.value.cityName} - Dashboard`;
  const url = window.location.href;

  switch (platform) {
    case 'facebook':
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
      break;
    case 'email':
      window.location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent('Vê estes dados: ' + url)}`;
      break;
    case 'whatsapp':
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
      break;
    case 'mensagens':
      window.location.href = `sms:?body=${encodeURIComponent(text + ' ' + url)}`;
      break;

    case 'instagram':
      alert("O Instagram não permite partilha direta de links. Por favor copie a imagem e publique manualmente.");
      break;
  }

};

// COPIAR IMAGEM
const copyImage = async () => { 
  if (!capturedImage.value) return; 
  try { 
    const res = await fetch(capturedImage.value); 
    const blob = await res.blob(); 
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); 
    copySuccess.value = true; 
    setTimeout(() => { 
      copySuccess.value = false;
     }, 3000);
    }
    catch(e) {
       alert("Erro ao copiar."); 
    } 
};

// IMPRIMIR
const printChart = () => { window.print(); };

// EXPORTAÇÃO DE DADOS
const handleExport = (f) => { 
  const n = `Dashboard_${props.cidade}`; 
  if (f === 'json') exportAsJSON(dataToExport.value, n); 
  else exportAsCSV(dataToExport.value, n); 
  exportStep.value = 'success';
};

// HELPERS DE DOWNLOAD
const downloadFile = (c, n, t) => { 
  const a = document.createElement("a"); 
  const f = new Blob([c], { type: t }); 
  a.href = URL.createObjectURL(f); 
  a.download = n; a.click(); 
  URL.revokeObjectURL(a.href); 
};

// EXPORTAÇÃO JSON E CSV
const exportAsJSON = (d, n) => { 
  downloadFile(JSON.stringify(d, null, 2), `${n}.json`, 'text/json');
};

// CSV SIMPLES
const exportAsCSV = (d, n) => { 
  try { let arr = Array.isArray(d) ? d : [d]; 
    const h = Object.keys(arr[0] || {}); 
    let c = h.join(",") + "\n"; arr.forEach(r => { c += h.map(k => `"${r[k] || ''}"`).join(",") + "\n"; }); 
    downloadFile(c, `${n}.csv`, 'text/csv'); 
  } catch(e) { 
    alert("Use JSON."); 
  } 
};

// NAVEGAÇÃO PARA COMPARAR
const goToCompare = () => { 
  router.push(`/compare-select/${props.cidade}`); 
};

// FETCH DE DADOS
const fetchDashboardData = async () => { 

    dashboardData.value = null; 
    isUpdated.value = false; 
    lastAppliedFilters.value = null;
    dashboardData.value = null;

    try { 

        const response = await fetch(`http://localhost:3000/dashboard?cityId=${props.cidade}`); 
        const data = await response.json(); 
        if (data.length > 0) { 
            const cityData = data[0]; 
            originalData.value = JSON.parse(JSON.stringify(cityData)); // BACKUP INICIAL
            dashboardData.value = cityData; 
            updateCharts(cityData);
        } 
    } catch (error) { console.error("Erro API:", error); } 
};

// MONTAR E WATCHER
onMounted(() => { fetchDashboardData(); });

// Re-fetch quando a cidade mudar
watch(() => props.cidade, () => { fetchDashboardData(); });
</script>

<style scoped>
/* ESTILOS (Mantidos) */
.dashboard-layout { display: flex; flex-direction: column; }
.dashboard-container { display: flex; flex-grow: 1; padding: 1.5rem; gap: 1.5rem; max-width: 100%; padding: 0; }
.sidebar { width: 280px; flex-shrink: 0; display: flex; flex-direction: column; gap: 1.5rem; padding: 1.5rem; background-color: #FFFFFF; border-right: 1px solid #E0E0E0; }
.sidebar-section { background: #F8F9FA; padding: 1.25rem; border-radius: 8px; }
.sidebar-section h3 { margin-top: 0; margin-bottom: 1rem; font-size: 1rem; }
.sidebar-section h3 a { color: #7DA476; text-decoration: none; }
.filter-group { margin-bottom: 1rem; }
.filter-group label { display: block; font-size: 0.875rem; margin-bottom: 0.5rem; }
.filter-group select, .filter-group input[type="range"] { width: 100%; }
.btn-filter, .btn-filter-reset, .btn-update, .btn-export, .btn-help { width: 100%; padding: 0.6rem; border: 1px solid #CCC; border-radius: 4px; cursor: pointer; margin-top: 0.5rem; }
.btn-filter { background-color: #7DA476; color: white; border-color: #7DA476; }
.navigation ul { list-style: none; padding: 0; margin: 0; }
.navigation li a { display: block; padding: 0.5rem 0; text-decoration: none; color: #444; }
.navigation li a.active { font-weight: bold; color: #7DA476; }
.main-content { flex-grow: 1; display: flex; flex-direction: column; gap: 1.5rem; padding: 1.5rem; overflow-y: auto; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
.kpi-card { background: #FFFFFF; padding: 1rem 1.25rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05); display: flex; flex-direction: column; }
.kpi-title { font-size: 0.875rem; color: #666; margin-bottom: 0.25rem; }
.kpi-value { font-size: 1.75rem; font-weight: 600; color: #333; }
.charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
.chart-card { background: #FFFFFF; padding: 1.25rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05); display: flex; flex-direction: column; min-height: 350px; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.card-header h3 { margin: 0; font-size: 1.1rem; }
.btn-export-small { background: #F0F0F0; border: 1px solid #DDD; padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem; cursor: pointer; transition: background 0.3s; }
.btn-export-small:hover { background: #e0e0e0; }
.info-banner-gray, .info-banner-blue { padding: 1rem 1.25rem; border-radius: 8px; font-weight: 500; text-align: center; }
.info-banner-gray { background: #E9ECEF; color: #495057; }
.info-banner-blue { background: #D6EAF8; color: #154360; }

.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-container { background-color: #F5F5F5; border-radius: 12px; overflow: hidden; width: 600px; max-width: 90%; box-shadow: 0 10px 25px rgba(0,0,0,0.2); text-align: center; }
.modal-container.share-mode { width: 900px; max-width: 95%; background-color: white; }
.success-bar { background-color: #61a06e; color: white; padding: 15px; font-weight: bold; font-size: 1.2rem; text-align: left; padding-left: 30px; }
.modal-content, .data-content, .success-content { padding: 40px 30px; }
.export-options { display: flex; justify-content: center; gap: 30px; margin-bottom: 20px; }
.btn-modal-option.black { background-color: black; color: white; border: none; padding: 15px 40px; border-radius: 30px; font-weight: bold; cursor: pointer; }
.modal-footer { padding: 20px 30px 40px; display: flex; justify-content: center; gap: 20px; }
.green-outline { background: transparent; border: 2px solid #61a06e; color: #61a06e; padding: 10px 30px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.green-filled { background: #61a06e; border: 2px solid #61a06e; color: white; padding: 10px 30px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.share-layout { padding: 40px; text-align: left; }
.share-header-actions { margin-bottom: 20px; }
.btn-back-modal { background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; }
.share-body { display: flex; flex-direction: column; align-items: center; gap: 30px; }
.share-preview-section { display: flex; width: 100%; justify-content: space-between; align-items: flex-start; }
.preview-controls { display: flex; flex-direction: column; gap: 10px; position: relative; } 
.selected-badge { background: #DDD; padding: 10px 20px; border-radius: 5px; font-weight: bold; color: #333; }
.options-wrapper { position: relative; }
.btn-options-black { background: black; color: white; border: none; padding: 10px 20px; border-radius: 20px; font-weight: bold; cursor: pointer; }
.options-dropdown { position: absolute; top: 100%; left: 0; margin-top: 5px; background: white; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); overflow: hidden; z-index: 10; width: 180px; display: flex; flex-direction: column; }
.options-dropdown button { background: white; border: none; padding: 10px 15px; text-align: left; cursor: pointer; border-bottom: 1px solid #eee; transition: background 0.2s; }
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

/* TOAST NOTIFICATION */
.toast-notification {
  position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
  background-color: #ffffff; color: #333; padding: 15px 25px; border-radius: 50px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.15); z-index: 3000;
  display: flex; align-items: center; gap: 10px; animation: slideDown 0.5s ease;
  font-weight: 500;
}
.toast-notification.success { border-left: 5px solid #61a06e; }
.toast-notification.error { border-left: 5px solid #e74c3c; }
.toast-icon { font-size: 1.2rem; }
@keyframes slideDown { from { top: -50px; opacity: 0; } to { top: 20px; opacity: 1; } }
</style>