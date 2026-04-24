// ============================================
//  KINTSU ADMIN — Lógica JavaScript (refactorizado)
//  Fase 0: Sin inline styles, event delegation,
//  datos centralizados, listeners unificados.
// ============================================

// ============================================
//  ⚠️  AUTH — SOLO PARA USO LOCAL / DEMO
//  Este sistema de contraseña en el cliente es
//  un mockup. Para producción, usar Supabase Auth.
//  Ver: kintsu_architecture_report.md → Fase 1
// ============================================
const ADMIN_PASSWORD = 'kintsu2026';
const SESSION_KEY    = 'kintsu_auth';

// ============================================
//  DATOS MOCK — Pacientes (centralizado)
//  En producción: fetch('/api/patients')
// ============================================
const MOCK_PATIENTS = [
    {
        id: 'p001',
        nombre: 'Valentina',
        edad: 5,
        terapia: 'Terapia de Juego',
        avatarColor: '#4ECDC4',
        inicial: 'V',
        avatarTextColor: '#2D3436',
    },
    {
        id: 'p002',
        nombre: 'Calesi',
        edad: 7,
        terapia: 'Evaluación',
        avatarColor: '#FF6B6B',
        inicial: 'C',
        avatarTextColor: 'white',
    },
];

// ============================================
//  RENDER DE PACIENTES
// ============================================
function renderPatients(patients) {
    const container = document.getElementById('patientList');
    if (!container) return;

    const cards = patients.map(p => `
        <div class="patient-card"
             data-patient-id="${p.id}"
             data-nombre="${p.nombre}"
             data-edad="${p.edad}"
             role="button"
             tabindex="0"
             aria-label="Ver expediente de ${p.nombre}">
            <div class="avatar"
                 style="background:${p.avatarColor};color:${p.avatarTextColor};"
                 aria-hidden="true">${p.inicial}</div>
            <h3>${p.nombre}</h3>
            <p style="color:var(--text-muted);">${p.edad} años</p>
            <small style="color:var(--primary);font-weight:bold;">${p.terapia}</small>
        </div>
    `).join('');

    const addCard = `
        <div class="patient-card patient-card--add"
             id="btnNewPatient"
             role="button"
             tabindex="0"
             aria-label="Registrar nuevo paciente">
            <div class="avatar" style="background:#f0f0f0;color:#ccc;" aria-hidden="true">+</div>
            <h3>Nuevo</h3>
            <p>Registrar paciente</p>
        </div>
    `;

    container.innerHTML = cards + addCard;
}

// ============================================
//  BÚSQUEDA DE PACIENTES EN TIEMPO REAL
// ============================================
function initPatientSearch() {
    const searchInput = document.getElementById('searchPatients');
    if (!searchInput) return;

    searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        const filtered = MOCK_PATIENTS.filter(p =>
            p.nombre.toLowerCase().includes(q)
        );
        renderPatients(filtered);
    });
}

