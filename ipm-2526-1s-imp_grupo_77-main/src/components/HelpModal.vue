<template>
  <div class="help-overlay">

    <div class="help-container">
      <div class="help-header">

        <h1>Ajuda e Suporte</h1>
        <p>Encontra respostas rápidas ou fala connosco</p>
        <button class="btn-close-help" @click="$emit('close')">✕</button>

      </div>


      <div class="help-search-wrapper">
        <input type="text" v-model="helpSearch" placeholder="Procurar na ajuda..." />
        <button class="btn-search-help">Pesquisar</button>

      </div>

      <h2>Tópicos frequentes</h2>

      <div class="help-grid">
        <div class="help-card" v-show="matchesSearch('filtros')">

          <div class="help-icon">⚙️</div>
          <h3>Filtros Laterais</h3>
          <p>Usa o painel à esquerda para filtrar os dados por tipo de alojamento, zona e preço máximo</p>

        </div>

        <div class="help-card" v-show="matchesSearch('mapa')">

          <div class="help-icon">📍</div>

          <h3>Mapa de Alojamentos</h3>
          <p>O mapa mostra a distribuição geográfica dos alojamentos na cidade selecionada</p>
        </div>

        <div class="help-card" v-show="matchesSearch('cidades')">
          <div class="help-icon">🏙️</div>

          <h3>Página das Cidades</h3>
          <p>Mostra todas as cidades disponíveis para a visualização dos dados</p>

        </div>


        <div class="help-card" v-show="matchesSearch('graficos')">

          <div class="help-icon">📊</div>
          <h3>Gráficos de Ocupação</h3>

          <p>Os gráficos mostram a evolução da ocupação, número de noites por reserva e relação preço/ocupação</p>
        </div>

        <div class="help-card center-logo">
           <div class="logo-placeholder">InsideAirbnb</div>
        </div>

        <div class="help-card" v-show="matchesSearch('exportar')">

          <div class="help-icon">📥</div>
          <h3>Botão "Exportar"</h3>
          <p>Clica em "Exportar" em qualquer gráfico ou mapa para guardares os dados em CSV ou imagem</p>

        </div>

        <div class="help-card" v-show="matchesSearch('sair')">

          <div class="help-icon">🚪</div>
          <h3>Botão "Sair"</h3>
          <p>Fecha a sessão atual do utilizador e volta à página de início de sessão</p>

        </div>

        <div class="help-card contact-card">

          <div class="help-icon">💬</div>
          <h3>Ainda com dúvidas</h3>
          <p>Se não encontraste o que procuras, fala connosco:</p>

          <div class="contact-form">
            <textarea v-model="contactMessage" placeholder="Ex: Como exporto um gráfico específico?"></textarea>
            <button class="btn-send-contact" @click="sendContact">Enviar</button>

          </div>

        </div>

        <div class="help-card" v-show="matchesSearch('voltar')">

          <div class="help-icon">⬅️</div>

          <h3>Botão "Voltar"</h3>
          <p>Permite regressar à página anterior ou ao ecrã inicial do dashboard</p>
        </div>

      </div>
    </div>
  </div>

</template>

<script setup>
import { ref } from 'vue';

const emit = defineEmits(['close']); // Define que este componente emite 'close'

const helpSearch = ref('');
const contactMessage = ref('');

// Filtra os cartões com base na pesquisa
const matchesSearch = (text) => {
  if (!helpSearch.value) return true;
  return text.toLowerCase().includes(helpSearch.value.toLowerCase());
};

// Simula o envio da mensagem de contacto
const sendContact = () => {

  if (!contactMessage.value) {
    alert("Por favor escreva uma mensagem.");
    return;
  }

  alert("Mensagem enviada com sucesso! Entraremos em contacto brevemente.");
  contactMessage.value = '';
};

</script>

<style scoped>
/* Overlay que cobre o ecrã todo */
.help-overlay { 
  position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
  background-color: white; z-index: 2000; padding: 40px; overflow-y: auto; 
}

.help-container { max-width: 1200px; margin: 0 auto; text-align: center; }

.help-header { margin-bottom: 30px; position: relative; }

.help-header h1 { font-size: 2rem; margin-bottom: 10px; color: #333; }

.help-header p { color: #666; font-size: 1.1rem; }

.btn-close-help { 
  position: absolute; top: 0; right: 0; 
  font-size: 2rem; background: none; border: none; cursor: pointer; color: #333; 
}

/* Barra de Pesquisa */
.help-search-wrapper { 
  display: flex; max-width: 600px; margin: 0 auto 50px auto; 
  border: 1px solid #ccc; border-radius: 50px; overflow: hidden; 
}

.help-search-wrapper input { 
  flex-grow: 1; padding: 15px 20px; border: none; outline: none; font-size: 1rem; 
}

.btn-search-help { 
  background-color: #e0e0e0; border: none; padding: 0 30px; font-weight: bold; cursor: pointer; color: #333;
}

/* Grelha */
.help-grid { 
  display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
  gap: 20px; margin-top: 30px; 
}

.help-card { 
  border: 1px solid #eee; border-radius: 12px; padding: 25px; 
  text-align: left; transition: box-shadow 0.3s; background: white;
}
.help-card:hover { box-shadow: 0 5px 15px rgba(0,0,0,0.05); }

.help-icon { font-size: 2rem; margin-bottom: 15px; } 

.help-card h3 { margin-top: 0; margin-bottom: 10px; font-size: 1.2rem; color: #333; }

.help-card p { color: #666; font-size: 0.95rem; line-height: 1.5; }

/* Cartão Central (Logo) */
.center-logo { 
  display: flex; align-items: center; justify-content: center; 
  background: #f0f2f0; border: none; 
}

.logo-placeholder { font-weight: bold; font-size: 1.5rem; color: #61a06e; }

/* Cartão de Contacto */
.contact-card { background-color: #fafafa; }

.contact-form { margin-top: 15px; display: flex; flex-direction: column; gap: 10px; }

.contact-form textarea { 
  width: 100%; height: 80px; padding: 10px; 
  border: 1px solid #ccc; border-radius: 8px; resize: none; 
}

.btn-send-contact { 
  background-color: #61a06e; color: white; border: none; 
  padding: 10px; border-radius: 20px; cursor: pointer; font-weight: bold; width: 100%; 
}

.btn-send-contact:hover { background-color: #4e8559; }
</style>