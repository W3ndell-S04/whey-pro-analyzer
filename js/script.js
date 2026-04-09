/**
 * WHEY PRO ANALYZER - Logic, UX & PWA
 * Features: Real-time calculation, Haptic feedback, LocalStorage History,
 *           WhatsApp Sharing, Service Worker, A2HS Install Prompt
 */

// ─── Service Worker Registration ─────────────────────────────────────────────
let swRegistration = null;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      swRegistration = await navigator.serviceWorker.register('/sw.js');
      console.log('[App] Service Worker registrado:', swRegistration.scope);

      // Detecta nova versão disponível
      swRegistration.addEventListener('updatefound', () => {
        const newWorker = swRegistration.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateBanner();
          }
        });
      });
    } catch (err) {
      console.warn('[App] SW falhou:', err);
    }
  });
}

function showUpdateBanner() {
  const banner = document.getElementById('updateBanner');
  if (banner) {
    banner.classList.add('visible');
    banner.addEventListener('click', () => {
      if (swRegistration?.waiting) {
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      window.location.reload();
    });
  }
}

// ─── Offline / Online Detection ───────────────────────────────────────────────
function atualizarStatusOnline() {
  const banner = document.getElementById('offlineBanner');
  if (!banner) return;
  if (!navigator.onLine) {
    banner.classList.add('visible');
  } else {
    banner.classList.remove('visible');
  }
}

window.addEventListener('online', atualizarStatusOnline);
window.addEventListener('offline', atualizarStatusOnline);
window.addEventListener('DOMContentLoaded', atualizarStatusOnline);

// ─── A2HS (Add to Home Screen) ────────────────────────────────────────────────
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const banner = document.getElementById('installBanner');
  if (banner) banner.classList.add('visible');
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  const banner = document.getElementById('installBanner');
  if (banner) banner.classList.remove('visible');
  console.log('[App] PWA instalado com sucesso!');
});

document.addEventListener('DOMContentLoaded', () => {
  const btnInstall = document.getElementById('btnInstall');
  const btnDismiss = document.getElementById('btnDismissInstall');

  if (btnInstall) {
    btnInstall.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('[App] Resposta do usuário:', outcome);
      deferredPrompt = null;
      document.getElementById('installBanner').classList.remove('visible');
    });
  }

  if (btnDismiss) {
    btnDismiss.addEventListener('click', () => {
      document.getElementById('installBanner').classList.remove('visible');
    });
  }
});

// ─── App Logic ────────────────────────────────────────────────────────────────
const inputsIds = ['marcaWhey', 'dose', 'proteina', 'preco', 'pesoTotal', 'aminoacidos', 'tipoWhey'];
const historicoLimite = 5;
let timeoutCalculo;

inputsIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', acionarCalculoComDelay);
});

function vibrar(ms = 10) {
    if (navigator.vibrate) navigator.vibrate(ms);
}

function acionarCalculoComDelay() {
    const d = document.getElementById('dose').value;
    const p = document.getElementById('proteina').value;
    const resDiv = document.getElementById('resultado');

    if (!d || !p) {
        resDiv.classList.add('hidden');
        return;
    }

    resDiv.classList.remove('hidden');
    vibrar(5);
    
    clearTimeout(timeoutCalculo);
    timeoutCalculo = setTimeout(calcular, 300);
}

function mostrarSkeletons(show) {
    const skeletons = document.querySelectorAll('.skeleton-circle, .skeleton-text');
    const conteudos = [
        document.getElementById('graficoCircular'),
        document.getElementById('feedbackTexto'),
        document.getElementById('wrapperCusto')
    ];

    skeletons.forEach(s => s.style.display = show ? 'block' : 'none');
    conteudos.forEach(c => {
        if (c) {
            if (show) c.classList.add('hidden');
            else c.classList.remove('hidden');
        }
    });
}

function calcular() {
    const d = parseFloat(document.getElementById('dose').value) || 0;
    const p = parseFloat(document.getElementById('proteina').value) || 0;
    const preco = parseFloat(document.getElementById('preco').value) || 0;
    const pesoT = parseFloat(document.getElementById('pesoTotal').value) || 0;
    const amino = parseFloat(document.getElementById('aminoacidos').value) || 0;
    const tipo = document.getElementById('tipoWhey').value;

    if (d <= 0 || p <= 0) return;

    mostrarSkeletons(true);

    setTimeout(() => {
        const pureza = (p / d) * 100;
        
        let custoTexto = "---";
        if (preco > 0 && pesoT > 0) {
            const proteinaTotalNoPote = (pesoT / d) * p;
            custoTexto = `R$ ${(preco / proteinaTotalNoPote).toFixed(2)}`;
        }

        const temSpiking = amino > (p * 0.25);

        mostrarSkeletons(false);
        atualizarVisualizacao(pureza, custoTexto, temSpiking, tipo);
    }, 150);
}

