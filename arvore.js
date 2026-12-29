/*
 * Árvore genealógica: desenho e interação.
 * Os dados vêm de dados/pessoas.js (constantes RAIZ e PESSOAS). Este ficheiro não tem dados.
 *
 * Regras de navegação:
 *  - A "linha direta" é a raiz (RAIZ) e todos os seus antepassados.
 *  - Na linha direta, o "+" lateral mostra os irmãos e o "+" de cima mostra os pais
 *    (até aos avós os pais aparecem sempre).
 *  - Nas outras pessoas, o "+" de baixo mostra os filhos.
 *
 * Desenho: cada geração ocupa uma linha horizontal (raiz = 0, pai = -1, avós = -2, ...).
 * As posições calculam-se por blocos com contorno (extremos esquerdo e direito de cada
 * geração) que se encostam uns aos outros sem se sobreporem.
 */
(function () {
  "use strict";

  const CARTAO_L = 220;        // largura do cartão
  const CARTAO_A = 280;        // altura do cartão
  const ESPACO_X = 28;         // entre cartões vizinhos
  const ESPACO_CASAL = 18;     // entre os dois elementos de um casal
  const ESPACO_Y = 80;         // entre gerações (onde passam as linhas)
  const LINHA_A = CARTAO_A + ESPACO_Y;
  const MARGEM = 40;
  const GERACOES_FIXAS = 2;    // até aos avós os pais aparecem sempre

  /* ---------- Dados ---------- */

  const erros = [];
  const porId = new Map();
  const ordemFicheiro = new Map();
  PESSOAS.forEach((p, i) => {
    if (!p.id) { erros.push(`Há uma pessoa sem id (${p.nome || "sem nome"}).`); return; }
    if (porId.has(p.id)) erros.push(`O id "${p.id}" está repetido.`);
    porId.set(p.id, p);
    ordemFicheiro.set(p.id, i);
  });

  const paisDe = new Map();
  const filhosDe = new Map();
  for (const p of porId.values()) {
    const ps = (p.pais || []).filter(id => {
      if (porId.has(id)) return true;
      erros.push(`"${p.id}" tem como pai/mãe "${id}", que não existe.`);
      return false;
    });
    if (ps.length > 2) erros.push(`"${p.id}" tem mais de dois pais.`);
    paisDe.set(p.id, ps.slice(0, 2));
    for (const id of ps) {
      if (!filhosDe.has(id)) filhosDe.set(id, []);
      filhosDe.get(id).push(p.id);
    }
  }
  const filhos = id => filhosDe.get(id) || [];

  if (!porId.has(RAIZ)) erros.push(`A RAIZ "${RAIZ}" não existe na lista de pessoas.`);

  // Geração de cada pessoa relativamente à raiz.
  const geracao = new Map([[RAIZ, 0]]);
  for (const fila = [RAIZ]; fila.length;) {
    const id = fila.shift();
    const g = geracao.get(id);
    for (const p of paisDe.get(id) || []) if (!geracao.has(p)) { geracao.set(p, g - 1); fila.push(p); }
    for (const f of filhos(id)) if (!geracao.has(f)) { geracao.set(f, g + 1); fila.push(f); }
  }
  for (const id of porId.keys()) {
    if (!geracao.has(id)) erros.push(`"${id}" não está ligado(a) ao resto da árvore.`);
  }

  // Linha direta: a raiz e os seus antepassados.
  const linha = new Set();
  (function marca(id) {
    if (linha.has(id) || !porId.has(id)) return;
    linha.add(id);
    paisDe.get(id).forEach(marca);
  })(RAIZ);

  // Irmãos por ordem de nascimento; se faltar alguma data, fica a ordem do ficheiro.
  function ordenar(ids) {
    const nasc = id => porId.get(id).nascimento || "";
    const todasDatas = ids.every(id => /^\d{4}/.test(nasc(id)));
    return ids.slice().sort((a, b) => {
      if (todasDatas && nasc(a) !== nasc(b)) return nasc(a) < nasc(b) ? -1 : 1;
      return ordemFicheiro.get(a) - ordemFicheiro.get(b);
    });
  }

  function irmaosDe(id) {
    const s = new Set();
    for (const p of paisDe.get(id)) for (const f of filhos(p)) if (f !== id && !linha.has(f)) s.add(f);
    return [...s];
  }

  /* ---------- Estado (o que está aberto) ---------- */

  const estado = { irmaos: new Set(), filhos: new Set(), pais: new Set() };
  const paisFixos = id => geracao.get(id) > -GERACOES_FIXAS;

  function paisVisiveis(id) {
    if (!linha.has(id)) return [];
    return paisFixos(id) || estado.pais.has(id) ? paisDe.get(id) : [];
  }
  function irmaosVisiveis(id) {
    return estado.irmaos.has(id) && paisVisiveis(id).length ? ordenar(irmaosDe(id)) : [];
  }
  function filhosVisiveis(id) {
    return estado.filhos.has(id) ? ordenar(filhos(id)) : [];
  }

  /* ---------- Disposição ---------- */

  const novoBloco = () => ({ nos: new Map(), cont: new Map() });

  function estende(b, g, min, max) {
    const c = b.cont.get(g);
    if (!c) b.cont.set(g, { min, max });
    else { c.min = Math.min(c.min, min); c.max = Math.max(c.max, max); }
  }
  function poe(b, id, x) {
    b.nos.set(id, x);
    estende(b, geracao.get(id), x - CARTAO_L / 2, x + CARTAO_L / 2);
  }
  function desloca(b, dx) {
    for (const [id, x] of b.nos) b.nos.set(id, x + dx);
    for (const c of b.cont.values()) { c.min += dx; c.max += dx; }
  }
  function junta(a, b) {
    for (const [id, x] of b.nos) a.nos.set(id, x);
    for (const [g, c] of b.cont) estende(a, g, c.min, c.max);
  }
  // Quanto deslocar o bloco b para ficar encostado à direita do bloco a.
  function folga(a, b, espaco) {
    let dx = -Infinity;
    for (const [g, c] of b.cont) {
      const ca = a.cont.get(g);
      if (ca) dx = Math.max(dx, ca.max + espaco - c.min);
    }
    return dx === -Infinity ? 0 : dx;
  }
  function emFila(blocos) {
    const acc = blocos[0];
    for (const b of blocos.slice(1)) { desloca(b, folga(acc, b, ESPACO_X)); junta(acc, b); }
    return acc;
  }
  function centro(b, ids) {
    const xs = ids.map(id => b.nos.get(id));
    return (Math.min(...xs) + Math.max(...xs)) / 2;
  }

  // Uma pessoa e os descendentes que estão abertos.
  function desce(id) {
    const fs = filhosVisiveis(id);
    if (!fs.length) { const b = novoBloco(); poe(b, id, 0); return b; }
    const b = emFila(fs.map(desce));
    poe(b, id, centro(b, fs));
    return b;
  }

  const ladoIrmaos = new Map();   // de que lado do cartão fica o "+" dos irmãos

  function poePais(b, ps, c) {
    if (ps.length === 1) { poe(b, ps[0], c); return; }
    const d = (CARTAO_L + ESPACO_CASAL) / 2;
    poe(b, ps[0], c - d);
    poe(b, ps[1], c + d);
  }

  // Junta ao bloco b o que está acima de cada um dos pais (irmãos e antepassados deles).
  // O lado do pai fica à esquerda e o da mãe à direita; só se afasta para fora, nunca para dentro.
  function juntaAcima(b, ps, ladoSozinho) {
    ps.forEach((P, i) => {
      const lado = ps.length === 2 ? (i === 0 ? -1 : 1) : ladoSozinho;
      const s = acima(P, lado);
      desloca(s, b.nos.get(P));
      s.nos.delete(P);
      if (!s.nos.size) return;
      s.cont = new Map();
      for (const [id, x] of s.nos) estende(s, geracao.get(id), x - CARTAO_L / 2, x + CARTAO_L / 2);
      let dx = 0;
      for (const [g, c] of s.cont) {
        const cb = b.cont.get(g);
        if (!cb) continue;
        dx = lado < 0 ? Math.min(dx, cb.min - ESPACO_X - c.max) : Math.max(dx, cb.max + ESPACO_X - c.min);
      }
      desloca(s, dx);
      junta(b, s);
    });
  }

  // Bloco com X na posição 0, os irmãos de X (do lado indicado) e os antepassados de X.
  function acima(X, lado) {
    ladoIrmaos.set(X, lado);
    const b = novoBloco();
    poe(b, X, 0);
    const irm = irmaosVisiveis(X);
    if (irm.length) {
      const r = emFila(irm.map(desce));
      desloca(r, lado < 0 ? -folga(r, b, ESPACO_X) : folga(b, r, ESPACO_X));
      junta(b, r);
    }
    const ps = paisVisiveis(X);
    if (ps.length) {
      poePais(b, ps, centro(b, [...irm, X]));
      juntaAcima(b, ps, lado);
    }
    return b;
  }

  function dispoe() {
    ladoIrmaos.clear();
    let b = desce(RAIZ);
    let atual = RAIZ;
    // Sobe pela linha direta enquanto ela não se divide (só um dos pais na árvore),
    // com os irmãos por ordem de nascimento à volta de cada pessoa.
    for (;;) {
      ladoIrmaos.set(atual, 1);
      const ps = paisVisiveis(atual);
      if (!ps.length) return b;
      const grupo = ordenar([atual, ...irmaosVisiveis(atual)]);
      b = emFila(grupo.map(id => (id === atual ? b : desce(id))));
      poePais(b, ps, centro(b, grupo));
      if (ps.length === 1) { atual = ps[0]; continue; }
      // Primeiro casal da linha direta: daqui para cima, cada lado cresce para fora.
      juntaAcima(b, ps, 1);
      return b;
    }
  }

  /* ---------- Texto dos cartões ---------- */

  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
    "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function frase(verbo, s) {
    let m;
    if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) return `${verbo} a ${m[3]}/${m[2]}/${m[1]}`;
    if ((m = /^(\d{4})-(\d{2})$/.exec(s))) return `${verbo} em ${MESES[+m[2] - 1]} de ${m[1]}`;
    if ((m = /^--(\d{2})-(\d{2})$/.exec(s))) return `${verbo} a ${m[2]}/${m[1]} (ano por apurar)`;
    if (/^\d{4}$/.test(s)) return `${verbo} em ${s}`;
    return `${verbo}: ${s}`;   // texto livre, p. ex. "c. 1890"
  }

  function iniciais(nome) {
    const ps = (nome || "?").split(/\s+/).filter(w => !/^(da|de|do|das|dos|e)$/i.test(w));
    return ((ps[0] || "?")[0] + (ps.length > 1 ? ps[ps.length - 1][0] : "")).toUpperCase();
  }

  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function cartao(id) {
    const p = porId.get(id);
    const c = el("article", "cartao");
    if (linha.has(id)) c.classList.add("linha-direta");
    if (id === RAIZ) c.classList.add("raiz");
    c.dataset.id = id;

    const foto = el("div", "foto");
    const semFoto = () => { foto.replaceChildren(el("span", "iniciais", iniciais(p.nome))); };
    if (p.foto) {
      const img = el("img");
      img.src = p.foto;
      img.alt = p.nome || "";
      img.loading = "lazy";
      img.onerror = semFoto;
      foto.append(img);
    } else semFoto();
    c.append(foto, el("h2", p.nome ? "nome" : "nome falta", p.nome || "Nome por apurar"));
    if (p.alcunha) c.append(el("p", "alcunha", `«${p.alcunha}»`));

    const d = el("div", "dados");
    d.append(p.nascimento ? el("p", null, frase("Nasceu", p.nascimento))
                          : el("p", "falta", "Nascimento por apurar"));
    if (p.falecimento) {
      d.append(el("p", null, p.falecimento === "?" ? "Faleceu (data por apurar)" : frase("Faleceu", p.falecimento)));
    }
    d.append(p.naturalidade ? el("p", "naturalidade", `Natural de ${p.naturalidade}`)
                            : el("p", "falta", "Naturalidade por apurar"));
    if (p.relacao) d.append(el("p", "relacao", p.relacao));
    c.append(d);

    for (const bt of botoes(id)) {
      const b = el("button", `mais ${bt.pos}`, bt.aberto ? "−" : "+");
      const t = `${bt.aberto ? "Esconder" : "Mostrar"} ${bt.oque} de ${p.nome || id}`;
      b.type = "button";
      b.title = t;
      b.setAttribute("aria-label", t);
      b.setAttribute("aria-expanded", String(bt.aberto));
      b.addEventListener("click", () => { bt.alterna(); desenha(id); });
      c.append(b);
    }
    return c;
  }

  function alterna(conjunto, id) {
    if (conjunto.has(id)) conjunto.delete(id); else conjunto.add(id);
  }

  function botoes(id) {
    const r = [];
    if (linha.has(id)) {
      if (irmaosDe(id).length) {
        r.push({
          pos: ladoIrmaos.get(id) < 0 ? "esq" : "dir", oque: "irmãos", aberto: estado.irmaos.has(id),
          alterna: () => { alterna(estado.irmaos, id); if (estado.irmaos.has(id)) estado.pais.add(id); },
        });
      }
      if (!paisFixos(id) && paisDe.get(id).length) {
        r.push({ pos: "topo", oque: "pais", aberto: estado.pais.has(id), alterna: () => alterna(estado.pais, id) });
      }
    }
    if ((!linha.has(id) || id === RAIZ) && filhos(id).length) {
      r.push({ pos: "fundo", oque: "filhos", aberto: estado.filhos.has(id), alterna: () => alterna(estado.filhos, id) });
    }
    return r;
  }

  /* ---------- Desenho ---------- */

  const vista = document.getElementById("vista");
  const arvore = document.getElementById("arvore");
  let zoom = 1;

  function desenha(focoId) {
    const antes = focoId && arvore.querySelector(`[data-id="${CSS.escape(focoId)}"]`);
    const rectAntes = antes && antes.getBoundingClientRect();

    const pos = dispoe().nos;
    const ids = [...pos.keys()];
    const xs = ids.map(id => pos.get(id));
    const gs = ids.map(id => geracao.get(id));
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minG = Math.min(...gs), maxG = Math.max(...gs);
    const X = id => pos.get(id) - minX + MARGEM + CARTAO_L / 2;   // centro do cartão
    const Y = id => (geracao.get(id) - minG) * LINHA_A + MARGEM;  // topo do cartão
    const largura = maxX - minX + CARTAO_L + 2 * MARGEM;
    const altura = (maxG - minG) * LINHA_A + CARTAO_A + 2 * MARGEM;

    arvore.replaceChildren();
    arvore.style.width = `${largura}px`;
    arvore.style.height = `${altura}px`;
    arvore.append(linhas(ids, pos, X, Y, largura, altura));
    for (const id of ids) {
      const c = cartao(id);
      c.style.left = `${X(id) - CARTAO_L / 2}px`;
      c.style.top = `${Y(id)}px`;
      arvore.append(c);
    }

    if (rectAntes) {
      const depois = arvore.querySelector(`[data-id="${CSS.escape(focoId)}"]`).getBoundingClientRect();
      vista.scrollLeft += depois.left - rectAntes.left;
      vista.scrollTop += depois.top - rectAntes.top;
    }
    return { X, Y, largura, altura };
  }

  // Linhas: casal ligado ao meio, descida até uma barra e da barra a cada filho.
  function linhas(ids, pos, X, Y, largura, altura) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", largura);
    svg.setAttribute("height", altura);
    svg.setAttribute("aria-hidden", "true");

    const fams = new Map();
    for (const id of ids) {
      const ps = paisDe.get(id).filter(p => pos.has(p)).sort((a, b) => X(a) - X(b));
      if (!ps.length) continue;
      const k = ps.join("|");
      if (!fams.has(k)) fams.set(k, { pais: ps, filhos: [] });
      fams.get(k).filhos.push(id);
    }

    // Barras do mesmo intervalo entre gerações que se sobrepõem ficam a alturas diferentes.
    const barras = [...fams.values()].map(f => {
      const ax = f.pais.length === 2 ? (X(f.pais[0]) + X(f.pais[1])) / 2 : X(f.pais[0]);
      const fx = f.filhos.map(X);
      return { f, ax, min: Math.min(ax, ...fx), max: Math.max(ax, ...fx), g: geracao.get(f.filhos[0]) };
    });
    const porGeracao = new Map();
    for (const b of barras) {
      if (!porGeracao.has(b.g)) porGeracao.set(b.g, []);
      porGeracao.get(b.g).push(b);
    }
    for (const lista of porGeracao.values()) {
      lista.sort((a, b) => a.min - b.min);
      const fins = [];
      for (const b of lista) {
        let n = fins.findIndex(fim => fim + 12 < b.min);
        if (n < 0) { n = fins.length; fins.push(0); }
        fins[n] = b.max;
        b.nivel = n;
      }
      lista.forEach(b => { b.niveis = fins.length; });
    }

    let d = "";
    for (const b of barras) {
      const topoFilhos = Y(b.f.filhos[0]);
      const y = topoFilhos - ESPACO_Y + ESPACO_Y * (b.nivel + 1) / (b.niveis + 1);
      const [p1, p2] = b.f.pais;
      if (p2) {
        const yc = Y(p1) + CARTAO_A / 2;
        d += `M${X(p1) + CARTAO_L / 2},${yc}H${X(p2) - CARTAO_L / 2}M${b.ax},${yc}V${y}`;
      } else {
        d += `M${b.ax},${Y(p1) + CARTAO_A}V${y}`;
      }
      d += `M${b.min},${y}H${b.max}`;
      for (const f of b.f.filhos) d += `M${X(f)},${y}V${topoFilhos}`;
    }
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.append(path);
    return svg;
  }

  /* ---------- Controlos ---------- */

  function aplicaZoom(z) {
    const cx = (vista.scrollLeft + vista.clientWidth / 2) / zoom;
    const cy = (vista.scrollTop + vista.clientHeight / 2) / zoom;
    zoom = Math.min(1.5, Math.max(0.3, z));
    arvore.style.zoom = zoom;
    vista.scrollLeft = cx * zoom - vista.clientWidth / 2;
    vista.scrollTop = cy * zoom - vista.clientHeight / 2;
  }

  function expandirTudo() {
    for (const id of porId.keys()) {
      if (linha.has(id)) {
        if (irmaosDe(id).length) estado.irmaos.add(id);
        if (paisDe.get(id).length) estado.pais.add(id);
      }
      if ((!linha.has(id) || id === RAIZ) && filhos(id).length) estado.filhos.add(id);
    }
    desenha(RAIZ);
  }

  function recolherTudo() {
    estado.irmaos.clear(); estado.filhos.clear(); estado.pais.clear();
    desenha(RAIZ);
  }

  function centrarNaRaiz() {
    const c = arvore.querySelector(".raiz");
    if (!c) return;
    vista.scrollLeft = (c.offsetLeft + CARTAO_L / 2) * zoom - vista.clientWidth / 2;
    vista.scrollTop = (c.offsetTop + CARTAO_A / 2) * zoom - vista.clientHeight / 2;
  }

  document.documentElement.style.setProperty("--cartao-l", `${CARTAO_L}px`);
  document.documentElement.style.setProperty("--cartao-a", `${CARTAO_A}px`);

  if (erros.length) {
    const aviso = document.getElementById("erros");
    aviso.hidden = false;
    aviso.append(el("strong", null, "Há erros no ficheiro dados/pessoas.js:"));
    const ul = el("ul");
    erros.forEach(e => ul.append(el("li", null, e)));
    aviso.append(ul);
  }

  if (porId.has(RAIZ)) {
    if (location.hash === "#tudo") expandirTudo();
    const { altura } = desenha();
    // Começa com a árvore toda à vista na vertical, sem ficar demasiado pequena.
    aplicaZoom(Math.min(1, Math.max(0.75, (vista.clientHeight - 20) / altura)));
    centrarNaRaiz();
    // Na vertical, mostra o mais possível acima da raiz, com a raiz inteira à vista.
    const raiz = arvore.querySelector(".raiz");
    vista.scrollTop = Math.max(0, (raiz.offsetTop + CARTAO_A + MARGEM) * zoom - vista.clientHeight);
  }

  document.getElementById("mais-zoom").addEventListener("click", () => aplicaZoom(zoom * 1.2));
  document.getElementById("menos-zoom").addEventListener("click", () => aplicaZoom(zoom / 1.2));
  document.getElementById("expandir").addEventListener("click", expandirTudo);
  document.getElementById("recolher").addEventListener("click", recolherTudo);
  document.getElementById("centrar").addEventListener("click", centrarNaRaiz);

  window.Arvore = { estado, desenha, expandirTudo, recolherTudo, aplicaZoom };
})();
