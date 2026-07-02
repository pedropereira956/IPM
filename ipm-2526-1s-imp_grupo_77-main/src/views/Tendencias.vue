<template>
  <div class="tendencias-page">
    
    <div class="header-section">
      <button class="btn-back" @click="goBack">← Voltar</button>

      <div class="header-text" v-if="cityData">
        <h1>Tendências de Mercado — {{ cityData.cityName }}</h1>
        <p>Análise das principais variações e padrões recentes no mercado de alojamento local.</p>

      </div>
    </div>

    <div v-if="loading" class="loading">A carregar tendências...</div>

    <div v-else-if="cityData" class="content-container">
      
      <div class="trend-card" id="trends-content-capture">

        <div class="card-header">
          <h2 class="trends-title-box">Tendências Identificadas</h2>
          
          <button class="btn-export-green" @click="openShareModal">
              Partilhar Relatório

          </button>
        </div>

        <div class="trends-columns">
            <div class="trend-col up">

              <div class="col-header">

                <span class="arrow-icon up">↑</span>
                <h3>EM ALTA</h3>
              </div>
              <ul>
                <li v-for="(item, index) in cityData.up" :key="index">

                  <span class="list-arrow up">↑</span> {{ item }}
                </li>
              </ul>
            </div>

            <div class="trend-col down">
              <div class="col-header">

                <span class="arrow-icon down">↓</span>

                <h3>EM BAIXA</h3>
              </div>
              <ul>
                <li v-for="(item, index) in cityData.down" :key="index">
                  <span class="list-arrow down">↓</span> {{ item }}

                </li>
              </ul>

            </div>
        </div>
        
        <div class="chart-footer-mark">InsideAirbnb - Relatório de Tendências {{ cityData.cityName }}</div>
      </div>

    </div>

    <div v-else class="no-data">Dados não encontrados para esta cidade.</div>

    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-container share-mode">

          <div class="share-header-actions"><button class="btn-back-modal" @click="closeModal">← Voltar</button></div>
          <div class="share-body">
            <div class="share-preview-section">
               <div class="preview-controls">
                  <div class="selected-badge">1 Imagem Selecionada</div>

                  <div class="options-wrapper">
                    <button class="btn-options-black" @click="toggleOptionsMenu">Opções ></button>

                    <div class="options-dropdown" v-if="showOptionsMenu"><button @click="enableAnnotation">Adicionar Anotações</button><button @click="rotateImage">Rodar Imagem</button></div>
                  </div>
               </div>
               <div class="image-wrapper">

                 <img v-if="capturedImage" :src="capturedImage" class="captured-chart" :style="{ transform: `rotate(${rotationDegree}deg)` }" />
                 <div v-else class="loading-preview">A gerar pré-visualização...</div>

                 <div v-if="annotationText" class="annotation-display">📝 {{ annotationText }}</div>
               </div>
            </div>
            <div v-if="showAnnotationInput" class="annotation-input-box"><input type="text" v-model="annotationText" placeholder="Escreva a sua nota..." autofocus /><button class="btn-small-close" @click="showAnnotationInput = false">✕</button></div>
            <div class="share-options-box">

              <h3>Compartilhar como:</h3>
              <div class="social-buttons-row">

                 <button class="pill-btn" @click="shareTo('facebook')">Facebook</button>
                 <button class="pill-btn" @click="shareTo('email')">E-mail</button>
                 <button class="pill-btn" @click="shareTo('whatsapp')">Whatsapp</button>
                 <button class="pill-btn" @click="shareTo('mensagens')">Mensagens</button>
                 <button class="pill-btn" @click="shareTo('instagram')">Instagram</button>
              </div>
              <div class="action-buttons-row"><button class="action-btn-green" @click="printChart">Imprimir</button><button class="action-btn-green" @click="copyImageToClipboard" :disabled="copySuccess">{{ copySuccess ? 'Copiado!' : 'Copiar Imagem' }}</button></div>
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
const cidadeId = route.params.cityId;
const cityData = ref(null);
const loading = ref(true);

// Estados do Modal
const showModal = ref(false);
const capturedImage = ref(null);
const copySuccess = ref(false);
const showOptionsMenu = ref(false);
const showAnnotationInput = ref(false);
const annotationText = ref('');
const rotationDegree = ref(0);

// Buscar dados da cidade ao montar o componente
onMounted(async () => {

  try {
    const response = await fetch(`http://localhost:3000/tendencias?cityId=${cidadeId}`);
    const data = await response.json();

    if (data.length > 0) cityData.value = data[0];
    
  } catch (error) { 
    console.error("Erro:", error); 

  } finally { 
    loading.value = false; 

  }
});

// Função de voltar
const goBack = () => router.back();

