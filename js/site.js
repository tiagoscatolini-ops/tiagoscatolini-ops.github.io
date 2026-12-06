/* Lógica do site: mapa, apresentação de fotos e linha do tempo. */
(function () {
'use strict';
const { Base, mount } = window.SiteRuntime;
class Component extends Base {
  componentDidMount() { this.timer = setInterval(() => this.setState({ slide: ((this.state.slide || 0) + 1) % 4 }), 4200); }
  tog(id) {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    const v = document.getElementById(id), b = document.getElementById(id + 'b'), bar = document.getElementById(id + 'bar');
    if (!v) return;
    v.ontimeupdate = () => { if (bar && v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; };
    v.onended = () => { v.__want = false; if (b) b.style.opacity = '1'; };
    v.onpause = () => { if (v.__want && v.__tries < 4 && !v.ended) { v.__tries++; setTimeout(() => { const q = v.play(); q && q.catch && q.catch(() => {}); }, 60); } };
    if (v.paused) { v.muted = true; v.__want = true; v.__tries = 0; const pr = v.play(); if (b) b.style.opacity = '0'; if (pr && pr.catch) pr.catch(() => { if (b) b.style.opacity = '1'; }); }
    else { v.__want = false; v.pause(); if (b) b.style.opacity = '1'; }
  }
  componentWillUnmount() { clearInterval(this.timer);  }
  constructor(props) { super(props); this.state = { slide: 0, picked: 'xingu', videoOpen: false, chapter: 'todos', cx: -54, cy: 14, z: 1, drag: null }; }
  renderVals() {
    const S = 41;
    const C = { campo: { color: '#5FD4B9', label: 'CAP. 1 · O CAMPO' }, decisao: { color: '#8CB4F0', label: 'CAP. 2 · A DECISÃO' }, sala: { color: '#F2B45A', label: 'CAP. 3 · A SALA DE AULA' } };
    const pts = [
      { id: 'xingu', photo: 'assets/equipe-anotacoes.jpg', alt: 'Pesquisadores fazendo anotações dentro de uma caverna', credit: 'Foto: Adriano Gambarini', lon: -52.1, lat: -3.1, ch: 'campo', short: 'Xingu, PA', name: 'Altamira e Vitória do Xingu, PA', year: '2009', detail: 'Holótipos de Charinus bichuetteae e Brasineura troglophilica, coletados no levantamento bioespeleológico da UHE Belo Monte.' },
      { id: 'igatu', photo: 'assets/caverna-luz.jpg', alt: 'Feixe de luz sobre lago azul em caverna da Chapada Diamantina', credit: 'Chapada Diamantina · Foto: Adriano Gambarini', lon: -41.31, lat: -12.88, ch: 'campo', short: 'Igatu, BA', name: 'Igatu, Chapada Diamantina, BA', year: '2007', detail: 'Parátipos de Glaphyropoma spinosum, o primeiro bagre troglomórfico da subfamília Copionodontinae.' },
      { id: 'desiderio', photo: 'assets/sao-desiderio.jpg', alt: 'Tiago e dois colegas cobertos de terra dentro de uma caverna', credit: 'São Desidério, BA', lon: -44.99, lat: -12.37, ch: 'campo', short: 'São Desidério, BA', name: 'São Desidério, BA', year: '2008', detail: 'Levantamento bioespeleológico da BR-135 e registro de pseudoescorpião na Lapa da Manga I.' },
      { id: 'vazante', photo: 'assets/vazante.jpg', alt: 'Tiago de macacão vermelho anotando dados dentro de uma caverna', credit: 'Foto: Adriano Gambarini', lon: -46.9, lat: -17.99, ch: 'campo', short: 'Vazante, MG', name: 'Vazante, MG', year: '2008', detail: 'Holótipo de Poecilocricus vazante, coletado em uma caverna de mineração.' },
      { id: 'petar', photo: 'assets/cachoeira.jpg', alt: 'Tiago descendo uma cachoeira subterrânea', credit: 'PETAR · Foto: Adriano Gambarini', lon: -48.6, lat: -24.5, ch: 'decisao', short: 'PETAR, SP', name: 'PETAR, Iporanga, SP', year: '2009', detail: 'Plano de Manejo do PETAR e do mosaico de unidades de conservação de Jacupiranga, com o Instituto Ekos Brasil.' },
      { id: 'gandarela', photo: '', alt: '', credit: '', lon: -43.67, lat: -20.1, ch: 'decisao', short: 'Serra do Gandarela, MG', name: 'Serra do Gandarela, MG', year: '2013–2015', detail: 'Objeto do mestrado em Ciência Política: o licenciamento da mineração numa das últimas serras preservadas do Quadrilátero Ferrífero.' },
      { id: 'paraitinga', photo: 'assets/paraitinga.jpg', alt: 'Tiago e Vanderson Virgílio na pré-campanha de 2020', credit: 'Pré-candidatura de 2020', lon: -45.31, lat: -23.22, ch: 'decisao', short: 'São Luiz do Paraitinga, SP', name: 'São Luiz do Paraitinga, SP', year: '2020', detail: 'Candidatura a vice-prefeito.' },
      { id: 'saocarlos', photo: 'assets/les-equipe.jpg', alt: 'Equipe de campo de capacete, com equipamento de espeleologia', credit: 'Equipe do LES/UFSCar em campo', lon: -47.89, lat: -22.0, ch: 'sala', short: 'São Carlos, SP', name: 'São Carlos, SP', year: '2008–2015', detail: 'UFSCar, da Biologia ao mestrado, e quatro anos como professor, do ensino fundamental II ao cursinho.' },
      { id: 'ubatuba', photo: 'assets/limpeza-ubatuba.jpg', alt: 'Voluntários recolhendo sacos de lixo na orla de Ubatuba', credit: 'Foto: Divulgação/Caiçara Criativo, via g1', lon: -45.07, lat: -23.43, ch: 'sala', short: 'Ubatuba, SP', name: 'Ubatuba, SP', year: '2015–2016', detail: 'Coordenação de educação no Aquário de Ubatuba e a maior ação de limpeza de praias da cidade: mais de 600 pessoas e mais de 3 toneladas de resíduos.' },
      { id: 'saopaulo', photo: 'assets/bett-aquario.jpg', alt: 'Palco do Espaço Aquário na Bett Brasil', credit: 'Bett Brasil · Espaço Aquário', lon: -46.63, lat: -23.55, ch: 'sala', short: 'São Paulo, SP', name: 'São Paulo, SP', year: '2025–2026', detail: 'Palestras na Bett Brasil: Bett Talks 2025 e Espaço Aquário 2026.' },
      { id: 'fortaleza', photo: 'assets/time-atlantico.jpg', alt: 'Time do Instituto Atlântico', credit: 'Time do Instituto Atlântico', lon: -38.52, lat: -3.73, ch: 'sala', short: 'Fortaleza, CE', name: 'Instituto Atlântico, Fortaleza, CE', year: '2023–hoje', detail: 'Coordenação educacional e da pós em Transformação Digital e IA; prata no Prêmio Nacional de Gestão Educacional.' }
    ];
    const { cx, cy, z, picked, chapter } = this.state;
    const w = S / z, minx = cx - w / 2, miny = cy - w / 2;
    const fmt = (v, pos, neg) => Math.abs(v).toFixed(2) + '°' + (v < 0 ? neg : pos);
    const mapPoints = pts.map((p) => {
      const left = (p.lon - minx) / w * 100, top = (-p.lat - miny) / w * 100;
      const on = p.id === picked, col = C[p.ch].color;
      const inChapter = chapter === 'todos' || chapter === p.ch;
      return { ...p,
        visible: inChapter && left > -2 && left < 102 && top > -2 && top < 102,
        l: left, t: top, pos: '',
        dot: on ? 'width:20px;height:20px;border-radius:50%;background:' + col + ';box-shadow:0 0 0 7px rgba(236,239,234,.12)' : 'width:12px;height:12px;border-radius:50%;background:#0B0E0D;border:2px solid ' + col,
        pick: () => this.setState({ picked: p.id }) };
    });
    for (let a = 0; a < mapPoints.length; a++) { for (let b = a + 1; b < mapPoints.length; b++) { const P = mapPoints[a], Q = mapPoints[b]; if (!P.visible || !Q.visible) continue; let dx = Q.l - P.l, dy = Q.t - P.t, dd = Math.hypot(dx, dy); const minD = 4.2; if (dd < minD) { if (dd < 0.01) { dx = 1; dy = 0; dd = 1; } const k = (minD - dd) / 2 / dd; P.l -= dx * k; P.t -= dy * k; Q.l += dx * k; Q.t += dy * k; } } }
    mapPoints.forEach((p) => { p.pos = 'left:' + p.l + '%;top:' + p.t + '%'; });
    const s = pts.find((p) => p.id === picked) || pts[0];
    const sp = mapPoints.find((p) => p.id === s.id);
    const sel = { ...s, hasPhoto: !!s.photo, noPhoto: !s.photo, color: C[s.ch].color, chapterLabel: C[s.ch].label, coord: fmt(s.lat, 'N', 'S') + '  ' + fmt(s.lon, 'L', 'O') };
    const outline = [[-51.6,4.4],[-50,1.8],[-50.3,0.3],[-48.5,-1.4],[-47.9,-0.6],[-46,-1.1],[-44.3,-2.5],[-42,-2.8],[-39.9,-2.9],[-38.5,-3.7],[-37.2,-4.9],[-35.2,-5.8],[-34.8,-7.1],[-34.9,-8.1],[-35.7,-9.6],[-37,-11],[-38.5,-13],[-39,-14.8],[-39.1,-16.4],[-39.7,-19],[-40.3,-20.3],[-41,-21.9],[-42,-22.9],[-43.2,-23],[-44.7,-23.3],[-45.4,-23.8],[-46.3,-24],[-47.9,-25],[-48.5,-25.9],[-48.6,-27.6],[-48.8,-28.6],[-50,-29.8],[-51.2,-31.5],[-52.1,-32.2],[-53.4,-33.7],[-53.4,-32.6],[-55.5,-30.9],[-57.6,-30.2],[-56,-28.7],[-55,-27.6],[-53.8,-27.1],[-53.6,-26.2],[-54.6,-25.6],[-54.3,-24.1],[-55.4,-23.9],[-55.7,-22.6],[-57.8,-22.1],[-58,-20.2],[-57.65,-19],[-58.4,-17.2],[-60.2,-16.3],[-60.2,-13.8],[-61.9,-13.5],[-63,-12.6],[-64.4,-12.4],[-65.3,-10.9],[-66.6,-9.9],[-69.6,-10.9],[-70.6,-9.5],[-72.2,-10],[-73.2,-9.4],[-74,-7.5],[-73,-5.5],[-72,-4.8],[-70,-4.2],[-69.4,-1.2],[-69.8,0.6],[-67.8,1.8],[-66.9,1.2],[-65.4,0.9],[-64,1.9],[-63.4,2.2],[-64,3.9],[-62.8,3.9],[-61.4,4.4],[-60.7,5.2],[-60,4.5],[-59.6,3.4],[-59.9,2.6],[-59.6,1.6],[-58.3,1.5],[-56.5,1.9],[-55,2.4],[-54,2.2],[-52.9,2.2]].map((q) => q[0] + ',' + (-q[1])).join(' ');
    const clamp = (v) => Math.max(1, Math.min(16, v));
    const chapters = [['todos', 'Todos os capítulos', '#ECEFEA'], ['campo', 'O campo', '#5FD4B9'], ['decisao', 'A decisão', '#8CB4F0'], ['sala', 'A sala de aula', '#F2B45A']];
    const filters = chapters.map((c) => ({ label: c[1], pick: () => this.setState({ chapter: c[0] }),
      style: chapter === c[0] ? 'background:' + c[2] + ';color:#0B0E0D;border:1px solid ' + c[2] + ';font-weight:600' : 'background:transparent;color:#C4CBC5;border:1px solid #2A3631' }));
    const views = [['Brasil', -54, 14, 1], ['Xingu', -52.1, 3.1, 8], ['Chapada Diamantina', -43, 12.6, 6], ['Minas Gerais', -45.3, 19, 5], ['Litoral de SP', -46.4, 23.3, 8], ['Fortaleza', -38.5, 3.7, 8]];
    const presets = views.map((v) => ({ label: v[0], go: () => this.setState({ cx: v[1], cy: v[2], z: v[3] }) }));
    const visibleSel = sp && sp.visible;
    const labelStyle = visibleSel ? 'position:absolute;left:' + sp.pos.split(';')[0].slice(5) + ';top:' + sp.pos.split(';')[1].slice(4) + ';transform:translate(16px,-50%);pointer-events:none;font-size:12px;color:#ECEFEA;background:rgba(11,14,13,.85);border:1px solid #2A3631;border-radius:6px;padding:4px 8px;white-space:nowrap' : 'display:none';
    const timeline = [
      { when: '2007–2011', title: 'Cavernas do Brasil', text: 'Coletas na Bahia, em Minas Gerais e no Pará com o LES/UFSCar.', color: '#5FD4B9' },
      { when: '2008–2012', title: 'Biologia na UFSCar', text: 'Bacharelado em Ciências Biológicas.', color: '#5FD4B9' },
      { when: '2009–2011', title: 'Consultoria ambiental', text: 'UHE Belo Monte, Plano de Manejo do PETAR, Spelayon.', color: '#8CB4F0' },
      { when: '2012–2015', title: 'Professor', text: 'Quatro anos em escola particular, do fundamental II ao cursinho.', color: '#F2B45A' },
      { when: '2013–2015', title: 'Mestrado em Ciência Política', text: 'Licenciamento da mineração na Serra do Gandarela.', color: '#8CB4F0' },
      { when: '2015–2016', title: 'Aquário de Ubatuba', text: 'Coordenação de educação e a maior limpeza de praias da cidade.', color: '#F2B45A' },
      { when: '2021–2024', title: 'Pós em Medicina', text: 'Gestor de pós-graduação e facilitador na Inspirali.', color: '#F2B45A' },
      { when: '2023–hoje', title: 'Instituto Atlântico', text: 'Coordenador educacional; prata no PNGE.', color: '#F2B45A' },
      { when: '2025–2026', title: 'Dados, IA e Bett Brasil', text: 'Especialização em Ciência de Dados e IA; pós em Transformação Digital e IA.', color: '#F2B45A' }
    ];
    const SL = [
      { src: 'assets/tiago-agua.jpg', alt: 'Tiago com água pela cintura dentro de uma caverna, anotando dados', role: 'CIENTISTA BIOLÓGICO', where: 'Em campo, cavernas do Brasil', credit: 'Foto: Adriano Gambarini', color: '#5FD4B9' },
      { src: 'assets/paraitinga.jpg', alt: 'Tiago na pré-campanha de 2020 em São Luiz do Paraitinga', role: 'CIENTISTA POLÍTICO', where: 'Da pesquisa sobre licenciamento à vida pública', credit: 'São Luiz do Paraitinga, 2020', color: '#8CB4F0' },
      { src: 'assets/forum-gestores.jpg', alt: 'Tiago no palco do Fórum de Gestores', role: 'EDUCADOR', where: 'Gestão educacional com escuta e dados', credit: 'Fórum de Gestores', color: '#F2B45A' },
      { src: 'assets/bett-aquario.jpg', alt: 'Palco do Espaço Aquário na Bett Brasil 2026', role: 'CIENTISTA DE DADOS', where: 'IA e educação na Bett Brasil', credit: 'Bett Brasil 2026', color: '#F2B45A' }
    ];
    const cur = this.state.slide || 0;
    const slides = SL.map((x, i) => ({ ...x, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .9s ease;opacity:' + (i === cur ? 1 : 0), dot: i === cur ? 'width:20px;height:8px;border-radius:4px;background:' + x.color : 'width:8px;height:8px;border-radius:4px;background:#56625B', go: () => { clearInterval(this.timer); this.setState({ slide: i }); } }));
    return {
      slides, slide: SL[cur],
      mapPoints, sel, outline, filters, presets, timeline, labelStyle, showLabel: !!visibleSel,
      viewBox: minx + ' ' + miny + ' ' + w + ' ' + w,
      selCardStyle: 'border-color:' + sel.color,
      zoomIn: () => this.setState({ z: clamp(this.state.z * 1.5) }),
      zoomOut: () => this.setState({ z: clamp(this.state.z / 1.5) }),
      wheel: (e) => { const f = e.deltaY < 0 ? 1.2 : 1 / 1.2; this.setState({ z: clamp(this.state.z * f) }); },
      panStart: (e) => { if (e.target.closest && e.target.closest('button')) return; this.setState({ drag: { x: e.clientX, y: e.clientY, cx: this.state.cx, cy: this.state.cy } }); },
      panMove: (e) => { const d = this.state.drag; if (!d) return; const r = e.currentTarget.getBoundingClientRect(); const ww = S / this.state.z; this.setState({ cx: d.cx - (e.clientX - d.x) / r.width * ww, cy: d.cy - (e.clientY - d.y) / r.height * ww }); },
      panEnd: () => { if (this.state.drag) this.setState({ drag: null }); },
      videoOpen: this.state.videoOpen, vhToggle: () => this.tog('vh'), vcToggle: () => this.tog('vc'), vsrc: this.state.vsrc || 'assets/bett-talks-2025.webm', toggleVideo: () => { clearInterval(this.timer); this.timer = null; this.setState({ videoOpen: !this.state.videoOpen }); }, stopSlides: () => { if (this.timer) { clearInterval(this.timer); this.timer = null; } }
    };
  }
}

mount(Component, document.getElementById('app'), document.getElementById('tpl'));
})();
