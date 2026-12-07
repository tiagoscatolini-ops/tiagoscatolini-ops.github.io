// Rede de competências + Mapa de certificações — gráficos 3D interativos
// three.js self-hosted, ES modules nativos, duas abas no mesmo container

const SKILLS_DATA = {
  clusters: [
    { name: "Gestão & Estratégia", color: 0x5fd4b9, items: ["Coordenação de projetos","Gestão de custos","Otimização de processos","Gestão Lean","Insights estratégicos","Estudos de viabilidade","Gestão de desempenho","Avaliação de desempenho","Indicadores-chave de desempenho","Liderança em projeto","Desenvolvimento de cenários futuros"] },
    { name: "Dados, IA & TI", color: 0x8cb4f0, items: ["IA Generativa e Agêntica","Ciência de dados","Inteligência artificial","Python","Git","GitHub","SDLC","Lógica de Programação","Qualidade de software","Metodologias ágeis (dev.)","Metodologias ágeis e em cascata","Microsoft Power BI","Microsoft Excel","JIRA","Governança de TI","Transformação digital","Desenvolvimento de negócios digitais"] },
    { name: "Educação & Inovação", color: 0xf2b45a, items: ["Inovação curricular","Ensino híbrido","Tecnologias educacionais","EAD","Inovação","Teaching with purpose","Edtech","Instrução em sala de aula","Planejamento de educação","Docência","Palestras"] },
    { name: "Negócios & Mercado", color: 0xe0a3d6, items: ["Experiência em gestão financeira","Relatórios financeiros","Finanças","ESG","Estratégia de marketing","Marketing de soluções","Análise de políticas"] },
    { name: "Comunicação & Pessoas", color: 0xecefea, items: ["Comunicação","Negociação","Foco no cliente","Pesquisa"] },
  ],
};

const CERTS_DATA = {
  clusters: [
    { name: "Harvard & Oxford", color: 0xf0c45a, items: [
      "AI and Digital Transformation (Oxford)","Teaching with purpose","Business for All 2024",
      "Mensuração de Desempenho","Negociação","Fundamentos do marketing",
      "Foco no cliente","Estudos de viabilidade","Fundamentos de finanças"
    ]},
    { name: "Gestão & Estratégia", color: 0x5fd4b9, items: [
      "Gestão Estratégica de TI (USP)","Avaliador Científico — Open Innovation","Tech Project Management",
      "BETT 2026 — Palestrante","Design de Futuros Expert","Design de Futuros Starter",
      "Gestão de Desempenho","Gestão de Projetos Educacionais","Liderança Criativa",
      "Gestão de Projetos","Inovação na prática"
    ]},
    { name: "Tecnologia & Dados", color: 0x8cb4f0, items: [
      "Métricas de negócios digitais","Ciência de dados","Governança de TIC",
      "Excel Avançado","Portfólio de Projetos de TD","Ambientes Digitais",
      "Gestão de Projetos de Software","Git e GitHub","Programação e pensamento computacional",
      "Qualidade de software (mercado)","Qualidade de software (fundamentos)",
      "Microsoft Power BI","Python (ambiente)","Python (linguagem)"
    ]},
    { name: "Educação & Inovação", color: 0xf2b45a, items: [
      "Avaliação e Modelos de Feedback","Design Thinking na Educação",
      "Gamificação para a Educação","TEEHIP — Ensino Híbrido",
      "TEAIP — Tecnologias Educacionais"
    ]},
    { name: "Lean, Ágil & DevOps", color: 0xe07a5a, items: [
      "Scrum and Agile Immersion","Metodologias ágeis e SDLC","Gestão Ágil no Trabalho",
      "DevOps Foundation","Scrum Fundamentals Certified","Scrum Master (DIO)",
      "Scrum Foundation (Certiprof)","Gestão Enxuta e Lean (FGV)",
      "Introdução às OKRs","Lean Six Sigma White Belt","Lean Six Sigma Yellow Belt"
    ]},
    { name: "ESG & Políticas", color: 0x7ae0a3, items: [
      "Sustentabilidade — Diagnóstico ao Reporting","Sustentabilidade — Perspectiva Financeira",
      "Direito das Políticas Públicas"
    ]},
    { name: "Cloud & Infra", color: 0xe0a3d6, items: [
      "AWS: Recursos de Segurança","AWS: Cobrança e Preços","AWS: Principais Serviços",
      "Oracle Cloud — Invoice To Receipt","AWS: Computação em Nuvem"
    ]},
  ],
};

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

