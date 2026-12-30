const PROJECTS = [
      {
        id: 'pixel-climb',
        title: 'Pixel Climb',
        date: 'Kasım 2026',
        category: 'Oyun',
        url: 'https://github.com/gorkemhc/pixelclimb-mobile',
        shortUrl: 'github.com/gorkemhc/pixelclimb-mobile',
        desc: 'Canvas tabanlı, mobil uyumlu pixel-art tırmanma oyunu; kalıcı altın sistemi ve kozmetik mağazası içerir.',
        tags: ['HTML5 Canvas', 'JavaScript', 'Pixel Art', 'Mobil Uyumlu']
      },
      {
        id: 'snakerush',
        title: 'SnakeRush',
        date: 'Ekim 2026',
        category: 'Oyun',
        url: 'https://github.com/gorkemhc/SnakeRush',
        shortUrl: 'github.com/gorkemhc/SnakeRush',
        desc: "Web (PWA) ve Android'de çevrimdışı çalışan modern yılan oyunu; çoklu tema, rekor kaydı ve dokunmatik/klavye kontrolleri sunar.",
        tags: ['PWA', 'Android', 'JavaScript', 'Çevrimdışı']
      },
      {
        id: 'pixelforge',
        title: 'PixelForge',
        date: 'Haziran 2026',
        category: 'Araç',
        url: 'https://github.com/gorkemhc/PixelForge',
        shortUrl: 'github.com/gorkemhc/PixelForge',
        desc: 'Tarayıcı içi gizlilik odaklı görsel düzenleme ve belge dönüştürme stüdyosu; PNG, JPG, WebP, GIF, ICO, PDF ve DOCX dönüşümü, kırpma ve filigran araçları sunar.',
        tags: ['Görsel İşleme', 'PDF/DOCX', 'Web Aracı', 'Gizlilik Odaklı']
      },
      {
        id: 'promptla',
        title: 'Promptla',
        date: 'Aralık 2025',
        category: 'Yapay Zekâ',
        url: 'https://github.com/gorkemhc/promptla',
        shortUrl: 'github.com/gorkemhc/promptla',
        desc: 'Kayıt gerektirmeyen Türkçe yapay zekâ geliştirme platformu ve prompt kütüphanesi; Claude Code, Codex, n8n, MCP ve hazır şablonları bir araya getirir.',
        tags: ['Yapay Zekâ', 'Prompt', 'n8n & MCP', 'Türkçe']
      }
    ];

    const CV_SKILLS = [
      { name: 'HTML & CSS', pct: 85, label: 'Web' },
      { name: 'JavaScript', pct: 75, label: 'Web' },
      { name: 'C# & Java', pct: 68, label: 'Yazılım' },
      { name: 'PHP & MySQL / SQL', pct: 68, label: 'Backend' },
      { name: 'Premiere Pro', pct: 92, label: 'İleri' },
      { name: 'Illustrator', pct: 78, label: 'Orta-İleri' },
      { name: 'Photoshop', pct: 60, label: 'Orta' },
      { name: 'Donanım & Teknik', pct: 90, label: '5+ Yıl' }
    ];

    const CERTIFICATES = [
      'BTK Akademi – Yapay Zekâ Dünyasına Giriş',
      'BTK Akademi – Platformlarla Yapay Zekâ Ajanı Geliştirme',
      'BTK Akademi – Prompt Mühendisliği',
      'BTK Akademi – Anthropic Claude',
      'BTK Akademi – Projelerle Arduino Programlama',
      'BTK Akademi – Tinkercad ile Arduino'
    ];

    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
    }

    function copyText(text, label) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
          .then(() => showToast(`${label || 'Bilgi'} kopyalandı: ${text}`))
          .catch(() => fallbackCopy(text, label));
      } else {
        fallbackCopy(text, label);
      }
    }

    function fallbackCopy(text, label) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(`${label || 'Bilgi'} kopyalandı: ${text}`);
      } catch (e) {
        showToast('Kopyalama desteklenmedi.');
      }
      document.body.removeChild(ta);
    }

    // Render CV Skill Bars
    const cvSkillBarsEl = document.getElementById('cvSkillBars');
    CV_SKILLS.forEach(s => {
      const row = document.createElement('div');
      row.className = 'skill-bar-row';
      row.innerHTML = `
        <span class="skill-name">${s.name}</span>
        <div class="bar-track"><div class="bar-fill" data-width="${s.pct}"></div></div>
        <span class="skill-level-text">${s.label}</span>
      `;
      cvSkillBarsEl.appendChild(row);
    });

    function animateBars() {
      document.querySelectorAll('.bar-fill').forEach(bar => {
        const w = bar.getAttribute('data-width') || '0';
        bar.style.width = w + '%';
      });
    }

    // Render Certificates
    function renderCerts(targetId) {
      const el = document.getElementById(targetId);
      if (!el) return;
      el.innerHTML = CERTIFICATES.map(c => `
        <div class="cert-item">
          <span class="cert-badge">BTK</span>
          <span>${c.replace('BTK Akademi – ', '')}</span>
        </div>
      `).join('');
    }
    renderCerts('cvCertGrid');
    renderCerts('skillsCertGrid');

    // Render Projects
    function createProjectCard(p) {
      const tagsHtml = p.tags.map(t => `<span class="tag">${t}</span>`).join('');
      return `
        <article class="pixel-box project-card">
          <div class="project-top">
            <h3 class="project-title">${p.title}</h3>
            <span class="project-date">${p.date}</span>
          </div>
          <p class="project-desc">${p.desc}</p>
          <div class="tag-row">${tagsHtml}</div>
          <div class="project-actions">
            <button type="button" class="pixel-btn primary" data-open-project="${p.id}">Detaylar</button>
            <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="pixel-btn">GitHub</a>
          </div>
        </article>
      `;
    }

    let currentFilter = 'Tümü';
    function renderProjects() {
      const grid = document.getElementById('projectsGrid');
      const list = currentFilter === 'Tümü'
        ? PROJECTS
        : PROJECTS.filter(p => p.category === currentFilter);
      grid.innerHTML = list.map(createProjectCard).join('');
      document.getElementById('featuredProjects').innerHTML = PROJECTS.slice(0, 2).map(createProjectCard).join('');
    }
    renderProjects();

    // Project Filters
    document.getElementById('projectFilters').addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      currentFilter = btn.getAttribute('data-filter');
      document.querySelectorAll('#projectFilters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects();
    });

    // Project Modal
    const modal = document.getElementById('projectModal');
    function openProjectModal(id) {
      const p = PROJECTS.find(item => item.id === id);
      if (!p) return;
      document.getElementById('modalTitle').textContent = p.title;
      document.getElementById('modalMeta').textContent = `${p.category} • ${p.date} • ${p.shortUrl}`;
      document.getElementById('modalDesc').textContent = p.desc;
      document.getElementById('modalTags').innerHTML = p.tags.map(t => `<span class="tag">${t}</span>`).join('');
      document.getElementById('modalLink').href = p.url;
      modal.classList.add('open');
    }

    function closeProjectModal() {
      modal.classList.remove('open');
    }

    document.addEventListener('click', e => {
      const openBtn = e.target.closest('[data-open-project]');
      if (openBtn) {
        openProjectModal(openBtn.getAttribute('data-open-project'));
        return;
      }
      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        copyText(copyBtn.getAttribute('data-copy'));
        return;
      }
      const goBtn = e.target.closest('[data-go-tab]');
      if (goBtn) {
        switchTab(goBtn.getAttribute('data-go-tab'));
      }
    });

    document.getElementById('modalClose').addEventListener('click', closeProjectModal);
    document.getElementById('modalCloseBtn').addEventListener('click', closeProjectModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeProjectModal();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeProjectModal();
        navLinks.classList.remove('open');
      }
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.topbar')) {
        navLinks.classList.remove('open');
      }
    });

    // Tabs Navigation
    const navLinks = document.getElementById('navLinks');
    function switchTab(tabId) {
      document.querySelectorAll('.page-view').forEach(sec => sec.classList.remove('active'));
      const target = document.getElementById('tab-' + tabId);
      if (target) target.classList.add('active');

      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
      });

      navLinks.classList.remove('open');
      if (tabId === 'cv') {
        requestAnimationFrame(() => setTimeout(animateBars, 40));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navLinks.addEventListener('click', e => {
      const btn = e.target.closest('.nav-btn');
      if (!btn) return;
      switchTab(btn.getAttribute('data-tab'));
    });

    document.getElementById('brandBtn').addEventListener('click', () => switchTab('home'));
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    // Sidebar quick copy
    document.getElementById('copyEmailSide').addEventListener('click', () => copyText('gorkemhcylmz0@gmail.com', 'E-posta'));
    document.getElementById('copyPhoneSide').addEventListener('click', () => copyText('+90 537 472 47 29', 'Telefon'));

    // Download / Print CV
    document.getElementById('downloadCvBtn').addEventListener('click', () => {
      const cvText = [
        'GÖRKEM HİÇYILMAZ',
        'Bilgisayar Programcılığı Mezunu',
        'Mamak, Ankara | +90 537 472 47 29 | gorkemhcylmz0@gmail.com',
        'GitHub: github.com/gorkemhc | LinkedIn: linkedin.com/in/gorkemhicyilmaz',
        '',
        'EĞİTİM',
        '- Kırşehir Ahi Evran Üniversitesi (Eylül 2024 - Kasım 2026) | Bilgisayar Programcılığı (Ön Lisans)',
        '- Fatma Yaşar Önen Meslek Lisesi (Mezuniyet: Haziran 2023) | Bilişim Teknolojileri',
        '',
        'İŞ DENEYİMİ',
        '- Teknosa Mağaza – Satış Danışmanı (IT) | Ekim 2026 - Devam Ediyor',
        '- Netlog Logistics – Depo Elemanı | Temmuz 2025 - Eylül 2025',
        '- Türkiye Petrolleri (TPAO) – Stajyer Teknisyen | Eylül 2022 - Haziran 2023',
        '- Aras Kargo Ankara Bölge Müdürlüğü – Depo Elemanı | Temmuz 2022 - Eylül 2022',
        '- Bağımsız Teknik Destek Elemanı – Bilgisayar Teknikeri | Haziran 2019 - Temmuz 2021',
        '',
        'PROJELER',
        ...PROJECTS.map(p => `- ${p.title} (${p.date}): ${p.shortUrl} - ${p.desc}`),
        '',
        'SERTİFİKALAR',
        ...CERTIFICATES.map(c => `- ${c}`)
      ].join('\n');

      try {
        const blob = new Blob([cvText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Gorkem_Hicyilmaz_CV.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('CV özeti indirildi.');
      } catch (e) {
        showToast('Yazdırmak için Ctrl+P kullanabilirsin.');
      }
    });

    

    // Contact Form
    document.getElementById('contactForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const msg = document.getElementById('senderMsg').value.trim();
      if (!name || !email || !msg) return;
      showToast(`Teşekkürler ${name}! Mesaj taslağın hazırlandı.`);
      e.target.reset();
    });

    // Animate bars on initial load
    window.addEventListener('load', () => setTimeout(animateBars, 120));