// ============================================
//  AUTH — Login / Logout
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Verificar sesión activa
    if (sessionStorage.getItem(SESSION_KEY) === 'true') {
        document.getElementById('loginScreen').classList.add('hidden');
    } else {
        setTimeout(() => document.getElementById('passwordInput')?.focus(), 100);
    }

    // Renderizar pacientes desde datos centralizados
    renderPatients(MOCK_PATIENTS);
    initPatientSearch();

    // Poner fecha de hoy por defecto
    const inputFecha = document.getElementById('notaFecha');
    if (inputFecha) inputFecha.valueAsDate = new Date();

    // ── Event delegation: Sidebar ──────────────────
    document.querySelector('.sidebar')?.addEventListener('click', e => {
        const item = e.target.closest('[data-section]');
        if (item) showSection(item.dataset.section, item);
    });

    // ── Acceso rápido: "Nuevo Informe" del dashboard ─
    document.getElementById('btnQuickInforme')?.addEventListener('click', () => {
        const target = document.querySelector('[data-section="informes"]');
        if (target) showSection('informes', target);
    });

    // ── Logout ─────────────────────────────────────
    document.getElementById('btnLogout')?.addEventListener('click', handleLogout);

    // ── Panel de paciente: cerrar ──────────────────
    document.getElementById('btnClosePanel')?.addEventListener('click', closePatient);

    // ── Panel de paciente: agregar informe ────────
    document.getElementById('btnPanelNewReport')?.addEventListener('click', () => {
        const target = document.querySelector('[data-section="informes"]');
        if (target) showSection('informes', target);
        closePatient();
    });

    // ── Event delegation: Lista de pacientes ──────
    document.getElementById('patientList')?.addEventListener('click', e => {
        const card = e.target.closest('[data-patient-id]');
        if (card) {
            openPatient(card.dataset.nombre, Number(card.dataset.edad));
        }
    });

    document.getElementById('patientList')?.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            const card = e.target.closest('[data-patient-id]');
            if (card) openPatient(card.dataset.nombre, Number(card.dataset.edad));
        }
    });

    // ── Copyright dinámico ─────────────────────────
    const yearEl = document.getElementById('copyrightYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ── Login handlers ────────────────────────────
    document.getElementById('passwordInput')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleLogin();
    });
    document.querySelector('.btn-login')?.addEventListener('click', handleLogin);
    document.querySelector('.toggle-pass')?.addEventListener('click', togglePasswordVisibility);

    // ── Agenda externa ────────────────────────────
    document.getElementById('btnVerAgenda')?.addEventListener('click', () => {
        window.open('https://calendly.com', '_blank');
    });

    // ── Selector de tipo de documento (delegation) ─
    document.querySelector('.doc-type-selector')?.addEventListener('click', e => {
        const btn = e.target.closest('.doc-type-btn');
        if (!btn) return;
        const tipo = btn.id.replace('btn-tipo-', '');
        seleccionarTipo(tipo, btn);
    });

    // ── Acciones del informe generado ─────────────
    document.getElementById('btnGenerar')?.addEventListener('click', generarDocumento);
    document.getElementById('btnEditar')?.addEventListener('click', toggleEditarInforme);
    document.querySelector('.btn-pdf')?.addEventListener('click', descargarPDF);
    document.querySelector('.btn-copy')?.addEventListener('click', copiarInforme);
});

function handleLogin() {
    const input    = document.getElementById('passwordInput');
    const errorDiv = document.getElementById('loginError');
    const password = input.value;

    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem(SESSION_KEY, 'true');
        errorDiv.textContent = '';
        document.getElementById('loginScreen').classList.add('hidden');
        input.value = '';
    } else {
        errorDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Contraseña incorrecta. Inténtalo de nuevo.';
        input.value = '';
        input.focus();
        const card = document.querySelector('.login-card');
        card.style.animation = 'none';
        card.offsetHeight; // reflow
        card.style.animation = 'shake 0.35s ease';
        setTimeout(() => card.style.animation = 'slideUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)', 400);
    }
}

function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    // Limpiar todos los campos por privacidad
    const allFields = [
        'iaNombre','iaEdad','iaMotivo','iaObservacion','iaInstrumentos','iaConclusiones','iaRecomendaciones',
        'notaNombre','notaEdad','notaFecha','notaNumero','notaObjetivos','notaObservaciones','notaTareas','notaProxima',
        'consNombre','consEdad','consTipo','consNumSesiones','consPeriodo','consMotivoCert',
    ];
    allFields.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    const result = document.getElementById('resultadoInforme');
    result.style.display = 'none';
    result.removeAttribute('contenteditable');
    document.getElementById('pdfActions').classList.remove('visible');
    resetBtnEditar();
    document.getElementById('loginScreen').classList.remove('hidden');
    setTimeout(() => document.getElementById('passwordInput')?.focus(), 300);
}

function togglePasswordVisibility() {
    const input   = document.getElementById('passwordInput');
    const icon    = document.getElementById('eyeIcon');
    const showing = input.type === 'text';
    input.type     = showing ? 'password' : 'text';
    icon.className = showing ? 'fas fa-eye' : 'fas fa-eye-slash';
}

// ============================================
//  NAVEGACIÓN ENTRE SECCIONES
// ============================================
function showSection(id, element) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id)?.classList.add('active');

    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    // El elemento puede ser el ítem del sidebar o un botón de acceso rápido
    const sidebarItem = document.querySelector(`.menu-item[data-section="${id}"]`);
    if (sidebarItem) sidebarItem.classList.add('active');
}

