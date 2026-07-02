<template>
  <div class="auth-container">
    <div class="auth-box">

      <h2>Iniciar Sessão</h2>

      <form @submit.prevent="handleLogin">
        <div class="input-group">
          <input type="email" v-model="email" placeholder="Email" required />
        </div>
        <div class="input-group">

          <input type="password" v-model="password" placeholder="Password" required />
        </div>
        <div class="options">
          <label>
            <input type="checkbox" v-model="rememberMe" />
            Lembrar-se de mim

          </label>
        </div>

        <button type="submit" class="btn-primary">Iniciar Sessão</button>

      </form>
      <div class="footer-link">

        Não tem conta? <router-link to="/registo">Registe-se aqui</router-link>
      </div>
    </div>

  </div>

</template>


<script setup>

import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const email = ref('');
const password = ref('');
const rememberMe = ref(false);

// Função para lidar com o login
const handleLogin = () => {

  // Lógica de login...
  console.log('Login attempt:', email.value, password.value);
  
  // Se for sucesso, redireciona:
  router.push('/explore'); // Vai para o ecrã de 'Explore'
};

</script>

<style scoped>
  
/* Estilos partilhados para Login e Registo */
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh; /* Para dar espaço */
  padding-top: 5rem;
}

.auth-box {
  background: #FFFFFF;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  text-align: center;
  width: 100%;
  max-width: 400px;
}

h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
}

.input-group {
  margin-bottom: 1rem;
}

input[type="email"],
input[type="password"],
input[type="text"] {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #CCC;
  border-radius: 4px;
  box-sizing: border-box;
}

.options {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}
.options input { margin-right: 0.5rem; }

.btn-primary {
  width: 100%;
  padding: 0.75rem;
  border: none;
  border-radius: 4px;
  background-color: #7DA476;
  color: white;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}
.btn-primary:hover { background-color: #6B8E65; }

.footer-link {
  margin-top: 1.5rem;
  font-size: 0.9rem;
}
.footer-link a {
  color: #7DA476;
  text-decoration: none;
  font-weight: bold;
}
</style>