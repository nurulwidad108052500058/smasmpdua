/* =========================================================
   SMP & SMA Darul Ulum Agung Malang — Main Interactive Script
   Mengelola navigasi responsif, modal interaktif, filter berita,
   dan simulasi Portal PPDB & Portal Alumni berbasis localStorage.
   ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    students: 'dua_ppdb_students_v1',
    currentStudent: 'dua_current_student_v1',
    alumni: 'dua_alumni_list_v1',
    currentAlumni: 'dua_current_alumni_v1',
  };

  /* -------------------------------------------------------
     Data Awal Demo & Artikel Berita
     ------------------------------------------------------- */
  const SEED_STUDENTS = [
    {
      regNumber: 'PPDB-2026-0101',
      fullname: 'Muhammad Rizky Pratama',
      school: 'MTsN 1 Kota Malang',
      nisn: '0091234567',
      email: 'rizky.demo@student.sch.id',
      whatsapp: '081234567890',
      track: 'MIPA + Kepesantrenan (Boarding)',
      password: 'demo123',
      status: 'Menunggu Verifikasi Berkas',
      docsComplete: false,
    },
  ];

  const SEED_ALUMNI = [
    {
      name: 'Nadia Rahmawati, S.Kom.',
      year: '2020',
      contact: 'alumni@darululum.sch.id',
      status: 'Bekerja / Profesional',
      institution: 'Software Engineer — Malang Tech Hub',
    },
    {
      name: 'M. Ilham Maulana',
      year: '2023',
      contact: '085612345678',
      status: 'Kuliah (S1/D3/D4)',
      institution: 'Universitas Negeri Malang — Pendidikan Ekonomi',
    },
  ];

  const NEWS_ARTICLES = {
    'ppdb-2026': {
      badge: 'PPDB 2026/2027',
      date: '1 Desember 2026',
      title: 'Penerimaan Peserta Didik Baru (PPDB) Gelombang I Resmi Dibuka',
      paragraphs: [
        'SMP & SMA Darul Ulum Agung Malang resmi membuka pendaftaran calon peserta didik baru untuk Tahun Ajaran 2026/2027. Orang tua dan calon siswa dapat memilih jalur Reguler, Full Day School, maupun Boarding School (Pondok Pesantren).',
        'Gelombang I berlangsung mulai 1 Desember 2026 hingga 28 Februari 2027 dengan kemudahan pendaftaran daring melalui Portal PPDB di website ini. Setelah membuat akun dan memperoleh Nomor Registrasi, peserta dapat memantau jadwal seleksi serta status verifikasi berkas secara langsung.',
        'Untuk konsultasi program asrama atau kunjungan kampus, silakan menghubungi Sekretariat PPDB di Jl. Mayjen Sungkono No. 9, Kedungkandang, atau telepon (0341) 752866.',
      ],
    },
    'kunjungan-edukatif': {
      badge: 'Kegiatan Sekolah',
      date: '18 November 2026',
      title: 'Kunjungan Edukatif & Penguatan Literasi Siswa Kelas XI',
      paragraphs: [
        'Sebagai bagian dari implementasi Kurikulum Merdeka dan Projek Penguatan Profil Pelajar Pancasila (P5), siswa SMP & SMA Darul Ulum Agung Malang mengikuti program kunjungan edukatif di kawasan pendidikan Kota Malang.',
        'Kegiatan ini bertujuan memperluas wawasan siswa mengenai dunia perguruan tinggi, literasi sains, serta menumbuhkan kemandirian belajar sebelum memasuki kelas akhir.',
        'Para siswa juga menyusun laporan refleksi dan presentasi kelompok yang dipandu oleh wali kelas serta tim bimbingan konseling sekolah.',
      ],
    },
    'prestasi-ekskul': {
      badge: 'Prestasi Siswa',
      date: '5 November 2026',
      title: 'Tim Ekstrakurikuler Futsal & Seni Musik Raih Apresiasi Pelajar Malang',
      paragraphs: [
        'Pembinaan bakat dan minat siswa di SMP & SMA Darul Ulum Agung Malang kembali membuahkan hasil positif pada ajang kompetisi pelajar tingkat Kota Malang.',
        'Tim futsal sekolah menunjukkan permainan solid hingga babak semifinal, sementara grup seni musik Islami dan hadrah meraih juara kategori kekompakan vokal serta aransemen.',
        'Sekolah terus mendukung aktivitas ekstrakurikuler—mulai dari Pramuka, Paskibra, Tahfidz, Futsal, hingga Seni Musik—sebagai penyeimbang prestasi akademik dan karakter.',
      ],
    },
  };

  /* -------------------------------------------------------
     Helper DOM & Penyimpanan Lokal
     ------------------------------------------------------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Abaikan bila mode privat membatasi penyimpanan
    }
  }

  function seedInitialData() {
    if (!localStorage.getItem(STORAGE_KEYS.students)) {
      writeStorage(STORAGE_KEYS.students, SEED_STUDENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.alumni)) {
      writeStorage(STORAGE_KEYS.alumni, SEED_ALUMNI);
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = $('#app-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3400);
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) {
      input.classList.toggle('invalid', Boolean(message));
    }
    if (err) {
      err.textContent = message || '';
    }
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined) el.textContent = textContent;
    return el;
  }

  /* -------------------------------------------------------
     1. Navigasi Sticky & Drawer Mobile
     ------------------------------------------------------- */
  function initNavigation() {
    const header = $('#site-header');
    const toggle = $('#nav-toggle');
    const nav = $('#main-nav');
    const links = $$('.nav-link', nav);

    window.addEventListener('scroll', () => {
      if (header) {
        header.classList.toggle('scrolled', window.scrollY > 12);
      }
    });

    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    links.forEach((link) => {
      link.addEventListener('click', () => {
        links.forEach((item) => item.classList.remove('active'));
        link.classList.add('active');
        if (nav && nav.classList.contains('open')) {
          nav.classList.remove('open');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* -------------------------------------------------------
     2. Manajemen Tab Portal & Tombol Jump
     ------------------------------------------------------- */
  function activatePortalTab(tabName, options = { scroll: false }) {
    const tabs = $$('.portal-tab');
    const panels = $$('.portal-panel');

    const normalizedTab = tabName === 'alumni-register' ? 'alumni' : tabName;

    tabs.forEach((btn) => {
      const active = btn.dataset.tab === normalizedTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    panels.forEach((panel) => {
      const active = panel.id === `panel-${normalizedTab}`;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });

    if (tabName === 'alumni-register') {
      setAlumniMode('register');
    }

    if (options.scroll) {
      const portalEl = $('#portal');
      if (portalEl) {
        portalEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function initPortalTabs() {
    $$('.portal-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activatePortalTab(btn.dataset.tab, { scroll: false });
      });
    });

    $$('[data-portal-jump]').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        const targetTab = trigger.dataset.portalJump;
        if (!targetTab) return;
        event.preventDefault();
        activatePortalTab(targetTab, { scroll: true });
        const nav = $('#main-nav');
        const toggle = $('#nav-toggle');
        if (nav && nav.classList.contains('open')) {
          nav.classList.remove('open');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* -------------------------------------------------------
     3. Tab 1: Pendaftaran Calon Siswa Baru (PPDB)
     ------------------------------------------------------- */
  function initPpdbRegister() {
    const form = $('#ppdb-register-form');
    const resultBox = $('#ppdb-register-result');
    const regNumEl = $('#generated-reg-number');
    const summaryEl = $('#ppdb-register-summary');
    const copyBtn = $('#copy-reg-btn');
    const goLoginBtn = $('#go-to-student-login-btn');

    if (!form) return;

    let lastRegisteredNisn = '';

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const fullname = $('#reg-fullname').value.trim();
      const school = $('#reg-school').value.trim();
      const nisn = $('#reg-nisn').value.trim();
      const whatsapp = $('#reg-whatsapp').value.trim();
      const track = $('#reg-track').value;
      const password = $('#reg-password').value;

      let valid = true;

      if (fullname.length < 3) {
        setFieldError('reg-fullname', 'err-reg-fullname', 'Masukkan nama lengkap minimal 3 huruf.');
        valid = false;
      } else {
        setFieldError('reg-fullname', 'err-reg-fullname', '');
      }

      if (school.length < 3) {
        setFieldError('reg-school', 'err-reg-school', 'Masukkan nama SMP/MTs asal.');
        valid = false;
      } else {
        setFieldError('reg-school', 'err-reg-school', '');
      }

      if (!/^\d{10}$/.test(nisn)) {
        setFieldError('reg-nisn', 'err-reg-nisn', 'NISN harus terdiri dari tepat 10 digit angka.');
        valid = false;
      } else {
        setFieldError('reg-nisn', 'err-reg-nisn', '');
      }

      if (!/^(08|62)\d{8,12}$/.test(whatsapp.replace(/[\s-]/g, ''))) {
        setFieldError(
          'reg-whatsapp',
          'err-reg-whatsapp',
          'Masukkan nomor WhatsApp valid (contoh: 081234567890).'
        );
        valid = false;
      } else {
        setFieldError('reg-whatsapp', 'err-reg-whatsapp', '');
      }

      if (!track) {
        setFieldError('reg-track', 'err-reg-track', 'Pilih program peminatan terlebih dahulu.');
        valid = false;
      } else {
        setFieldError('reg-track', 'err-reg-track', '');
      }

      if (password.length < 6) {
        setFieldError('reg-password', 'err-reg-password', 'Password minimal 6 karakter.');
        valid = false;
      } else {
        setFieldError('reg-password', 'err-reg-password', '');
      }

      if (!valid) {
        showToast('Periksa kembali isian formulir yang bertanda merah.');
        return;
      }

      const students = readStorage(STORAGE_KEYS.students, []);
      if (students.some((s) => s.nisn === nisn)) {
        setFieldError(
          'reg-nisn',
          'err-reg-nisn',
          'NISN ini sudah terdaftar. Silakan login pada tab Login Calon Siswa.'
        );
        showToast('NISN sudah terdaftar di sistem.');
        return;
      }

      const sequence = String(students.length + 101).padStart(4, '0');
      const regNumber = `PPDB-2026-${sequence}`;

      const newStudent = {
        regNumber,
        fullname,
        school,
        nisn,
        email: '',
        whatsapp,
        track,
        password,
        status: 'Terdaftar • Menunggu Verifikasi Berkas',
        docsComplete: false,
      };

      students.push(newStudent);
      writeStorage(STORAGE_KEYS.students, students);
      lastRegisteredNisn = nisn;

      regNumEl.textContent = regNumber;
      summaryEl.textContent = `Atas nama ${fullname} (${school}) • Peminatan: ${track}.`;
      resultBox.classList.remove('hidden');
      form.reset();
      showToast(`Pendaftaran berhasil! Nomor registrasi Anda: ${regNumber}`);
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const code = regNumEl.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(() => {
            showToast(`Nomor ${code} disalin ke clipboard.`);
          });
        } else {
          showToast(`Nomor registrasi Anda: ${code}`);
        }
      });
    }

    if (goLoginBtn) {
      goLoginBtn.addEventListener('click', () => {
        activatePortalTab('login-student', { scroll: false });
        if (lastRegisteredNisn) {
          $('#login-student-id').value = lastRegisteredNisn;
          $('#login-student-pass').focus();
        }
      });
    }
  }

  /* -------------------------------------------------------
     4. Tab 2: Login Calon Siswa & Dashboard Cek Status
     ------------------------------------------------------- */
  function renderStudentDashboard(student) {
    const form = $('#student-login-form');
    const dash = $('#student-status-dashboard');
    if (!form || !dash) return;

    if (!student) {
      form.classList.remove('hidden');
      dash.classList.add('hidden');
      return;
    }

    form.classList.add('hidden');
    dash.classList.remove('hidden');

    $('#dash-student-status').textContent = student.status;
    $('#dash-student-name').textContent = student.fullname;
    $('#dash-student-reg').textContent = `No. Registrasi: ${student.regNumber} • NISN: ${student.nisn}`;
    $('#dash-student-school').textContent = student.school;
    $('#dash-student-track').textContent = student.track;

    const uploadBtn = $('#simulate-upload-docs-btn');
    if (uploadBtn) {
      uploadBtn.disabled = Boolean(student.docsComplete);
      uploadBtn.textContent = student.docsComplete
        ? 'Berkas Sudah Terverifikasi ✓'
        : 'Simulasi Unggah Berkas Lengkap';
    }
  }

  function initStudentLogin() {
    const form = $('#student-login-form');
    const errorBanner = $('#student-login-error');
    const fillDemoBtn = $('#fill-demo-student-btn');
    const logoutBtn = $('#student-logout-btn');
    const uploadDocsBtn = $('#simulate-upload-docs-btn');

    const activeNisn = readStorage(STORAGE_KEYS.currentStudent, null);
    if (activeNisn) {
      const students = readStorage(STORAGE_KEYS.students, []);
      const found = students.find((s) => s.nisn === activeNisn);
      if (found) renderStudentDashboard(found);
    }

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        $('#login-student-id').value = '0091234567';
        $('#login-student-pass').value = 'demo123';
        errorBanner.classList.add('hidden');
        showToast('Akun demo calon siswa terisi. Klik Masuk untuk melihat status.');
      });
    }

    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const identifier = $('#login-student-id').value.trim().toLowerCase();
        const pass = $('#login-student-pass').value;

        let valid = true;
        if (!identifier) {
          setFieldError('login-student-id', 'err-login-student-id', 'Masukkan NISN atau email Anda.');
          valid = false;
        } else {
          setFieldError('login-student-id', 'err-login-student-id', '');
        }

        if (!pass) {
          setFieldError('login-student-pass', 'err-login-student-pass', 'Masukkan password Anda.');
          valid = false;
        } else {
          setFieldError('login-student-pass', 'err-login-student-pass', '');
        }

        if (!valid) return;

        const students = readStorage(STORAGE_KEYS.students, []);
        const matched = students.find(
          (s) =>
            (s.nisn.toLowerCase() === identifier || (s.email && s.email.toLowerCase() === identifier)) &&
            s.password === pass
        );

        if (!matched) {
          errorBanner.textContent =
            'NISN/Email atau password tidak sesuai. Silakan periksa kembali atau gunakan akun demo.';
          errorBanner.classList.remove('hidden');
          return;
        }

        errorBanner.classList.add('hidden');
        writeStorage(STORAGE_KEYS.currentStudent, matched.nisn);
        renderStudentDashboard(matched);
        showToast(`Selamat datang, ${matched.fullname}.`);
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.currentStudent);
        renderStudentDashboard(null);
        form.reset();
        showToast('Anda telah keluar dari portal calon siswa.');
      });
    }

    if (uploadDocsBtn) {
      uploadDocsBtn.addEventListener('click', () => {
        const currentNisn = readStorage(STORAGE_KEYS.currentStudent, null);
        if (!currentNisn) return;
        const students = readStorage(STORAGE_KEYS.students, []);
        const idx = students.findIndex((s) => s.nisn === currentNisn);
        if (idx === -1) return;

        students[idx].docsComplete = true;
        students[idx].status = 'Berkas Lengkap • Siap Mengikuti Seleksi';
        writeStorage(STORAGE_KEYS.students, students);
        renderStudentDashboard(students[idx]);
        showToast('Simulasi unggah berkas berhasil! Status diperbarui.');
      });
    }
  }

  /* -------------------------------------------------------
     5. Tab 3: Portal Alumni (Registrasi, Login & Direktori)
     ------------------------------------------------------- */
  function setAlumniMode(mode) {
    const regBtn = $('#alumni-mode-register');
    const loginBtn = $('#alumni-mode-login');
    const regForm = $('#alumni-register-form');
    const loginForm = $('#alumni-login-form');
    const dash = $('#alumni-dashboard');

    if (!regForm || !loginForm) return;
    if (dash && !dash.classList.contains('hidden')) return;

    const isRegister = mode === 'register';
    regBtn.classList.toggle('active', isRegister);
    loginBtn.classList.toggle('active', !isRegister);
    regForm.classList.toggle('hidden', !isRegister);
    loginForm.classList.toggle('hidden', isRegister);
  }

  function renderAlumniDirectory() {
    const listEl = $('#alumni-directory-list');
    if (!listEl) return;

    const alumniList = readStorage(STORAGE_KEYS.alumni, []);
    listEl.replaceChildren();

    alumniList.slice(-4).reverse().forEach((item) => {
      const li = createEl('li', 'alumni-item');
      const strong = createEl('strong', '', `${item.name} (${item.year})`);
      const detail = item.institution ? `${item.status} • ${item.institution}` : item.status;
      const span = createEl('span', '', detail);
      li.append(strong, span);
      listEl.appendChild(li);
    });
  }

  function renderAlumniDashboard(alumni) {
    const regForm = $('#alumni-register-form');
    const loginForm = $('#alumni-login-form');
    const subToggle = $('.sub-toggle', $('#panel-alumni'));
    const dash = $('#alumni-dashboard');
    if (!dash) return;

    if (!alumni) {
      dash.classList.add('hidden');
      if (subToggle) subToggle.classList.remove('hidden');
      setAlumniMode('register');
      return;
    }

    regForm.classList.add('hidden');
    loginForm.classList.add('hidden');
    if (subToggle) subToggle.classList.add('hidden');
    dash.classList.remove('hidden');

    $('#dash-alumni-name').textContent = alumni.name;
    $('#dash-alumni-meta').textContent = `Alumni Angkatan Tahun ${alumni.year}`;
    $('#dash-alumni-status').textContent = alumni.status;
    $('#dash-alumni-inst').textContent = alumni.institution || 'Belum diisi';
    $('#dash-alumni-contact').textContent = alumni.contact;
  }

  function initAlumniPortal() {
    const regBtn = $('#alumni-mode-register');
    const loginBtn = $('#alumni-mode-login');
    const regForm = $('#alumni-register-form');
    const loginForm = $('#alumni-login-form');
    const loginErr = $('#alumni-login-error');
    const fillDemoBtn = $('#fill-demo-alumni-btn');
    const logoutBtn = $('#alumni-logout-btn');

    renderAlumniDirectory();

    const activeContact = readStorage(STORAGE_KEYS.currentAlumni, null);
    if (activeContact) {
      const alumniList = readStorage(STORAGE_KEYS.alumni, []);
      const found = alumniList.find((a) => a.contact.toLowerCase() === activeContact.toLowerCase());
      if (found) renderAlumniDashboard(found);
    }

    if (regBtn) regBtn.addEventListener('click', () => setAlumniMode('register'));
    if (loginBtn) loginBtn.addEventListener('click', () => setAlumniMode('login'));

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        const alumniList = readStorage(STORAGE_KEYS.alumni, []);
        const demo = alumniList[0];
        if (demo) {
          writeStorage(STORAGE_KEYS.currentAlumni, demo.contact);
          renderAlumniDashboard(demo);
          showToast(`Masuk ke Portal Alumni sebagai ${demo.name}.`);
        }
      });
    }

    if (regForm) {
      regForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = $('#alumni-name').value.trim();
        const year = $('#alumni-year').value.trim();
        const contact = $('#alumni-contact').value.trim();
        const status = $('#alumni-status').value;
        const institution = $('#alumni-institution').value.trim();

        let valid = true;
        if (name.length < 3) {
          setFieldError('alumni-name', 'err-alumni-name', 'Masukkan nama lengkap alumni.');
          valid = false;
        } else {
          setFieldError('alumni-name', 'err-alumni-name', '');
        }

        const yearNum = Number(year);
        if (!year || yearNum < 2005 || yearNum > 2026) {
          setFieldError('alumni-year', 'err-alumni-year', 'Tahun lulus antara 2005–2026.');
          valid = false;
        } else {
          setFieldError('alumni-year', 'err-alumni-year', '');
        }

        if (contact.length < 5) {
          setFieldError('alumni-contact', 'err-alumni-contact', 'Masukkan email atau nomor HP aktif.');
          valid = false;
        } else {
          setFieldError('alumni-contact', 'err-alumni-contact', '');
        }

        if (!status) {
          setFieldError('alumni-status', 'err-alumni-status', 'Pilih status kuliah/kerja saat ini.');
          valid = false;
        } else {
          setFieldError('alumni-status', 'err-alumni-status', '');
        }

        if (!valid) return;

        const alumniList = readStorage(STORAGE_KEYS.alumni, []);
        const existingIdx = alumniList.findIndex(
          (a) => a.contact.toLowerCase() === contact.toLowerCase()
        );
        const record = { name, year, contact, status, institution };

        if (existingIdx >= 0) {
          alumniList[existingIdx] = record;
        } else {
          alumniList.push(record);
        }

        writeStorage(STORAGE_KEYS.alumni, alumniList);
        writeStorage(STORAGE_KEYS.currentAlumni, record.contact);
        regForm.reset();
        renderAlumniDirectory();
        renderAlumniDashboard(record);
        showToast('Data alumni berhasil disimpan ke portal!');
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const contact = $('#alumni-login-contact').value.trim().toLowerCase();
        const year = $('#alumni-login-year').value.trim();

        let valid = true;
        if (!contact) {
          setFieldError('alumni-login-contact', 'err-alumni-login-contact', 'Masukkan email atau No. HP.');
          valid = false;
        } else {
          setFieldError('alumni-login-contact', 'err-alumni-login-contact', '');
        }

        if (!year) {
          setFieldError('alumni-login-year', 'err-alumni-login-year', 'Masukkan tahun lulus.');
          valid = false;
        } else {
          setFieldError('alumni-login-year', 'err-alumni-login-year', '');
        }

        if (!valid) return;

        const alumniList = readStorage(STORAGE_KEYS.alumni, []);
        const matched = alumniList.find(
          (a) => a.contact.toLowerCase() === contact && String(a.year) === year
        );

        if (!matched) {
          loginErr.textContent =
            'Data alumni tidak ditemukan. Silakan daftar terlebih dahulu di mode Pendataan Alumni.';
          loginErr.classList.remove('hidden');
          return;
        }

        loginErr.classList.add('hidden');
        writeStorage(STORAGE_KEYS.currentAlumni, matched.contact);
        renderAlumniDashboard(matched);
        showToast(`Selamat datang kembali, ${matched.name}!`);
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.currentAlumni);
        renderAlumniDashboard(null);
        showToast('Anda keluar dari Portal Alumni.');
      });
    }
  }

  /* -------------------------------------------------------
     6. Filter Berita & Modal Interaktif
     ------------------------------------------------------- */
  function openModal(title, contentBuilder) {
    const modal = $('#app-modal');
    const titleEl = $('#modal-title');
    const bodyEl = $('#modal-body');
    if (!modal || !titleEl || !bodyEl) return;

    titleEl.textContent = title;
    bodyEl.replaceChildren();
    contentBuilder(bodyEl);
    modal.classList.remove('hidden');
    $('#modal-close-btn').focus();
  }

  function closeModal() {
    const modal = $('#app-modal');
    if (modal) modal.classList.add('hidden');
  }

  function initModalsAndNews() {
    const modal = $('#app-modal');
    const closeBtn = $('#modal-close-btn');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });

    // Tombol Navbar "Masuk / Login" -> Modal Pilihan Login
    const openLoginBtn = $('#open-login-modal-btn');
    if (openLoginBtn) {
      openLoginBtn.addEventListener('click', () => {
        openModal('Pilih Portal Login', (body) => {
          const intro = createEl(
            'p',
            '',
            'Silakan pilih jalur akses sesuai peran Anda agar diarahkan ke layanan yang tepat:'
          );
          const grid = createEl('div', 'modal-choice-grid');

          const studentBtn = createEl('button', 'modal-choice-card');
          studentBtn.type = 'button';
          studentBtn.append(
            createEl('strong', '', 'Calon Siswa (PPDB)'),
            createEl('span', '', 'Login menggunakan NISN/Email untuk cek status pendaftaran & berkas.')
          );
          studentBtn.addEventListener('click', () => {
            closeModal();
            activatePortalTab('login-student', { scroll: true });
          });

          const alumniBtn = createEl('button', 'modal-choice-card');
          alumniBtn.type = 'button';
          alumniBtn.append(
            createEl('strong', '', 'Portal Alumni'),
            createEl('span', '', 'Login atau perbarui data studi & karier lulusan SMP & SMA Darul Ulum Agung.')
          );
          alumniBtn.addEventListener('click', () => {
            closeModal();
            activatePortalTab('alumni', { scroll: true });
          });

          grid.append(studentBtn, alumniBtn);
          body.append(intro, grid);
        });
      });
    }

    // Modal Cek Jadwal Seleksi
    const scheduleBtn = $('#open-schedule-modal');
    if (scheduleBtn) {
      scheduleBtn.addEventListener('click', () => {
        openModal('Jadwal Seleksi PPDB TA 2026/2027', (body) => {
          const list = createEl('ul', 'ppdb-summary-list');
          const rows = [
            ['Gelombang I (Early Bird)', '1 Des 2026 – 28 Feb 2027'],
            ['Tes Pemetaan & Wawancara I', 'Sabtu, 6 Maret 2027 (08.00 WIB)'],
            ['Gelombang II (Reguler)', '1 Mar – 30 Jun 2027'],
            ['Tes Pemetaan & Wawancara II', 'Setiap Sabtu Minggu ke-2 & ke-4'],
            ['Lokasi Seleksi', 'Kampus SMP & SMA Darul Ulum Agung Malang'],
          ];
          rows.forEach(([label, val]) => {
            const li = createEl('li');
            li.append(createEl('span', 'summary-label', label), createEl('span', 'summary-value', val));
            list.appendChild(li);
          });

          const cta = createEl('button', 'btn btn-gold btn-block', 'Daftar Akun PPDB Sekarang');
          cta.type = 'button';
          cta.addEventListener('click', () => {
            closeModal();
            activatePortalTab('register', { scroll: true });
          });

          body.append(list, cta);
        });
      });
    }

    // Simulasi Unduh Brosur Ringkas
    const brochureBtn = $('#download-brochure-btn');
    if (brochureBtn) {
      brochureBtn.addEventListener('click', () => {
        const brochureText = [
          'BROSUR RINGKAS PPDB 2026/2027',
          'SMP & SMA DARUL ULUM AGUNG MALANG',
          '==============================================',
          'NPSN SMA: 20533627 | Akreditasi: B | Kurikulum Merdeka',
          'Alamat: Jl. Mayjen Sungkono No. 9, Bumiayu, Kedungkandang, Kota Malang',
          'Telepon: (0341) 752866 | Email: smasdarululumagungmalang@gmail.com',
          '',
          'JENJANG & PROGRAM PILIHAN:',
          '1. SMP & SMA Kelas Reguler (Pagi)',
          '2. Full Day School (Pendalaman Akademik & Diniyah)',
          '3. Boarding School / Pondok Pesantren + Tahfidz',
          '',
          'SYARAT PENDAFTARAN:',
          '- Fotokopi KK & Akta Kelahiran',
          '- SKL / Ijazah jenjang sebelumnya & Rapor',
          '- NISN aktif & Pas Foto 3x4 (4 lembar)',
        ].join('\n');

        const blob = new Blob([brochureText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Brosur-PPDB-SMP-SMA-Darul-Ulum-Agung-Malang.txt';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast('Brosur ringkas PPDB berhasil diunduh.');
      });
    }

    // Modal Info Reuni Alumni
    const reunionBtn = $('#open-reunion-modal');
    if (reunionBtn) {
      reunionBtn.addEventListener('click', () => {
        openModal('Info Reuni & Silaturahmi Alumni', (body) => {
          const p1 = createEl(
            'p',
            '',
            'Ikatan Alumni SMP & SMA Darul Ulum Agung Malang mengagendakan Temu Kangen & Sharing Karier bersama siswa kelas akhir pada pertengahan tahun ajaran.'
          );
          const p2 = createEl(
            'p',
            '',
            'Pastikan Anda telah memperbarui data angkatan, status studi/pekerjaan, dan nomor WhatsApp aktif melalui Portal Alumni agar menerima undangan resmi panitia.'
          );
          const btn = createEl('button', 'btn btn-primary-green btn-block', 'Buka Form Pendataan Alumni');
          btn.type = 'button';
          btn.addEventListener('click', () => {
            closeModal();
            activatePortalTab('alumni-register', { scroll: true });
          });
          body.append(p1, p2, btn);
        });
      });
    }

    // Filter Kategori Berita
    const filterBtns = $$('[data-news-filter]');
    const newsCards = $$('.news-card', $('#news-grid'));
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.newsFilter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        newsCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !match);
        });
      });
    });

    // Baca Detail Berita di Modal
    $$('.news-read-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const article = NEWS_ARTICLES[btn.dataset.newsId];
        if (!article) return;

        openModal(article.title, (body) => {
          const meta = createEl('p', 'muted-text', `${article.badge} • ${article.date}`);
          meta.style.marginBottom = '1rem';
          body.appendChild(meta);
          article.paragraphs.forEach((text) => {
            body.appendChild(createEl('p', '', text));
          });
        });
      });
    });
  }

  /* -------------------------------------------------------
     Inisialisasi Aplikasi
     ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    seedInitialData();
    initNavigation();
    initPortalTabs();
    initPpdbRegister();
    initStudentLogin();
    initAlumniPortal();
    initModalsAndNews();
  });
})();