// ============================================
//  PANEL DE PACIENTE (slide lateral)
// ============================================
function openPatient(nombre, edad) {
    const panel = document.getElementById('patientPanel');
    document.getElementById('panelName').textContent = nombre;
    document.getElementById('panelAge').textContent  = `${edad} años`;

    // Pre-rellenar TODOS los formularios para ahorrar tiempo
    ['iaNombre', 'notaNombre', 'consNombre'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = nombre;
    });
    ['iaEdad', 'notaEdad', 'consEdad'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = `${edad} años`;
    });

    panel.classList.add('open');

    // Backdrop
    let backdrop = document.getElementById('patientBackdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.id = 'patientBackdrop';
        backdrop.className = 'patient-overlay-backdrop';
        backdrop.addEventListener('click', closePatient);
        document.body.appendChild(backdrop);
    }
    backdrop.offsetHeight; // fuerza reflow para la transición
    backdrop.classList.add('open');

    // Foco accesible
    setTimeout(() => document.getElementById('btnClosePanel')?.focus(), 350);
}

function closePatient() {
    document.getElementById('patientPanel').classList.remove('open');
    document.getElementById('patientBackdrop')?.classList.remove('open');
}

// ============================================
//  SELECTOR DE TIPO DE DOCUMENTO
// ============================================
let tipoDocActivo = 'nota';

