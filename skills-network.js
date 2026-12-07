// Rede de competências — gráfico 3D interativo (three.js self-hosted, ES modules nativos)
// Carrega de forma progressiva: a imagem estática (já no HTML) fica visível até
// o three.js carregar e renderizar com sucesso; se algo falhar (rede, WebGL
// indisponível etc.), a imagem permanece e nada quebra.

const DATA = {
  clusters: [
    {
      name: "Gestão & Estratégia",
      color: 0x5fd4b9,
      skills: ["Coordenação de projetos", "Gestão de Projetos", "Gestão de custos",
        "Otimização de processos", "Gestão Lean", "Insights estratégicos",
        "Estudos de viabilidade", "Gestão de desempenho", "Avaliação de desempenho",
        "Indicadores-chave de desempenho"],
    },
    {
      name: "Dados, IA & TI",
      color: 0x8cb4f0,
      skills: ["Ciência de dados", "Inteligência artificial", "Python", "Git", "GitHub",
        "SDLC", "Lógica de Programação", "Qualidade de software",
        "Metodologias ágeis (dev.)", "Metodologias ágeis e em cascata",
        "Microsoft Power BI", "Microsoft Excel", "JIRA", "Governança de TI",
        "Transformação digital"],
    },
    {
      name: "Educação & Inovação",
      color: 0xf2b45a,
      skills: ["Inovação curricular", "Ensino híbrido", "Tecnologias educacionais",
        "Ambiente virtual", "EAD", "Inovação", "Teaching with purpose"],
    },
    {
      name: "Negócios & Mercado",
      color: 0xe0a3d6,
      skills: ["Experiência em gestão financeira", "Relatórios financeiros", "ESG",
        "Estratégia de marketing", "Marketing de soluções", "Análise de políticas"],
    },
    {
      name: "Comunicação & Pessoas",
      color: 0xecefea,
      skills: ["Comunicação", "Negociação", "Foco no cliente"],
    },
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
    return !!(window.WebGLRenderingContext &&
      (c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch (e) {
    return false;
  }
}

async function initSkillsNetwork(container) {
  if (!container || container.dataset.mounted) return;
  if (!hasWebGL()) return; // keep the static fallback image, already in the markup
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
    console.warn("Rede de competências: não foi possível carregar three.js (arquivos locais), mantendo a imagem estática.", err);
    return;
  }

  try {
    const rand = mulberry32(11);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.position = "relative";
    renderer.domElement.style.zIndex = "1";

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.domElement.style.position = "absolute";
    labelRenderer.domElement.style.top = "0";
    labelRenderer.domElement.style.left = "0";
    labelRenderer.domElement.style.zIndex = "2";
    labelRenderer.domElement.style.pointerEvents = "none";

    function resize() {
      const w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      labelRenderer.setSize(w, h);
    }

    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(6, 10, 8);
    scene.add(ambient, dir);

    const center = new THREE.Vector3(0, 0, 0);
    const n = DATA.clusters.length;
    // raio e altura variam por cluster para tirar os eixos do mesmo plano
    const hubRadii = [8.5, 9.6, 8.0, 9.8, 9.0];
    const hubHeights = [3.0, -3.2, 1.8, -1.8, 0.2];

    function makeLabel(text, cls) {
      const div = document.createElement("div");
      div.className = cls;
      div.textContent = text;
      return new CSS2DObject(div);
    }

    const centerGeo = new THREE.SphereGeometry(0.62, 24, 24);
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xecefea, roughness: 0.4, metalness: 0.1 });
    const centerMesh = new THREE.Mesh(centerGeo, centerMat);
    scene.add(centerMesh);
    const centerLabel = makeLabel("TIAGO SCATOLINI", "sn-label sn-label--center");
    centerLabel.position.set(0, 1.25, 0);
    centerMesh.add(centerLabel);

    const lineGroup = new THREE.Group();
    scene.add(lineGroup);

    DATA.clusters.forEach((cluster, i) => {
      const theta = (2 * Math.PI * i) / n + 0.35;
      const r = hubRadii[i % hubRadii.length];
      const hubPos = new THREE.Vector3(r * Math.cos(theta), hubHeights[i % hubHeights.length], r * Math.sin(theta));

      const lineGeo = new THREE.BufferGeometry().setFromPoints([center, hubPos]);
      const lineMat = new THREE.LineBasicMaterial({ color: cluster.color, transparent: true, opacity: 0.55 });
      lineGroup.add(new THREE.Line(lineGeo, lineMat));

      const hubGeo = new THREE.SphereGeometry(0.4, 20, 20);
      const hubMat = new THREE.MeshStandardMaterial({
        color: cluster.color, roughness: 0.35, metalness: 0.15,
        emissive: cluster.color, emissiveIntensity: 0.25,
      });
      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      hubMesh.position.copy(hubPos);
      scene.add(hubMesh);

      const hubLabel = makeLabel(cluster.name, "sn-label sn-label--hub");
      hubLabel.element.style.color = `#${cluster.color.toString(16).padStart(6, "0")}`;
      hubLabel.position.set(0, 0.7, 0);
      hubMesh.add(hubLabel);

      const direction = hubPos.clone().normalize();
      const arbitrary = Math.abs(direction.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const perp1 = new THREE.Vector3().crossVectors(direction, arbitrary).normalize();
      const perp2 = new THREE.Vector3().crossVectors(direction, perp1).normalize();

      cluster.skills.forEach((skill) => {
        const spread = 2.6 * (0.5 + 0.5 * rand());
        const angle = rand() * Math.PI * 2;
        const outward = 2.4 + rand() * 1.5;
        const pos = hubPos.clone()
          .add(direction.clone().multiplyScalar(outward))
          .add(perp1.clone().multiplyScalar(Math.cos(angle) * spread))
          .add(perp2.clone().multiplyScalar(Math.sin(angle) * spread));

        const leafLineGeo = new THREE.BufferGeometry().setFromPoints([hubPos, pos]);
        const leafLineMat = new THREE.LineBasicMaterial({ color: cluster.color, transparent: true, opacity: 0.28 });
        lineGroup.add(new THREE.Line(leafLineGeo, leafLineMat));

        const leafGeo = new THREE.SphereGeometry(0.11, 12, 12);
        const leafMat = new THREE.MeshStandardMaterial({
          color: cluster.color, roughness: 0.5, metalness: 0.1,
          emissive: cluster.color, emissiveIntensity: 0.35,
        });
        const leafMesh = new THREE.Mesh(leafGeo, leafMat);
        leafMesh.position.copy(pos);
        scene.add(leafMesh);

        const leafLabel = makeLabel(skill, "sn-label sn-label--leaf");
        leafLabel.position.set(0, 0.2, 0);
        leafMesh.add(leafLabel);
      });
    });

    camera.position.set(0, 7.5, 23);

    // controles escutam no canvas WebGL, não no overlay de legendas
    // (o overlay tem pointer-events:none para não bloquear o arraste)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(center);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 10;
    controls.maxDistance = 40;
    controls.autoRotate = !prefersReduced;
    controls.autoRotateSpeed = 0.55;
    controls.addEventListener("start", () => { controls.autoRotate = false; container.style.cursor = "grabbing"; });
    controls.addEventListener("end", () => { container.style.cursor = "grab"; });
    controls.update();

    let stopped = false;
    const io = new IntersectionObserver((entries) => {
      stopped = !entries[0].isIntersecting;
    }, { threshold: 0.05 });
    io.observe(container);

    let revealed = false;
    function reveal() {
      if (revealed) return;
      revealed = true;
      const fallback = document.getElementById("sn-fallback-img");
      if (fallback) fallback.style.display = "none";
      container.appendChild(renderer.domElement);
      container.appendChild(labelRenderer.domElement);
    }

    function animate() {
      if (!stopped) {
        controls.update();
        renderer.render(scene, camera);
        labelRenderer.render(scene, camera);
        reveal();
      }
      requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(container);
    requestAnimationFrame(animate);
  } catch (err) {
    console.warn("Rede de competências: erro ao montar a cena 3D, mantendo a imagem estática.", err);
  }
}

function boot() {
  const el = document.getElementById("skills-network");
  if (el) initSkillsNetwork(el);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
