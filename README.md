# 🧬 Whey Pro Analyzer

O **Whey Pro Analyzer** é uma ferramenta inteligente de análise nutricional e econômica para suplementos proteicos. Desenvolvido como uma **PWA (Progressive Web App)**, o foco é oferecer transparência total sobre a pureza, o custo real e a integridade dos produtos de suplementação.

---

## 🚀 Funcionalidades Principais

- **Análise de Pureza Real:** Calcula a porcentagem de proteína por dose, classificando-a de acordo com o padrão do mercado (Concentrado, Isolado, Hidrolisado ou Blend).
- **Custo por Grama de Proteína:** Descubra o valor real que você paga pela proteína, filtrando o peso de "enchimentos" e carboidratos.
- **Detector de Amino Spiking:** Alerta visual quando a proporção de aminoácidos adicionados (BCAA/Glutamina) é suspeitamente alta, o que pode indicar uma tentativa de mascarar baixa qualidade proteica.
- **Histórico Inteligente:** Salva as últimas 5 consultas localmente (LocalStorage) para comparação rápida.
- **Relatório via WhatsApp:** Formata os dados da análise para um compartilhamento rápido e profissional.
- **Interface Dark Premium:** Design moderno com *Glassmorphism*, feedback tátil e animações fluidas.

---

## 🛠️ Tecnologias Utilizadas

*   **HTML5 & CSS3:** Uso extensivo de Variáveis CSS, Flexbox, Grid e animações de Shimmer.
*   **JavaScript (ES6+):** Lógica reativa sem dependência de frameworks externos.
*   **Web App Manifest:** Configuração para instalação nativa no dispositivo.
*   **Service Workers:** Implementação de cache para funcionamento offline.

---

## 📂 Estrutura do Projeto

```
whey-pwa/
├── index.html         ← HTML principal com todas as meta tags PWA
├── manifest.json      ← Web App Manifest completo
├── sw.js              ← Service Worker (cache, offline, update)
├── css/style.css      ← Estilos + Safe Area (notch/ilha dinâmica)
├── js/script.js       ← Lógica do app + registro do SW + A2HS
└── icons/
    ├── icon.svg       ← Ícone original vetorial
    ├── icon-72 → 512  ← PNG em 8 tamanhos
    └── maskable-*     ← Ícones adaptáveis (Android)

```


⚙️ Instalação e Uso
O Whey Pro Analyzer não requer instalação via App Store ou Play Store:

Acesse a URL do projeto através do navegador do seu celular.

No Android (Chrome), clique em "Adicionar à tela inicial". No iOS (Safari), clique em Compartilhar > Adicionar à Tela de Início.

O app passará a funcionar como um aplicativo nativo, inclusive sem internet.


📊 Critérios de Avaliação
O sistema utiliza os seguintes marcos de referência para definir a qualidade do produto:

|tipo  | Pureza alta | Qualidade Média
|--|--|--|
| Concentrado | > 75% |> 65%
|Isolado|> 85%|> 75%|
|Hidrolisado|> 88%|> 80%|
|Blend|> 70%|> 60%|


Nota sobre Amino Spiking: O alerta é disparado quando a soma de aminoácidos isolados inseridos ultrapassa 25% da dose de proteína informada, 
indicando que a marca pode estar "inflando" o conteúdo proteico com aminoácidos baratos.