function seleccionarTipo(tipo, btnEl) {
    tipoDocActivo = tipo;
    document.querySelectorAll('.doc-type-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
    ['nota', 'informe', 'constancia'].forEach(t => {
        const f = document.getElementById(`form-${t}`);
        if (f) {
            if (t === tipo) f.classList.add('active');
            else f.classList.remove('active');
        }
    });
    const resultado = document.getElementById('resultadoInforme');
    resultado.style.display = 'none';
    resultado.removeAttribute('contenteditable');
    document.getElementById('pdfActions').classList.remove('visible');
    resetBtnEditar();
    limpiarErrores();
}

// ============================================
//  DISPATCHER — Genera según tipo activo
// ============================================
function generarDocumento() {
    if (tipoDocActivo === 'nota')       generarNota();
    else if (tipoDocActivo === 'informe')    generarInforme();
    else if (tipoDocActivo === 'constancia') generarConstancia();
}

// ── Helpers compartidos ──────────────────────
function limpiarErrores() {
    document.querySelectorAll('.field-error').forEach(el => {
        el.classList.remove('field-error');
        el.removeAttribute('aria-invalid');
    });
    document.querySelectorAll('.error-msg').forEach(el => el.remove());
}

function validarCampos(campos) {
    let primerError = null;
    campos.forEach(({ id, label }) => {
        const el = document.getElementById(id);
        if (!el || !el.value.trim()) {
            if (el) {
                el.classList.add('field-error');
                el.setAttribute('aria-invalid', 'true');
                const msg = document.createElement('span');
                msg.className = 'error-msg';
                msg.setAttribute('role', 'alert');
                msg.textContent = `⚠️ "${label}" es obligatorio.`;
                el.insertAdjacentElement('afterend', msg);
                if (!primerError) primerError = el;
            }
        }
    });
    return primerError;
}

function mostrarResultado(texto) {
    const resultado = document.getElementById('resultadoInforme');
    resultado.style.display = 'block';
    resultado.removeAttribute('contenteditable');
    resultado.innerText = texto;
    resultado.scrollIntoView({ behavior: 'smooth' });
    resetBtnEditar();
    document.getElementById('pdfActions').classList.add('visible');

    const btn = document.getElementById('btnGenerar');
    const orig = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> ¡Generado!';
    btn.style.background = '#2ecc71';
    btn.disabled = true;
    setTimeout(() => {
        btn.innerHTML = orig;
        btn.style.background = '';
        btn.disabled = false;
    }, 2500);
}

function fechaLarga(str) {
    if (!str) return '—';
    const [y, m, d] = str.split('-');
    return new Date(+y, +m - 1, +d).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ── Obtener nombre del paciente según tipo activo ──
function getNombrePaciente() {
    const fieldMap = { nota: 'notaNombre', informe: 'iaNombre', constancia: 'consNombre' };
    return document.getElementById(fieldMap[tipoDocActivo])?.value.trim() || 'paciente';
}

// ============================================
//  NOTA DE SESIÓN
// ============================================
function generarNota() {
    limpiarErrores();
    const err = validarCampos([
        { id: 'notaNombre',    label: 'Nombre del Paciente' },
        { id: 'notaFecha',     label: 'Fecha de Sesión' },
        { id: 'notaObjetivos', label: 'Objetivos trabajados' },
    ]);
    if (err) { err.focus(); return; }

    const nombre    = document.getElementById('notaNombre').value.trim();
    const edad      = document.getElementById('notaEdad').value.trim();
    const fecha     = fechaLarga(document.getElementById('notaFecha').value);
    const numSesion = document.getElementById('notaNumero').value.trim();
    const objetivos = document.getElementById('notaObjetivos').value.trim();
    const observ    = document.getElementById('notaObservaciones').value.trim() || '—';
    const tareas    = document.getElementById('notaTareas').value.trim()        || '—';
    const proxima   = document.getElementById('notaProxima').value.trim()        || '—';

    const sesionLabel = numSesion ? `N° ${numSesion}` : '—';
    const edadLabel   = edad ? ` (${edad})` : '';

    const texto = `NOTA DE SESIÓN
==================================================
Fecha:    ${fecha}
Sesión:   ${sesionLabel}
Paciente: ${nombre}${edadLabel}
Psicóloga: Psic. Yassuri Melgarejo Gan — C.Ps.P. 60458

──────────────────────────────────────────────────
OBJETIVOS TRABAJADOS
${objetivos}

OBSERVACIONES CONDUCTUALES
${observ}

TAREAS / ACTIVIDADES PARA CASA
${tareas}

PRÓXIMA SESIÓN / NOTAS
${proxima}
==================================================
Psic. Yassuri Melgarejo Gan
C.Ps.P. 60458 — Kintsu`;

    mostrarResultado(texto);
}

// ============================================
//  INFORME DE EVALUACIÓN
// ============================================
function generarInforme() {
    limpiarErrores();
    const err = validarCampos([
        { id: 'iaNombre', label: 'Nombre del Paciente' },
        { id: 'iaEdad',   label: 'Edad' },
        { id: 'iaMotivo', label: 'Motivo de Consulta' },
    ]);
    if (err) { err.focus(); return; }

    const nombre          = document.getElementById('iaNombre').value.trim();
    const edad            = document.getElementById('iaEdad').value.trim();
    const motivo          = document.getElementById('iaMotivo').value.trim();
    const instrumentos    = document.getElementById('iaInstrumentos').value.trim()    || '—';
    const observacion     = document.getElementById('iaObservacion').value.trim()     || '—';
    const conclusiones    = document.getElementById('iaConclusiones').value.trim()    || '—';
    const recomendaciones = document.getElementById('iaRecomendaciones').value.trim() || '—';

    const fecha = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });

    const texto = `INFORME PSICOLÓGICO
==================================================
Fecha de emisión: ${fecha}

I. DATOS DE FILIACIÓN
   Nombre:     ${nombre}
   Edad:       ${edad}
   Evaluadora: Psic. Yassuri Melgarejo Gan
   Código:     C.Ps.P. 60458

II. MOTIVO DE CONSULTA
${motivo}

III. TÉCNICAS E INSTRUMENTOS UTILIZADOS
${instrumentos}

IV. OBSERVACIÓN DE CONDUCTA
${observacion}

V. RESULTADOS Y CONCLUSIONES
${conclusiones}

VI. RECOMENDACIONES
${recomendaciones}

==================================================
Psic. Yassuri Melgarejo Gan
C.Ps.P. 60458
Kintsu — Psicología Infanto-Juvenil`;

    mostrarResultado(texto);
}