// --- FUNÇÃO PRINCIPAL: ABRIR MODAL E GERAR IMAGEM ---
const openShareModal = async () => {

    showModal.value = true;
    capturedImage.value = null; 
    copySuccess.value = false;
    
    await nextTick();

    const elementToCapture = document.getElementById('trends-content-capture');
    
    if (elementToCapture) {

        try {

            // Esconde temporariamente o botão de exportar da imagem
            const btn = elementToCapture.querySelector('.btn-export-green');
            if(btn) btn.style.display = 'none';

            const canvas = await html2canvas(elementToCapture, { 
                backgroundColor: '#FFFCF9',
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
const closeModal = () => { 
  showModal.value = false; 
};

// Funções do Modal
// --- OPÇÕES DE EDIÇÃO ---
const toggleOptionsMenu = () => { showOptionsMenu.value = !showOptionsMenu.value; };
// Adicionar Anotação
const enableAnnotation = () => { showAnnotationInput.value = true; showOptionsMenu.value = false; };
// Rodar Imagem
const rotateImage = () => { rotationDegree.value += 90; showOptionsMenu.value = false; };

// Funções de Partilha

const shareTo = (platform) => {

  const text = `Relatório de Tendências Airbnb para ${cityData.value.cityName}`;
  const url = window.location.href;

  switch (platform) {

    case 'facebook':
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
      break;

    case 'email':
      window.location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent('Veja este relatório: ' + url)}`;
      break;
    case 'whatsapp':
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
      break;

    case 'mensagens':
      window.location.href = `sms:?body=${encodeURIComponent(text + ' ' + url)}`;
      break;
    case 'instagram':
        alert('O Instagram não permite partilha direta de links. Por favor copie a imagem e publique manualmente.');
        break;
  }
};

// Copiar Imagem para a Área de Transferência
const copyImageToClipboard = async () => { 
  if (!capturedImage.value) return; 
  try { const res = await fetch(capturedImage.value); 
    const blob = await res.blob(); 
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); 
    copySuccess.value = true; 
    setTimeout(() => { copySuccess.value = false; }, 3000); 
  } catch(e) { 
    alert("Erro ao copiar. O seu browser pode não suportar esta função."); 
  } 
};
// Imprimir Gráfico
const printChart = () => { window.print(); };


</script>


<style scoped>
  
/* Layout Geral (Sem Sidebar) */
.tendencias-page { padding: 40px; background-color: #FAFAFA; min-height: 100vh; text-align: center; }

/* Header */
.header-section { margin-bottom: 50px; position: relative; max-width: 900px; margin: 0 auto 50px; }
.btn-back { position: absolute; left: -100px; top: 0; background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; }
.header-text h1 { font-size: 2rem; color: #333; margin-bottom: 20px; font-weight: 500; }
.header-text p { color: #555; max-width: 700px; margin: 0 auto; line-height: 1.5; }

.content-container { display: flex; justify-content: center; }

/* Cartão das Tendências */
.trend-card { background: #FFFCF9; width: 100%; max-width: 800px; border-radius: 8px; padding: 40px; text-align: left; border: 1px solid #eee; box-shadow: 0 4px 15px rgba(0,0,0,0.05); position: relative; }

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px;}
.trends-title-box { font-size: 1.8rem; margin: 0; color: #333; font-weight: 700; }
.btn-export-green { background-color: #61a06e; color: white; border: none; padding: 8px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; }

.trends-columns { display: flex; gap: 50px; }
.trend-col { flex: 1; }

.col-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
.col-header h3 { margin: 0; font-size: 1.2rem; font-weight: 700; color: #333; }

.arrow-icon { font-size: 1.5rem; font-weight: bold; }
.arrow-icon.up { color: #61a06e; }
.arrow-icon.down { color: #D32F2F; }

.trend-col ul { list-style: none; padding: 0; margin: 0; }
.trend-col li { font-size: 1rem; color: #444; margin-bottom: 15px; display: flex; align-items: center; gap: 10px; }

.list-arrow { font-weight: bold; font-size: 1.2rem; }
.list-arrow.up { color: #61a06e; }
.list-arrow.down { color: #D32F2F; }
.chart-footer-mark { margin-top: 30px; font-size: 0.8rem; color: #ccc; text-align: center; }

.loading, .no-data { padding: 3rem; font-size: 1.2rem; color: #666; text-align: center;}

/* ESTILOS DO MODAL (Reutilizados) */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-container.share-mode { width: 900px; max-width: 95%; background-color: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
.share-layout { padding: 40px; text-align: left; }
.share-header-actions { padding: 20px; border-bottom: 1px solid #eee; }
.btn-back-modal { background: #666; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; }
.share-body { display: flex; flex-direction: column; align-items: center; gap: 30px; padding: 30px; }
.share-preview-section { display: flex; width: 100%; justify-content: space-between; align-items: flex-start; }
.preview-controls { display: flex; flex-direction: column; gap: 10px; position: relative; } 
.selected-badge { background: #DDD; padding: 10px 20px; border-radius: 5px; font-weight: bold; color: #333; }
.options-wrapper { position: relative; }
.btn-options-black { background: black; color: white; border: none; padding: 10px 20px; border-radius: 20px; font-weight: bold; cursor: pointer; }
.options-dropdown { position: absolute; top: 100%; left: 0; margin-top: 5px; background: white; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); width: 180px; display: flex; flex-direction: column; z-index: 10; }
.options-dropdown button { background: white; border: none; padding: 10px 15px; text-align: left; cursor: pointer; border-bottom: 1px solid #eee; transition: background 0.2s; }
.options-dropdown button:hover { background: #f0f0f0; }
.image-wrapper { width: 500px; height: 300px; border: 1px solid #EEE; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; overflow: hidden; background: #f9f9f9;}
.captured-chart { max-width: 95%; max-height: 95%; object-fit: contain; transition: transform 0.3s; box-shadow: 0 2px 10px rgba(0,0,0,0.05);}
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

/* Esconder na impressão */
@media print {
  .sidebar, .trends-header-actions, .share-actions-section { display: none !important; }
  .dashboard-layout, .main-content { display: block !important; padding: 0 !important; margin: 0 !important; }
  .trends-container { box-shadow: none; border: 1px solid #eee; }
  body { background: white; }
}
</style>