function buildScene(THREE, CSS2DObject, data, seed, centerText) {
  const rand = mulberry32(seed);
  const scene = new THREE.Scene();
  const ambient = new THREE.AmbientLight(0xffffff, 0.75);
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(6, 10, 8);
  scene.add(ambient, dir);
  const center = new THREE.Vector3(0, 0, 0);
  const n = data.clusters.length;
  const hubRadii  = [8.5, 9.6, 8.0, 9.8, 9.0, 8.8, 9.3];
  const hubYs     = [3.0, -3.2, 1.8, -1.8, 0.2, 2.5, -2.4];

  function mkLabel(text, cls) {
    const d = document.createElement("div");
    d.className = cls;
    d.textContent = text;
    return new CSS2DObject(d);
  }

  // center node
  const cGeo = new THREE.SphereGeometry(0.62, 24, 24);
  const cMat = new THREE.MeshStandardMaterial({ color: 0xecefea, roughness: 0.4, metalness: 0.1 });
  const cMesh = new THREE.Mesh(cGeo, cMat);
  scene.add(cMesh);
  const cLbl = mkLabel(centerText, "sn-label sn-label--center");
  cLbl.position.set(0, 1.25, 0);
  cMesh.add(cLbl);

  data.clusters.forEach((cl, i) => {
    const theta = (2 * Math.PI * i) / n + 0.35;
    const r = hubRadii[i % hubRadii.length];
    const hp = new THREE.Vector3(r * Math.cos(theta), hubYs[i % hubYs.length], r * Math.sin(theta));

    // center → hub line
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([center, hp]),
      new THREE.LineBasicMaterial({ color: cl.color, transparent: true, opacity: 0.55 })
    ));

    // hub sphere
    const hm = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 20, 20),
      new THREE.MeshStandardMaterial({ color: cl.color, roughness: 0.35, metalness: 0.15, emissive: cl.color, emissiveIntensity: 0.25 })
    );
    hm.position.copy(hp);
    scene.add(hm);

    const hl = mkLabel(cl.name, "sn-label sn-label--hub");
    hl.element.style.color = "#" + cl.color.toString(16).padStart(6, "0");
    hl.position.set(0, 0.7, 0);
    hm.add(hl);

    // perpendicular vectors for 3D spread
    const dir2 = hp.clone().normalize();
    const arb = Math.abs(dir2.y) < 0.9 ? new THREE.Vector3(0,1,0) : new THREE.Vector3(1,0,0);
    const p1 = new THREE.Vector3().crossVectors(dir2, arb).normalize();
    const p2 = new THREE.Vector3().crossVectors(dir2, p1).normalize();

    cl.items.forEach((item) => {
      const sp = 2.6 * (0.5 + 0.5 * rand());
      const a = rand() * Math.PI * 2;
      const ow = 2.4 + rand() * 1.5;
      const pos = hp.clone().add(dir2.clone().multiplyScalar(ow))
        .add(p1.clone().multiplyScalar(Math.cos(a) * sp))
        .add(p2.clone().multiplyScalar(Math.sin(a) * sp));

      scene.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([hp, pos]),
        new THREE.LineBasicMaterial({ color: cl.color, transparent: true, opacity: 0.28 })
      ));

      const lm = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshStandardMaterial({ color: cl.color, roughness: 0.5, metalness: 0.1, emissive: cl.color, emissiveIntensity: 0.35 })
      );
      lm.position.copy(pos);
      scene.add(lm);

      const ll = mkLabel(item, "sn-label sn-label--leaf");
      ll.position.set(0, 0.2, 0);
      lm.add(ll);
    });
  });

  return scene;
}

