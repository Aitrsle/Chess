const $ = (selector) => document.querySelector(selector);

let client = null;
let registering = false;

function showMessage(message, error = false) {
  const node = $('#authMessage');
  node.textContent = message;
  node.classList.toggle('is-error', error);
}

function revealApp(user = null) {
  $('#authScreen').classList.add('is-hidden');
  document.body.classList.add('nova-authenticated');
  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Invitado';
  localStorage.setItem('novachess_name', displayName);
  const nameNode = $('#playerName');
  if (nameNode) nameNode.textContent = displayName;
  const avatar = document.querySelector('.avatar-self');
  if (avatar) avatar.firstChild.textContent = displayName.slice(0, 1).toUpperCase();
  const heading = document.querySelector('.welcome-bar h1');
  if (heading) {
    heading.replaceChildren(document.createTextNode('Buenas jugadas, '));
    const emphasis = document.createElement('em');
    emphasis.textContent = displayName + '.';
    heading.append(emphasis);
  }
  const profile = $('.profile');
  if (profile) {
    profile.textContent = displayName.slice(0, 2).toUpperCase();
    profile.title = client ? `Sesión: ${displayName} · Cerrar sesión` : 'Sesión de invitado';
  }
  sessionStorage.setItem('novachess_guest', client ? 'false' : 'true');
}

function setMode(register) {
  registering = register;
  $('#authHeading').textContent = register ? 'Empieza tu historia.' : 'Vuelve al tablero.';
  $('#authDescription').textContent = register
    ? 'Crea tu cuenta y guarda tu progreso.'
    : 'Inicia sesión para continuar tu progreso.';
  $('#authName').hidden = !register;
  $('#authNameLabel').hidden = !register;
  $('#authName').required = register;
  $('#authPassword').autocomplete = register ? 'new-password' : 'current-password';
  $('#authForgot').hidden = register;
  $('#authSubmit').innerHTML = register ? 'Crear cuenta <span>→</span>' : 'Iniciar sesión <span>→</span>';
  $('#authSwitchLabel').textContent = register ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?';
  $('#authSwitch').textContent = register ? 'Iniciar sesión' : 'Crear cuenta';
  showMessage('');
}

async function init() {
  const form = $('#authForm');
  if (!form) return;
  $('#authSwitch').addEventListener('click', () => setMode(!registering));
  $('#authGuest').addEventListener('click', () => revealApp());

  // La experiencia de invitado funciona incluso sin configurar Supabase.
  try {
    const response = await fetch('/api/config', { cache: 'no-store' });
    const config = response.ok ? await response.json() : {};
    if (config.supabaseUrl && config.supabaseAnonKey && window.supabase?.createClient) {
      client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (data.session) revealApp(data.session.user);
      client.auth.onAuthStateChange((_event, session) => {
        if (session) revealApp(session.user);
        else {
          $('#authScreen').classList.remove('is-hidden');
          document.body.classList.remove('nova-authenticated');
        }
      });
    } else {
      showMessage('Puedes jugar como invitado. Configura Supabase para activar las cuentas.', false);
    }
  } catch (error) {
    console.error('NovaChess Auth:', error);
    showMessage('No se pudo conectar con la autenticación. Puedes continuar como invitado.', true);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!client) {
      showMessage('Configura SUPABASE_URL y SUPABASE_ANON_KEY en .env para activar el acceso.', true);
      return;
    }
    const button = $('#authSubmit');
    button.disabled = true;
    showMessage(registering ? 'Creando tu cuenta…' : 'Comprobando tus datos…');
    const email = $('#authEmail').value.trim();
    const password = $('#authPassword').value;
    try {
      if (registering) {
        const display_name = $('#authName').value.trim();
        if (!display_name) throw new Error('Introduce un nombre de jugador.');
        const { data, error } = await client.auth.signUp({
          email, password, options: { data: { display_name } }
        });
        if (error) throw error;
        if (data.session) revealApp(data.user);
        else showMessage('Cuenta creada. Revisa tu correo para confirmar el registro.');
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        revealApp(data.user);
      }
    } catch (error) {
      showMessage(error.message || 'No se pudo completar el acceso.', true);
    } finally {
      button.disabled = false;
    }
  });

  $('#authForgot').addEventListener('click', async () => {
    if (!client) return showMessage('Configura Supabase para recuperar contraseñas.', true);
    const email = $('#authEmail').value.trim();
    if (!email) return showMessage('Escribe primero tu correo electrónico.', true);
    try {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${location.origin}/`
      });
      if (error) throw error;
      showMessage('Te hemos enviado un enlace de recuperación.');
    } catch (error) { showMessage(error.message, true); }
  });

  $('.profile')?.addEventListener('click', async () => {
    if (!client) {
      showMessage('Estás jugando como invitado. Configura Supabase para usar una cuenta.', false);
      $('#authScreen').classList.remove('is-hidden');
      return;
    }
    if (confirm('¿Quieres cerrar tu sesión de NovaChess?')) {
      await client.auth.signOut();
    }
  });
  setMode(false);
}

init();
