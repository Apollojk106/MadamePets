// Login TOTP - Template Site
(() => {
  const form = document.getElementById('login-form');
  const totpInput = document.getElementById('totp');
  const passwordGroup = document.getElementById('password-group');
  const passwordInput = document.getElementById('password');
  const btnLogin = document.getElementById('btn-login');
  const msgEl = document.getElementById('login-msg');
  const ADMIN_LOGIN_URL = '/jk/login';

  // Auto-format TOTP input (apenas números)
  totpInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
  });

  // Enter submite
  totpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') form.dispatchEvent(new Event('submit'));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnLogin.disabled = true;
    btnLogin.textContent = 'Verificando...';
    msgEl.textContent = '';
    msgEl.className = 'form-msg';

    const totp = totpInput.value.trim();
    const password = passwordInput.value;

    if (!totp && !password) {
      showMsg('Digite o código ou senha', 'error');
      btnLogin.disabled = false;
      btnLogin.textContent = 'Entrar';
      return;
    }

    const body = {};
    if (totp) body.totp = totp;
    if (password) body.password = password;

    try {
      const res = await fetch(ADMIN_LOGIN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok && data.ok) {
        showMsg('Login bem-sucedido! Redirecionando...', 'success');
        setTimeout(() => window.location.href = data.redirect || '/jk/admin', 500);
      } else {
        showMsg(data.error || 'Credenciais inválidas', 'error');
        totpInput.value = '';
        passwordInput.value = '';
        totpInput.focus();
      }
    } catch (err) {
      showMsg('Erro de conexão. Tente novamente.', 'error');
    } finally {
      btnLogin.disabled = false;
      btnLogin.textContent = 'Entrar';
    }
  });

  function showMsg(text, type) {
    msgEl.textContent = text;
    msgEl.className = `form-msg ${type}`;
  }

  // Verifica se TOTP está configurado (para mostrar/esconder senha)
  // Se TOTP estiver ativo no servidor, a rota de login retornará 400 para senha
  // Apenas tentamos login com senha se TOTP falhar
})();
