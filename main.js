async function api(path, options = {}) {
  const token = localStorage.getItem('sms_token');
  const headers = options.headers || {};
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['X-Session-Token'] = token;
  }
  const resp = await fetch(path, {
    ...options,
    headers,
    body:
      options.body && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signup-form');
  const loginForm = document.getElementById('login-form');
  const forgotForm = document.getElementById('forgot-form');
  const profileForm = document.getElementById('profile-form');

  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = signupForm.name.value.trim();
      const email = signupForm.email.value.trim();
      const password = signupForm.password.value.trim();
      const msgEl = document.getElementById('signup-message');
      msgEl.textContent = '';
      try {
        await api('/api/auth/signup', { method: 'POST', body: { name, email, password } });
        msgEl.textContent = 'Account created. You can now login.';
      } catch (err) {
        msgEl.textContent = err.message;
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value.trim();
      const msgEl = document.getElementById('login-message');
      msgEl.textContent = '';
      try {
        const data = await api('/api/auth/login', {
          method: 'POST',
          body: { email, password }
        });
        localStorage.setItem('sms_token', data.token);
        window.location.href = 'dashboard.html';
      } catch (err) {
        msgEl.textContent = err.message;
      }
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = forgotForm.email.value.trim();
      const newPassword = forgotForm.newPassword.value.trim();
      const confirm = document.getElementById('fp-confirm').value.trim();
      const msgEl = document.getElementById('forgot-message');
      msgEl.textContent = '';
      if (newPassword !== confirm) {
        msgEl.textContent = 'Passwords do not match.';
        return;
      }
      try {
        await api('/api/auth/forgot', {
          method: 'POST',
          body: { email, newPassword }
        });
        window.location.href = 'forgot-success.html';
      } catch (err) {
        msgEl.textContent = err.message;
      }
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('sms_token');
      window.location.href = 'login.html';
    });
  }

  const profileBtn = document.getElementById('profile-btn');
  if (profileBtn) {
    profileBtn.addEventListener('click', () => {
      window.location.href = 'profile.html';
    });
  }

  if (profileForm) {
    (async () => {
      const msgEl = document.getElementById('profile-message');
      try {
        const profile = await api('/api/student/profile');
        const nameEl = document.getElementById('profile-name');
        const courseEl = document.getElementById('profile-course');
        const rollEl = document.getElementById('profile-roll');
        if (nameEl) nameEl.textContent = profile.name;
        if (courseEl) courseEl.textContent = profile.course;
        if (rollEl) rollEl.textContent = profile.roll_number;
      } catch (err) {
        if (msgEl) msgEl.textContent = 'Please login again.';
        return;
      }

      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = {
          name: profileForm.name.value.trim(),
          course: profileForm.course.value.trim(),
          semester: profileForm.semester.value.trim()
        };
        try {
          await api('/api/student/profile', {
            method: 'POST',
            body
          });
          window.location.href = 'profile-success.html';
        } catch (err) {
          if (msgEl) msgEl.textContent = err.message;
        }
      });
    })();
  }

  // Add brand logo click functionality for all pages
  const brandElements = document.querySelectorAll('.brand');
  brandElements.forEach(brand => {
    brand.addEventListener('click', () => {
      window.location.href = 'dashboard.html';
    });
    brand.style.cursor = 'pointer';
  });

  // Add profile button click functionality for all pages
  const profileButtons = document.querySelectorAll('.profile-btn, .top-bar > div[style*="display: flex"]');
  profileButtons.forEach(profileBtn => {
    profileBtn.addEventListener('click', () => {
      window.location.href = 'profile.html';
    });
    profileBtn.style.cursor = 'pointer';
  });

  // Also target profile elements with specific inline styles
  const profileElements = document.querySelectorAll('.top-bar > div');
  profileElements.forEach(elem => {
    if (elem.textContent.includes('Profile')) {
      elem.addEventListener('click', () => {
        window.location.href = 'profile.html';
      });
      elem.style.cursor = 'pointer';
    }
  });

  // Force click handlers for fees and feedback pages
  const feesBrand = document.querySelector('.fees-page .brand') || document.querySelector('#fees .brand');
  const feedbackBrand = document.querySelector('.feedback-page .brand') || document.querySelector('#feedback .brand');
  
  if (feesBrand) {
    feesBrand.addEventListener('click', () => window.location.href = 'dashboard.html');
    feesBrand.style.cursor = 'pointer';
  }
  
  if (feedbackBrand) {
    feedbackBrand.addEventListener('click', () => window.location.href = 'dashboard.html');
    feedbackBrand.style.cursor = 'pointer';
  }

  const subjectsTable = document.getElementById('subjects-table');
  const subjectsOnlyTable = document.getElementById('subjects-only-table');
  const timingTable = document.getElementById('timing-table');
  const creditsTable = document.getElementById('credits-table');

  if (subjectsTable || subjectsOnlyTable || timingTable || creditsTable) {
    (async () => {
      try {
        const subjects = await api('/api/subjects');
        if (subjectsTable) {
          const tbody = subjectsTable.querySelector('tbody');
          subjects.forEach((s) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${s.name}</td><td>${s.credits}</td><td>${s.timing}</td>`;
            tbody.appendChild(tr);
          });
        }
        if (subjectsOnlyTable) {
          const tbody = subjectsOnlyTable.querySelector('tbody');
          subjects.forEach((s) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${s.name}</td>`;
            tbody.appendChild(tr);
          });
        }
        if (timingTable) {
          const tbody = timingTable.querySelector('tbody');
          subjects.forEach((s) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${s.name}</td><td>${s.timing}</td>`;
            tbody.appendChild(tr);
          });
        }
        if (creditsTable) {
          const tbody = creditsTable.querySelector('tbody');
          subjects.forEach((s) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${s.name}</td><td>${s.credits}</td>`;
            tbody.appendChild(tr);
          });
        }
      } catch (err) {
        console.error(err);
      }
    })();
  }
});

