function getNextUrl() {
  const params = new URLSearchParams(location.search);
  return params.get('next') || '/index.html';
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById('form-error');
    const submitBtn = document.getElementById('submit-btn');
    errorBox.style.display = 'none';

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account...';

    try {
      const { token, user } = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, password },
      });
      setSession(token, user);
      showToast(`Welcome, ${user.name.split(' ')[0]}!`);
      setTimeout(() => (window.location.href = getNextUrl()), 400);
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  });
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById('form-error');
    const submitBtn = document.getElementById('submit-btn');
    errorBox.style.display = 'none';

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
      const { token, user } = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setSession(token, user);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      setTimeout(() => (window.location.href = getNextUrl()), 400);
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Log In';
    }
  });
}