function atualizarVisualizacao(pureza, custo, spiking, tipo) {
    const grafico = document.getElementById('graficoCircular');
    const valorP = document.getElementById('valorPercentual');
    const feedT = document.getElementById('feedbackTexto');
    const alertaA = document.getElementById('alertaAmino');
    const valorC = document.getElementById('valorCusto');

    const purezaVisual = Math.min(pureza, 100);
    valorP.innerText = `${pureza.toFixed(1)}%`;
    if (valorC) valorC.innerText = custo;

    let cor, texto;
    const regras = {
        concentrado: { alta: 75, media: 65 },
        isolado: { alta: 85, media: 75 },
        hidrolisado: { alta: 88, media: 80 },
        blend: { alta: 70, media: 60 }
    };

    const limite = regras[tipo] || regras.concentrado;

    if (pureza >= limite.alta) {
        cor = 'var(--color-alta)';
        texto = `Alta Pureza (${tipo.toUpperCase()})`;
    } else if (pureza >= limite.media) {
        cor = 'var(--color-media)';
        texto = `Qualidade Média (${tipo.toUpperCase()})`;
    } else {
        cor = 'var(--color-baixa)';
        texto = `Baixa Pureza (${tipo.toUpperCase()})`;
    }

    grafico.style.setProperty('--progress', `${purezaVisual}%`);
    grafico.style.setProperty('--color', cor);
    feedT.style.color = cor;
    feedT.innerText = texto;

    if (spiking) alertaA.classList.remove('hidden');
    else alertaA.classList.add('hidden');
}

// ─── Histórico ────────────────────────────────────────────────────────────────
document.getElementById('btnSalvar').addEventListener('click', function() {
    const marca = document.getElementById('marcaWhey').value || "Whey S/ Marca";
    const p = document.getElementById('valorPercentual').innerText;
    const c = document.getElementById('valorCusto').innerText;
    const t = document.getElementById('tipoWhey').value.toUpperCase();
    const btn = this;
    
    vibrar([20, 50, 20]);

    const novoItem = {
        marca, pureza: p, custo: c, tipo: t,
        data: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    let lista = JSON.parse(localStorage.getItem('whey_hist') || '[]');
    lista.unshift(novoItem);
    if (lista.length > historicoLimite) lista.pop();
    localStorage.setItem('whey_hist', JSON.stringify(lista));
    
    const textoOriginal = btn.innerText;
    btn.innerText = "✓ Salvo";
    btn.disabled = true;

    setTimeout(() => {
        renderizarHistorico();
        btn.innerText = textoOriginal;
        btn.disabled = false;
    }, 800);
});

function renderizarHistorico() {
    const lista = JSON.parse(localStorage.getItem('whey_hist') || '[]');
    const container = document.getElementById('listaHistorico');
    const section = document.getElementById('historicoSection');

    if (lista.length > 0) {
        section.classList.remove('hidden');
        container.innerHTML = lista.map(item => `
            <div class="hist-item">
                <div style="display: flex; flex-direction: column;">
                    <span class="marca-label">${item.marca}</span>
                    <span style="font-weight: 700; font-size: 1.1rem; color: #fff;">${item.pureza}</span>
                    <small style="color: var(--text-dim); font-size: 0.6rem;">${item.tipo}</small>
                </div>
                <div style="text-align: right;">
                    <div style="font-weight: 600; color: var(--color-alta);">${item.custo}</div>
                    <div style="color: #444; font-size: 0.65rem; margin-top: 2px;">${item.data}</div>
                </div>
            </div>
        `).join('');
    } else {
        section.classList.add('hidden');
    }
}

// ─── WhatsApp ─────────────────────────────────────────────────────────────────
document.getElementById('btnWhatsApp').addEventListener('click', () => {
    const marca = document.getElementById('marcaWhey').value || "Whey Protein";
    const pureza = document.getElementById('valorPercentual').innerText;
    const custo = document.getElementById('valorCusto').innerText;
    const tipo = document.getElementById('tipoWhey').value.toUpperCase();
    const feed = document.getElementById('feedbackTexto').innerText;

    const mensagem = encodeURIComponent(
        `*ANÁLISE WHEY PRO* 🧬\n\n` +
        `*Produto:* ${marca}\n` +
        `*Tipo:* ${tipo}\n` +
        `*Pureza:* ${pureza}\n` +
        `*Custo p/g prot:* ${custo}\n` +
        `*Status:* ${feed}\n\n` +
        `_Enviado via Whey Pro Analyzer_`
    );

    vibrar(15);
    window.open(`https://api.whatsapp.com/send?text=${mensagem}`, '_blank');
});

document.getElementById('btnLimpar').addEventListener('click', () => {
    if (confirm("Deseja limpar o histórico?")) {
        vibrar(30);
        localStorage.removeItem('whey_hist');
        renderizarHistorico();
    }
});

// ─── Init ─────────────────────────────────────────────────────────────────────
renderizarHistorico();
