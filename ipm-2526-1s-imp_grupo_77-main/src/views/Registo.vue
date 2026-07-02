<template>
  <div class="auth-container">
    <div class="auth-box">
      <h2>Registo</h2>
      <form @submit.prevent="handleRegister">

        <div class="input-group">
          <input type="text" v-model="name" placeholder="Nome" required />
        </div>

        <div class="input-group">

          <input type="email" v-model="email" placeholder="Email" required />
        </div>
        <div class="input-group">
          <input type="password" v-model="password" placeholder="Password" required />

        </div>

        <button type="submit" class="btn-primary">Registar-se</button>

      </form>

      <div class="footer-link">
        Já tem conta? <router-link to="/login">Iniciar sessão</router-link>
      </div>

    </div>
  </div>

</template>

<script setup>

import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');

// Função para lidar com o registo
const handleRegister = () => {

  // Lógica de registo...
  console.log('Register attempt:', name.value, email.value);
  
  // Se for sucesso, redireciona para login
  router.push('/login');
};

</script>

<style scoped>

/* Estilos partilhados para Login e Registo */
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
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

h2 { margin-top: 0; margin-bottom: 1.5rem; }

.input-group { margin-bottom: 1rem; }
input[type="email"],
input[type="password"],
input[type="text"] {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #CCC;
  border-radius: 4px;
  box-sizing: border-box;
}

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
  margin-top: 1rem; /* Espaço extra */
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