async function initSkillsNetwork(container) {
  if (!container || container.dataset.mounted) return;
  if (!hasWebGL()) return;
  container.dataset.mounted = "1";

  let THREE, OrbitControls, CSS2DRenderer, CSS2DObject;
  try {
    const base = new URL("./vendor/three/", import.meta.url);
    [THREE, { OrbitControls }, { CSS2DRenderer, CSS2DObject }] = await Promise.all([
      import(/* webpackIgnore: true */ `${base}three.module.min.js`),
      import(/* webpackIgnore: true */ `${base}OrbitControls.js`),
      import(/* webpackIgnore: true */ `${base}CSS2DRenderer.js`),
    ]);
  } catch (err) {
    console.warn("Rede 3D: falha ao carregar three.js", err);
    return;
  }

  try {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const skillsScene = buildScene(THREE, CSS2DObject, SKILLS_DATA, 11, "TIAGO SCATOLINI");
    const certsScene  = buildScene(THREE, CSS2DObject, CERTS_DATA, 42, "58 CERTIFICAÇÕES");

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    camera.position.set(0, 7.5, 23);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = "block";
    renderer.domElement.style.position = "relative";
    renderer.domElement.style.zIndex = "1";
    renderer.domElement.style.pointerEvents = "auto";

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.domElement.style.position = "absolute";
    labelRenderer.domElement.style.top = "0";
    labelRenderer.domElement.style.left = "0";
    labelRenderer.domElement.style.zIndex = "2";
    labelRenderer.domElement.style.pointerEvents = "auto";
    labelRenderer.domElement.style.cursor = "grab";

    function resize() {
      const w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      labelRenderer.setSize(w, h);
    }

    const controls = new OrbitControls(camera, labelRenderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 10;
    controls.maxDistance = 40;
    controls.autoRotate = !prefersReduced;
    controls.autoRotateSpeed = 0.55;
    controls.addEventListener("start", () => { controls.autoRotate = false; container.style.cursor = "grabbing"; });
    controls.addEventListener("end",   () => { container.style.cursor = "grab"; });
    controls.update();

    let activeScene = skillsScene;
    let stopped = false;
    const io = new IntersectionObserver((e) => { stopped = !e[0].isIntersecting; }, { threshold: 0.05 });
    io.observe(container);

    let revealed = false;
    function reveal() {
      if (revealed) return;
      revealed = true;
      const fb = document.getElementById("sn-fallback-img");
      if (fb) fb.style.display = "none";
      container.appendChild(renderer.domElement);
      container.appendChild(labelRenderer.domElement);
    }

    function animate() {
      if (!stopped) {
        controls.update();
        renderer.render(activeScene, camera);
        labelRenderer.render(activeScene, camera);
        reveal();
      }
      requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(container);
    requestAnimationFrame(animate);

    // --- Tab switching ---
    function switchTab(tabName) {
      activeScene = tabName === "certs" ? certsScene : skillsScene;
      container.dataset.active = tabName;
      camera.position.set(0, 7.5, 23);
      controls.target.set(0, 0, 0);
      controls.autoRotate = !prefersReduced;
      controls.update();
      container.style.cursor = "grab";
      while (labelRenderer.domElement.firstChild) labelRenderer.domElement.removeChild(labelRenderer.domElement.firstChild);

      const sp = document.getElementById("sn-panel-skills");
      const cp = document.getElementById("sn-panel-certs");
      if (sp) sp.style.display = tabName === "skills" ? "" : "none";
      if (cp) cp.style.display = tabName === "certs" ? "" : "none";

      const src = document.getElementById("sn-source");
      if (src) src.textContent = tabName === "certs"
        ? "fonte: LinkedIn · 58 certificações em 7 áreas (2022–2026)"
        : "fonte: perfil profissional · competências agrupadas em 5 áreas";

      document.querySelectorAll(".sn-tab").forEach((btn) => {
        const on = btn.dataset.tab === tabName;
        btn.classList.toggle("sn-tab--active", on);
        const accent = tabName === "certs" ? "#8CB4F0" : "#5FD4B9";
        btn.style.borderBottomColor = on ? accent : "transparent";
        btn.style.color = on ? accent : "#7F8A83";
      });
    }

    document.querySelectorAll(".sn-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

  } catch (err) {
    console.warn("Rede 3D: erro ao montar cena", err);
  }
}

function boot() {
  const el = document.getElementById("skills-network");
  if (el) initSkillsNetwork(el);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
