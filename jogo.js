const $ = document.getElementById('tela');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sorteia = n => Math.floor(Math.random() * n);
const embaralha = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = sorteia(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const MASCARA = '<svg class="mascara" viewBox="0 0 120 90" aria-hidden="true"><path d="M60 14C38 2 14 6 4 18c0 34 14 58 34 58 12 0 15-14 22-14s10 14 22 14c20 0 34-24 34-58C106 6 82 2 60 14z" fill="#ffd45c"/><ellipse cx="35" cy="38" rx="15" ry="10" fill="#2b1a55" transform="rotate(12 35 38)"/><ellipse cx="85" cy="38" rx="15" ry="10" fill="#2b1a55" transform="rotate(-12 85 38)"/><circle cx="40" cy="36" r="3" fill="#fff"/><circle cx="90" cy="36" r="3" fill="#fff"/><path d="M50 20l10 8 10-8" stroke="#ff5d73" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
const ICONES = { 'Comidas':'🍕', 'Animais':'🦁', 'Lugares':'🏖️', 'Profissões':'🧑‍🚒', 'Objetos':'🎸', 'Bíblia':'📖', 'Kids':'🎈', 'Mundo e Viagens':'🌍', 'Filmes e TV':'🎬', 'Material Escolar':'✏️', 'Corpo e Saúde':'❤️', 'Da família':'🏠' };

let s = { nomes: ['', '', ''], cats: ['Comidas', 'Animais', 'Lugares'], imp: 1, dica: true, min: 3, minhas: '', pontos: {}, usadas: [] };
try { Object.assign(s, JSON.parse(localStorage.getItem('qtb') || '{}')); } catch (e) {}
const salva = () => { try { localStorage.setItem('qtb', JSON.stringify(s)); } catch (e) {} };

let r, relogio;
function tela(html) { clearInterval(relogio); $.innerHTML = html; scrollTo(0, 0); }
function on(sel, fn) { $.querySelectorAll(sel).forEach(el => el.onclick = () => fn(el)); }
const minhasPalavras = () => s.minhas.split(/[,\n]/).map(p => p.trim()).filter(Boolean);
const categorias = () => ({ ...PALAVRAS, ...(minhasPalavras().length ? { 'Da família': minhasPalavras() } : {}) });
const maxImp = n => Math.max(1, n - 2) // sempre sobram ao menos 2 que sabem a palavra;

function inicio(aviso = '') {
  const todas = categorias();
  s.imp = Math.min(s.imp, maxImp(s.nomes.length));
  tela(`${MASCARA}<h1>Quem Tá<br>Blefando?</h1><p>Um celular, a família toda.</p>
  <div class="c"><h3>Jogadores (${s.nomes.length})</h3>
  ${s.nomes.map((n, i) => `<div class="r"><input data-i="${i}" maxlength="16" placeholder="Jogador ${i + 1}" value="${esc(n)}">${s.nomes.length > 3 ? `<button data-rem="${i}" aria-label="Remover">✕</button>` : ''}</div>`).join('')}
  <button id="mais" ${s.nomes.length >= 20 ? 'disabled' : ''}>+ Adicionar</button></div>
  <div class="c"><h3>Categorias</h3><div class="cats">${Object.keys(todas).map(c => `<button data-cat="${c}" class="${s.cats.includes(c) ? 'on' : ''}">${ICONES[c]} ${c}</button>`).join('')}</div></div>
  <div class="c"><h3>Impostores</h3><div class="l">${Array.from({ length: Math.max(2, maxImp(s.nomes.length)) }, (_, i) => `<button data-imp="${i + 1}" class="${s.imp === i + 1 ? 'on' : ''}" ${i + 1 > maxImp(s.nomes.length) ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div>${s.nomes.length < 4 ? '<p>Adicione o 4º jogador para liberar 2 impostores.</p>' : ''}
  <label>Impostor vê a categoria como dica<input type="checkbox" id="dica" ${s.dica ? 'checked' : ''}></label>
  <label>Tempo de conversa<select id="min" style="width:auto">${[0, 2, 3, 5, 8].map(m => `<option value="${m}" ${s.min === m ? 'selected' : ''}>${m ? m + ' min' : 'Sem tempo'}</option>`).join('')}</select></label></div>
  <div class="c"><h3>Palavras da família</h3><textarea id="minhas" rows="3" placeholder="Separe por vírgula. Ex.: Sítio da vovó, Bolo da tia">${esc(s.minhas)}</textarea></div>
  <p style="color:var(--coral)">${esc(aviso)}</p><button class="go" id="jogar">Começar</button>
  <button id="zera">Zerar placar</button>`);
  $.querySelectorAll('input[data-i]').forEach(el => el.oninput = () => { s.nomes[el.dataset.i] = el.value; salva(); });
  const refaz = () => { const y = scrollY; inicio(); scrollTo(0, y); };
  on('[data-rem]', el => { s.nomes.splice(+el.dataset.rem, 1); salva(); refaz(); });
  on('#mais', () => { s.nomes.push(''); salva(); refaz(); });
  on('[data-cat]', el => { const c = el.dataset.cat; s.cats = s.cats.includes(c) ? s.cats.filter(x => x !== c) : [...s.cats, c]; salva(); refaz(); });
  on('[data-imp]', el => { s.imp = +el.dataset.imp; salva(); refaz(); });
  document.getElementById('dica').onchange = e => { s.dica = e.target.checked; salva(); };
  document.getElementById('min').onchange = e => { s.min = +e.target.value; salva(); };
  document.getElementById('minhas').onchange = e => { s.minhas = e.target.value; salva(); refaz(); };
  on('#zera', () => { if (confirm('Zerar o placar?')) { s.pontos = {}; salva(); inicio('Placar zerado.'); } });
  on('#jogar', comeca);
}

function comeca() {
  s.minhas = document.getElementById('minhas')?.value ?? s.minhas;
  const nomes = s.nomes.map((n, i) => n.trim() || `Jogador ${i + 1}`);
  if (new Set(nomes.map(n => n.toLowerCase())).size < nomes.length) return inicio('Há nomes repetidos.');
  const todas = categorias();
  let banco = s.cats.filter(c => todas[c]).flatMap(c => todas[c].map(p => [c, p]));
  if (!banco.length) return inicio('Escolha pelo menos uma categoria.');
  let livres = banco.filter(([, p]) => !s.usadas.includes(p));
  if (!livres.length) { s.usadas = []; livres = banco; }
  const [cat, palavra] = livres[sorteia(livres.length)];
  s.usadas.push(palavra); salva();
  r = { nomes, cat, palavra, imp: embaralha(nomes).slice(0, s.imp), primeiro: nomes[sorteia(nomes.length)] };
  passa(0);
}

function passa(i) {
  if (i >= r.nomes.length) return conversa();
  const nome = r.nomes[i];
  tela(`<p>Passe o celular para</p><h1>${esc(nome)}</h1><div class="secreto">${MASCARA}<p>Só ${esc(nome)} pode olhar.</p></div><button class="go" id="ver">Ver meu segredo</button><button id="sair">Cancelar rodada</button>`);
  on('#sair', () => inicio());
  on('#ver', () => {
    const blefa = r.imp.includes(nome);
    tela(`<h2>${esc(nome)}</h2><div class="secreto">${blefa
      ? `<div class="palavra" style="color:var(--coral)">Você blefa!</div><p>Finja que sabe a palavra.${s.dica ? `<br>Dica: <b>${esc(r.cat)}</b>` : ''}</p>`
      : `<p>A palavra é</p><div class="palavra">${esc(r.palavra)}</div><p>${esc(r.cat)}</p>`}</div><button class="go" id="ok">Esconder e passar</button>`);
    on('#ok', () => passa(i + 1));
  });
}

function conversa() {
  tela(`<h2>Hora das dicas</h2><div class="comeca"><span>Quem começa é</span><strong>${esc(r.primeiro)}</strong></div><p>Cada um fala uma palavra ligada ao segredo, depois conversem.</p>
  ${s.min ? '<div class="relogio" id="t"></div>' : ''}<button class="go" id="votar">Votar</button>`);
  on('#votar', () => vota());
  if (!s.min) return;
  const fim = Date.now() + s.min * 60000;
  const t = document.getElementById('t');
  const tic = () => {
    const f = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
    t.textContent = f ? `${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}` : 'Tempo!';
    if (!f) { clearInterval(relogio); navigator.vibrate?.(600); }
  };
  tic(); relogio = setInterval(tic, 250);
}

function vota() {
  const sel = new Set(), n = r.imp.length;
  tela(`<h2>Votação</h2><p>Contem até 3, apontem e marquem ${n > 1 ? `os ${n} mais votados` : 'o mais votado'}.</p>
  <div class="c"><div class="l">${r.nomes.map((x, i) => `<button data-v="${i}">${esc(x)}</button>`).join('')}</div></div><button class="go" id="rev" disabled>Revelar</button>`);
  const rev = document.getElementById('rev');
  on('[data-v]', el => {
    const x = r.nomes[el.dataset.v];
    if (sel.has(x)) sel.delete(x); else if (sel.size < n) sel.add(x); else return;
    el.classList.toggle('on');
    rev.disabled = sel.size !== n;
  });
  on('#rev', () => revela([...sel]));
}

function revela(votados) {
  const pegos = votados.filter(x => r.imp.includes(x));
  const todos = pegos.length === r.imp.length;
  tela(`<h2>${todos ? 'Pegaram!' : pegos.length ? 'Pegaram só uma parte!' : 'O blefe funcionou!'}</h2><div class="secreto"><p>Quem blefava</p><div class="palavra">${r.imp.map(esc).join(', ')}</div></div>
  ${pegos.length ? `<p>Última chance: quem foi pego diz em voz alta qual era a palavra. Acertou?</p><button class="go" id="sim">Acertou a palavra</button><button class="go" id="nao">Errou</button>` : '<button class="go" id="nao">Ver a palavra</button>'}`);
  on('#sim', () => placar(pegos, true));
  on('#nao', () => placar(pegos, false));
}

// Impostor solto: 2 pontos. Pego que acerta a palavra: 1. Os demais: 1 cada se o pego errar.
function placar(pegos, acertou) {
  const soma = (n, v) => s.pontos[n] = (s.pontos[n] || 0) + v;
  r.imp.forEach(n => { if (!pegos.includes(n)) soma(n, 2); else if (acertou) soma(n, 1); });
  if (pegos.length && !acertou) r.nomes.filter(n => !r.imp.includes(n)).forEach(n => soma(n, 1));
  salva();
  const lista = r.nomes.map(n => [n, s.pontos[n] || 0]).sort((a, b) => b[1] - a[1]);
  tela(`<p>A palavra era</p><h1>${esc(r.palavra)}</h1><div class="c"><h3>Placar</h3>${lista.map(([n, p]) => `<div class="r" style="justify-content:space-between"><span>${esc(n)}</span><b>${p}</b></div>`).join('')}</div>
  <button class="go" id="outra">Jogar outra</button><button id="menu">Mudar jogadores ou regras</button>`);
  on('#outra', comeca);
  on('#menu', () => inicio());
}

inicio();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
