<template>

  <div class="casos-page">
    <div class="header-section">
      <button class="btn-back" @click="goBack">← Voltar</button>

      <div class="header-text" v-if="cityData">
        <h1>Casos Emblemáticos e Ações de Regularização - {{ cityData.cityName }}</h1>

        <p>Casos críticos identificados no mercado de alojamento local, evidenciando padrões de uso irregular e sobrecarga em áreas residenciais.</p>
      </div>
    </div>


    <div v-if="loading" class="loading">A carregar casos...</div>


    <div v-else-if="cityData" class="content-container">
      
      <div class="alert-card" id="cases-content-capture">
        
        <div class="card-top-header">

          <div class="title-with-icon">
            <span class="warning-icon">⚠️</span>
            <h2>Casos Críticos Identificados:</h2>
          </div>

          <button class="btn-export-green" @click="openShareModal">Exportar</button>
        </div>


        <div class="cases-grid">
          <div class="case-column">
            <div class="case-number">1</div>
            <div class="case-content">

              <h3>“{{ cityData.alertType }}”</h3>
              <ul>
                <li>• {{ cityData.stats.properties }}</li>
                <li>• {{ cityData.stats.revenue }}</li>
                <li>• <span class="red-text">Impacto:</span> {{ cityData.stats.impact }}</li>

              </ul>
            </div>
          </div>

          <div class="case-column">

            <div class="case-number">2</div>
            <div class="case-content">
              <h3>Zona Saturada – {{ cityData.criticalZone }}</h3>

              <ul>
                <li v-for="(detail, index) in cityData.zoneDetails" :key="index">
                  • {{ detail }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="card-footer-details">
          <div class="magnify-icon">🔍</div>

          <div class="details-list">
            <h3>Detalhes por Caso:</h3>

            <ul>
              <li>• Lista de propriedades</li>
              <li>• Análise de impacto</li>
              <li>• Recomendações específicas</li>
              <li>• Histórico de queixas</li>
            </ul>
          </div>
        </div>
        
        <div class="chart-footer-mark">InsideAirbnb - Relatório de Casos: {{ cityData.cityName }}</div>

      </div>
    </div>

    <div v-else class="no-data">Dados não encontrados para esta cidade.</div>

    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">

      <div class="modal-container share-mode">
        
        <button class="btn-back-modal" @click="closeModal">← Voltar</button>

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
                <div v-else class="loading-preview">A gerar imagem do relatório...</div>
                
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
import { useRoute, useRouter } from 'vue-router';
import html2canvas from 'html2canvas'; 

const route = useRoute();
const router = useRouter();

const cityId = route.params.cityId;

const loading = ref(true);
const cityData = ref(null);

// Estados Modal
const showModal = ref(false);
const capturedImage = ref(null);
const copySuccess = ref(false);
const showOptionsMenu = ref(false);
const showAnnotationInput = ref(false);
const annotationText = ref('');
const rotationDegree = ref(0);

// Fetch Data
const fetchCases = async () => {
  
  try {

    const res = await fetch('http://localhost:3000/casos');
    const data = await res.json();
    cityData.value = data.find(c => c.cityId === cityId);
  } catch (error) {
    console.error("Erro:", error);
  } finally {
    loading.value = false;
  }
};

const goBack = () => router.back();

// Abrir Modal e Capturar Imagem
const openShareModal = async () => {

  showModal.value = true;
  capturedImage.value = null;
  copySuccess.value = false;
  
  // Resetar estados
  showOptionsMenu.value = false;
  showAnnotationInput.value = false;
  annotationText.value = '';
  rotationDegree.value = 0;

  await nextTick(); 

  const elementToCapture = document.getElementById('cases-content-capture');
  
  // Captura de Imagem
  if (elementToCapture) {

      try {
          // Esconde o botão 'Exportar' temporariamente
          const btn = elementToCapture.querySelector('.btn-export-green');
          if(btn) btn.style.display = 'none';

          const canvas = await html2canvas(elementToCapture, { 
              backgroundColor: '#ffffff',
              scale: 2 
          });
          capturedImage.value = canvas.toDataURL('image/png');

          if(btn) btn.style.display = 'block'; // Devolve o botão
      } catch (e) {
          console.error("Erro ao gerar imagem:", e);
      }
  }
};

// Fechar Modal
const closeModal = () => showModal.value = false;

// Opções de Edição
const toggleOptionsMenu = () => { showOptionsMenu.value = !showOptionsMenu.value; };
// Adicionar Anotações
const enableAnnotation = () => { showAnnotationInput.value = true; showOptionsMenu.value = false; };
// Rodar Imagem
const rotateImage = () => { rotationDegree.value += 90; showOptionsMenu.value = false; };

// Imprimir Imagem
const printChart = () => window.print();

// Copiar Imagem Real
const copyImage = async () => {

  if (!capturedImage.value) return;

  try {

    const res = await fetch(capturedImage.value);
    const blob = await res.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    
    copySuccess.value = true;
    setTimeout(() => { copySuccess.value = false; }, 3000);

  } catch(e) { 

    console.error(e);
    alert("Erro ao copiar. O browser pode não suportar esta ação."); 
  }
};

// Links REAIS de Partilha
const shareTo = (platform) => {

  const text = `Relatório de Casos Emblemáticos em ${cityData.value.cityName}`;
  const url = window.location.href;

  switch (platform) {

    case 'facebook':
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
      break;

    case 'email':
      window.location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(text + '\n\n' + url)}`;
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

// Iniciar Fetch
onMounted(() => {
  fetchCases();
});

</script>

<style scoped>
/* Layout da Página */
.casos-page { padding: 40px; background-color: #FAFAFA; min-height: 100vh; text-align: center; }
.header-section { margin-bottom: 50px; position: relative; max-width: 900px; margin: 0 auto 50px; }
.btn-back { position: absolute; left: -100px; top: 0; background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; }
.header-text h1 { font-size: 2rem; color: #333; margin-bottom: 20px; font-weight: 500; }
.header-text p { color: #555; max-width: 700px; margin: 0 auto; line-height: 1.5; }

/* Conteúdo do Cartão */
.content-container { display: flex; justify-content: center; }
.alert-card { background: white; width: 100%; max-width: 900px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); padding: 40px; text-align: left; }

.card-top-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.title-with-icon { display: flex; align-items: center; gap: 15px; }
.warning-icon { font-size: 2rem; }
.title-with-icon h2 { font-size: 1.3rem; margin: 0; font-weight: 700; color: #333; }
.btn-export-green { background-color: #61a06e; color: white; border: none; padding: 8px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; }

.cases-grid { display: flex; gap: 40px; margin-bottom: 40px; }
.case-column { flex: 1; display: flex; gap: 15px; }
.case-number { font-size: 2.5rem; font-weight: bold; color: #333; line-height: 1; }
.case-content h3 { font-size: 1.1rem; font-weight: 700; margin: 0 0 10px 0; }
.case-content ul { list-style: none; padding: 0; margin: 0; }
.case-content li { font-size: 0.95rem; color: #444; margin-bottom: 8px; }
.red-text { color: #D32F2F; font-weight: bold; }
.chart-footer-mark { margin-top: 30px; font-size: 0.8rem; color: #ccc; text-align: center; }

.card-footer-details { display: flex; gap: 20px; align-items: flex-start; padding-top: 20px; border-top: 1px solid #eee; }
.magnify-icon { font-size: 2rem; transform: rotate(90deg); }
.details-list h3 { font-size: 1.1rem; font-weight: 700; margin: 0 0 10px 0; }
.details-list ul { list-style: none; padding: 0; }
.details-list li { font-size: 0.95rem; color: #444; margin-bottom: 5px; }

.loading, .no-data { text-align: center; color: #888; font-size: 1.2rem; margin-top: 50px; }

.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }

.modal-container.share-mode {
  width: 900px; max-width: 95%; background-color: white; border-radius: 12px; 
  overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
  position: relative;
  padding: 40px;
}

/* Botão Voltar no Canto */
.btn-back-modal { 
  position: absolute; /* Fixa no canto */
  top: 25px; 
  left: 25px; 
  background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; z-index: 10;
}

.share-body { display: flex; flex-direction: column; align-items: center; gap: 30px; margin-top: 20px; }
.share-preview-section { display: flex; width: 100%; justify-content: space-between; align-items: flex-start; }
.preview-controls { display: flex; flex-direction: column; gap: 10px; position: relative; margin-top: 60px;} 
.selected-badge { background: #DDD; padding: 10px 20px; border-radius: 5px; font-weight: bold; color: #333; }

.options-wrapper { position: relative; }
.btn-options-black { background: black; color: white; border: none; padding: 10px 20px; border-radius: 20px; font-weight: bold; cursor: pointer; }
.options-dropdown { position: absolute; top: 100%; left: 0; margin-top: 5px; background: white; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); width: 180px; display: flex; flex-direction: column; z-index: 10; }
.options-dropdown button { background: white; border: none; padding: 10px 15px; text-align: left; cursor: pointer; border-bottom: 1px solid #eee; }
.options-dropdown button:hover { background: #f0f0f0; }

/* Imagem Capturada */
.image-wrapper { width: 500px; height: 300px; border: 1px solid #EEE; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; overflow: hidden; background: #fff; }
.captured-chart { max-width: 95%; max-height: 95%; object-fit: contain; transition: transform 0.3s; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.loading-preview { color: #999; font-style: italic; }

.annotation-display { margin-top: 10px; padding: 5px 10px; background: #fffbe6; border: 1px solid #ffe58f; border-radius: 4px; font-size: 0.9rem; color: #333; max-width: 90%; text-align: center; z-index: 5; position: absolute; bottom: 10px; }
.annotation-input-box { display: flex; gap: 10px; width: 100%; max-width: 500px; }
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