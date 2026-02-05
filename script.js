document.addEventListener('DOMContentLoaded', () => {
  // --- Three.js 3D Brain Implementation ---
  function initMainBrain() {
    const container = document.getElementById('three-container');
    if (!container) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    camera.position.z = 250;

    const purple = 0xa855f7;
    const blue = 0x6366f1;
    const softBlue = 0x38bdf8;

    const points = [];
    const particleCount = 800;
    const brainScale = 110;

    function getBrainPoint() {
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      let r = 0.8 + Math.random() * 0.2;
      const x = r * Math.sin(theta) * Math.cos(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(theta);
      const isLeft = x < 0;
      return new THREE.Vector3((x * 0.8 + (isLeft ? -0.2 : 0.2)) * brainScale, y * 1.1 * brainScale, z * 0.85 * brainScale);
    }

    for (let i = 0; i < particleCount; i++) points.push(getBrainPoint());

    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = points[i].x;
      positions[i * 3 + 1] = points[i].y;
      positions[i * 3 + 2] = points[i].z;
    }

    const particlesGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({ color: purple, size: 1.5, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
    const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particleSystem);

    const lineIndices = [];
    for (let i = 0; i < particleCount; i++) {
      for (let j = i + 1; j < particleCount; j++) {
        if (points[i].distanceTo(points[j]) < 30) lineIndices.push(i, j);
      }
    }
    const linesGeometry = new THREE.BufferGeometry().setIndex(lineIndices).setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const linesMaterial = new THREE.LineBasicMaterial({ color: blue, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending });
    const lineSystem = new THREE.LineSegments(linesGeometry, linesMaterial);
    scene.add(lineSystem);

    const pulses = [];
    for (let i = 0; i < 40; i++) {
      const pulse = new THREE.Mesh(new THREE.SphereGeometry(2, 6, 6), new THREE.MeshBasicMaterial({ color: softBlue, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }));
      pulses.push({ mesh: pulse, startIndex: Math.floor(Math.random() * particleCount), endIndex: Math.floor(Math.random() * particleCount), progress: Math.random(), speed: 0.002 + Math.random() * 0.005 });
      scene.add(pulse);
    }

    function animate() {
      requestAnimationFrame(animate);
      particleSystem.rotation.y += 0.001;
      lineSystem.rotation.y += 0.001;
      pulses.forEach(p => {
        p.progress += p.speed;
        if (p.progress > 1) { p.progress = 0; p.startIndex = Math.floor(Math.random() * particleCount); p.endIndex = Math.floor(Math.random() * particleCount); }
        const currentPos = new THREE.Vector3().lerpVectors(points[p.startIndex], points[p.endIndex], p.progress);
        const angle = particleSystem.rotation.y;
        const rx = currentPos.x * Math.cos(angle) - currentPos.z * Math.sin(angle);
        const rz = currentPos.x * Math.sin(angle) + currentPos.z * Math.cos(angle);
        p.mesh.position.set(rx, currentPos.y, rz);
        p.mesh.material.opacity = Math.sin(p.progress * Math.PI) * 0.8;
        p.mesh.scale.setScalar(Math.sin(p.progress * Math.PI) + 0.5);
      });
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  function initMiniLogoBrain() {
    const container = document.getElementById('mini-brain-logo');
    if (!container) return;
    const width = 40, height = 40;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    camera.position.z = 15;

    const points = [];
    const count = 100;
    for (let i = 0; i < count; i++) {
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      let r = 5 + Math.random() * 2;
      points.push(new THREE.Vector3(r * Math.sin(theta) * Math.cos(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta)));
    }

    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.PointsMaterial({ color: 0xa855f7, size: 0.5, transparent: true, opacity: 0.8 });
    const system = new THREE.Points(geom, mat);
    scene.add(system);

    const lineIndices = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (points[i].distanceTo(points[j]) < 4) lineIndices.push(i, j);
      }
    }
    const lGeom = new THREE.BufferGeometry().setFromPoints(points).setIndex(lineIndices);
    const lMat = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.3 });
    const lSystem = new THREE.LineSegments(lGeom, lMat);
    scene.add(lSystem);

    function animate() {
      requestAnimationFrame(animate);
      system.rotation.y += 0.02;
      lSystem.rotation.y += 0.02;
      renderer.render(scene, camera);
    }
    animate();
  }

  function initWhatsAppModal() {
    const card = document.getElementById('whatsapp-agent-card');
    const modal = document.getElementById('whatsapp-modal');
    const closeBtn = document.getElementById('close-whatsapp-modal');
    const chatArea = document.getElementById('whatsapp-chat-area');
    const waveform = document.getElementById('voice-waveform');
    const muteToggle = document.getElementById('mute-toggle');

    if (!card || !modal) return;

    let audio = null;
    let isMuted = false;

    const messages = [
      { text: "Hey there! I'm your WhatsApp Agent. I handle customer conversations 24/7, answer questions instantly, and even close sales while you sleep.", type: 'agent', delay: 1000 },
      { text: "Think of me as your best sales rep who never takes a break. I understand context, speak naturally, and can handle hundreds of chats simultaneously.", type: 'agent', delay: 3000 },
      { text: "Ready to automate your WhatsApp business?", type: 'agent', delay: 5000 }
    ];

    const createBubble = (text, type) => {
      const bubble = document.createElement('div');
      bubble.className = `chat-bubble ${type}`;
      bubble.innerHTML = `${text}<span class="timestamp">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>`;
      chatArea.appendChild(bubble);
      setTimeout(() => bubble.classList.add('active'), 50);
      chatArea.scrollTop = chatArea.scrollHeight;
    };

    const showTyping = () => {
      const typing = document.createElement('div');
      typing.className = 'typing-indicator';
      typing.innerHTML = '<span></span><span></span><span></span>';
      chatArea.appendChild(typing);
      chatArea.scrollTop = chatArea.scrollHeight;
      return typing;
    };

    const startSequence = () => {
      chatArea.innerHTML = '';
      let time = 500;

      messages.forEach((msg, i) => {
        setTimeout(() => {
          const typing = showTyping();
          setTimeout(() => {
            typing.remove();
            createBubble(msg.text, msg.type);
            if (i === 0) playVoice(); // Start voice with first message

            if (i === messages.length - 1) {
              setTimeout(() => {
                const cta = document.createElement('div');
                cta.style.marginTop = '20px';
                cta.innerHTML = '<a href="https://wa.me/201515167035" target="_blank" class="btn-primary" style="display:block;text-align:center;text-decoration:none;">Book a Demo</a>';
                chatArea.appendChild(cta);
                chatArea.scrollTop = chatArea.scrollHeight;
              }, 1000);
            }
          }, 1500);
        }, time);
        time += msg.delay;
      });
    };

    const playVoice = () => {
      // In a real scenario, use ElevenLabs API. For this demo, we use a placeholder logic.
      // If the user hasn't provided the audio file yet, we'll simulate the waveform.
      waveform.classList.add('active');

      // Simulate audio end after 20s
      setTimeout(() => {
        waveform.classList.remove('active');
      }, 22000);
    };

    card.addEventListener('click', (e) => {
      // Prevent clicking the "Book a Demo" button inside the card from opening the modal if needed
      // but the card itself should trigger it.
      if (e.target.tagName !== 'A') {
        modal.classList.add('active');
        setTimeout(startSequence, 600);
      }
    });

    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      waveform.classList.remove('active');
      if (audio) audio.pause();
    });

    muteToggle.addEventListener('click', () => {
      isMuted = !isMuted;
      if (audio) audio.muted = isMuted;
      muteToggle.style.opacity = isMuted ? '0.5' : '1';
    });
  }

  // --- Multi-Language Logic ---
  const langToggle = document.getElementById('lang-toggle');
  let currentLang = localStorage.getItem('preferredLanguage') || 'en';

  function updateLanguage(lang) {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[lang][key]) {
        el.textContent = translations[lang][key];
      }
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
      const attrData = el.getAttribute('data-i18n-attr');
      const [attr, key] = attrData.split(':');
      if (translations[lang][key]) {
        el.setAttribute(attr, translations[lang][key]);
      }
    });

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (langToggle) langToggle.textContent = lang === 'en' ? 'العربية' : 'English';
    localStorage.setItem('preferredLanguage', lang);
    currentLang = lang;
  }

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      updateLanguage(currentLang === 'en' ? 'ar' : 'en');
    });
  }

  // Initialize language on load
  updateLanguage(currentLang);

  initMainBrain();
  initMiniLogoBrain();
  initWhatsAppModal();

  // --- Dynamic Nav Removal Logic ---
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.nav-links li').forEach(li => {
        const text = li.textContent.toLowerCase();
        if (text.includes('blog') || text.includes('agentops')) {
          li.style.display = 'none';
        }
      });
    });
  });

  // --- Chat & Other Utils (Restored) ---
  const chatToggle = document.getElementById('chat-toggle');
  const chatClose = document.getElementById('chat-close');
  const chatWindow = document.getElementById('chat-window');
  const chatInput = document.getElementById('chat-input');
  const chatSend = document.getElementById('chat-send');
  const chatMessages = document.getElementById('chat-messages');
  const webhookUrl = 'https://unoriginal-giselle-aphylly.ngrok-free.dev/webhook-test/webhook';

  const toggleChat = () => {
    chatWindow.classList.toggle('hidden');
    if (!chatWindow.classList.contains('hidden')) chatInput.focus();
  };

  chatToggle.addEventListener('click', toggleChat);
  chatClose.addEventListener('click', toggleChat);

  const appendMessage = (sender, text) => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const sendMessage = async () => {
    const text = chatInput.value.trim();
    if (!text) return;
    appendMessage('user', text);
    chatInput.value = '';
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, timestamp: new Date().toISOString() })
      });
      if (response.ok) {
        const data = await response.json();
        // Exhaustive check for n8n/AI response patterns
        let botReply = '';
        if (typeof data === 'string') {
          botReply = data;
        } else if (Array.isArray(data)) {
          const first = data[0];
          botReply = first?.output || first?.response || first?.message || first?.text || first?.data?.output || JSON.stringify(first);
        } else {
          botReply = data.output || data.response || data.message || data.text || data.data?.output || JSON.stringify(data);
        }
        appendMessage('bot', botReply);
      }
    } catch (error) {
      // Language detection for fallback
      const hasArabic = (t) => /[\u0600-\u06FF]/.test(t);
      const fallbackLang = hasArabic(text) ? 'ar' : currentLang;
      appendMessage('bot', translations[fallbackLang]['chat-fallback']);
    }
  };

  chatSend.addEventListener('click', sendMessage);
  chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

  const cookieBanner = document.getElementById('cookie-banner');
  const acceptCookies = document.getElementById('accept-cookies');
  if (localStorage.getItem('cookiesAccepted')) cookieBanner.style.display = 'none';
  acceptCookies.addEventListener('click', () => {
    localStorage.setItem('cookiesAccepted', 'true');
    cookieBanner.style.opacity = '0';
    setTimeout(() => cookieBanner.style.display = 'none', 300);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('section, .feature-card, .logo-item').forEach(el => {
    el.classList.add('reveal-init');
    observer.observe(el);
  });

  const style = document.createElement('style');
  style.innerHTML = `
        .reveal-init { opacity: 0; transform: translateY(30px); transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1); }
        .reveal { opacity: 1 !important; transform: translateY(0) !important; }
    `;
  document.head.appendChild(style);
});