// ============================================
//  CONSTANCIA DE ATENCIÓN
// ============================================
function generarConstancia() {
    limpiarErrores();
    const err = validarCampos([
        { id: 'consNombre',  label: 'Nombre del Paciente' },
        { id: 'consTipo',    label: 'Tipo de Atención' },
        { id: 'consPeriodo', label: 'Período de Atención' },
    ]);
    if (err) { err.focus(); return; }

    const nombre     = document.getElementById('consNombre').value.trim();
    const edad       = document.getElementById('consEdad').value.trim();
    const tipo       = document.getElementById('consTipo').value.trim();
    const numSes     = document.getElementById('consNumSesiones').value.trim();
    const periodo    = document.getElementById('consPeriodo').value.trim();
    const motivoCert = document.getElementById('consMotivoCert').value.trim()
                       || 'para los fines que el interesado estime conveniente';

    const fecha = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    const edadLine = edad ? `\n   Edad:        ${edad}` : '';
    const sesLine  = numSes ? `\n   N° sesiones: ${numSes}` : '';

    const texto = `CONSTANCIA DE ATENCIÓN PSICOLÓGICA
==================================================

La suscrita, Psic. Yassuri Melgarejo Gan, identificada con C.Ps.P. 60458, hace constar mediante el presente documento que:

El/La menor ${nombre}${edadLine}

ha recibido atención de ${tipo} durante el período comprendido entre ${periodo}.${sesLine}

La presente constancia se expide ${motivoCert}.

Fecha de emisión: ${fecha}

==================================================

_______________________________
Psic. Yassuri Melgarejo Gan
C.Ps.P. 60458
Kintsu — Psicología Infanto-Juvenil
psic.yassurimelgarejo@gmail.com`;

    mostrarResultado(texto);
}

// ============================================
//  EDITAR — Alternar modo edición del informe
// ============================================
function toggleEditarInforme() {
    const resultado  = document.getElementById('resultadoInforme');
    const btn        = document.getElementById('btnEditar');
    const isEditing  = resultado.getAttribute('contenteditable') === 'true';

    if (isEditing) {
        resultado.removeAttribute('contenteditable');
        resultado.style.outline   = '';
        resultado.style.boxShadow = '';
        btn.innerHTML = '<i class="fas fa-pen"></i> Editar';
        btn.classList.remove('editing');
    } else {
        resultado.setAttribute('contenteditable', 'true');
        resultado.style.outline   = '2px solid var(--primary)';
        resultado.style.boxShadow = '0 0 0 4px rgba(78,205,196,0.15)';
        resultado.focus();
        btn.innerHTML = '<i class="fas fa-check"></i> Guardar';
        btn.classList.add('editing');
    }
}

function resetBtnEditar() {
    const btn = document.getElementById('btnEditar');
    if (btn) {
        btn.innerHTML = '<i class="fas fa-pen"></i> Editar';
        btn.classList.remove('editing');
    }
}

// ============================================
//  PDF — Descargar informe como PDF
// ============================================
function descargarPDF() {
    const texto  = document.getElementById('resultadoInforme').innerText;
    const nombre = getNombrePaciente(); // ← ahora usa el campo correcto según tipo
    const fecha  = new Date().toISOString().split('T')[0];

    const elemento = document.createElement('div');
    elemento.style.cssText = [
        'font-family: Georgia, serif',
        'font-size: 13px',
        'line-height: 1.8',
        'color: #1a1a1a',
        'padding: 30px',
        'white-space: pre-wrap',
        'max-width: 700px',
    ].join(';');
    elemento.textContent = texto;

    const opciones = {
        margin:      [15, 15, 15, 15],
        filename:    `Kintsu_${nombre}_${fecha}.pdf`,
        image:       { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    const btn = document.querySelector('.btn-pdf');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generando PDF...';
    btn.disabled  = true;

    html2pdf()
        .set(opciones)
        .from(elemento)
        .save()
        .then(() => {
            btn.innerHTML = '<i class="fas fa-check"></i> ¡Descargado!';
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.disabled  = false;
            }, 2500);
        })
        .catch(() => {
            btn.innerHTML = originalHTML;
            btn.disabled  = false;
        });
}

// ============================================
//  COPIAR — Copiar informe al portapapeles
// ============================================
async function copiarInforme() {
    const texto = document.getElementById('resultadoInforme').innerText;
    const btn   = document.querySelector('.btn-copy');

    try {
        await navigator.clipboard.writeText(texto);
        btn.innerHTML = '<i class="fas fa-check"></i> ¡Copiado!';
        btn.classList.add('copied');
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-copy"></i> Copiar Texto';
            btn.classList.remove('copied');
        }, 2500);
    } catch {
        // Fallback para navegadores sin permisos de clipboard
        const textarea = document.createElement('textarea');
        textarea.value = texto;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        btn.innerHTML = '<i class="fas fa-check"></i> ¡Copiado!';
        btn.classList.add('copied');
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-copy"></i> Copiar Texto';
            btn.classList.remove('copied');
        }, 2500);
    }
}
