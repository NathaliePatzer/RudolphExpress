# 🦌🛷 Rudolph Express — 8-Bit Christmas Arcade

**Rudolph Express** é um jogo arcade 2D *endless runner* com estética **Pixel Art 8-Bit**, desenvolvido inteiramente em **HTML5 Canvas, CSS3 e JavaScript puro (Vanilla JS)**, sem dependências externas, *game engines* ou arquivos de mídia (imagens ou áudios pré-gravados).

Todo o visual é desenhado proceduralmente via código em resolução nativa retrô (`640×400`), e toda a trilha sonora e efeitos sonoros são sintetizados em tempo real através da **Web Audio API**.

## 🎮 Funcionalidades & Mecânicas

- **Voo & Planagem Aerodinâmica:** Impulso vertical com controle fino de gravidade e mecânica extra de *glide* (planar suavemente ao manter o botão ou toque pressionado durante a descida), acompanhada de aura dourada sob o trenó, rastro de partículas mágicas e som contínuo de vento com guizos.
- **Progressão Infinita Escalável:** Sistema de níveis dinâmico que aumenta gradualmente a velocidade de deslocamento e reduz o espaçamento entre obstáculos até um teto técnico calibrado para manter o desafio justo.
- **Trilha Sonora Chiptune Natalina (10 Clássicos):** Reprodutor sintetizado com 10 músicas natalinas (*Jingle Bells*, *We Wish You a Merry Christmas*, *Deck the Halls*, *Joy to the World*, *Silent Night*, *Rudolph the Red-Nosed Reindeer*, *Let It Snow!*, *Frosty the Snowman*, *It's Beginning to Look a Lot Like Christmas* e *O Expresso Polar*), com controle de andamento (`tempoScale`) e troca automática entre faixas.
- **Responsivo para Desktop e Celular:** Layout fluido que mantém tela ampla no computador e escala proporcionalmente em dispositivos móveis, com bloqueio de gestos acidentais de zoom/rolagem (`touch-action: none`) e controles unificados via `Pointer Events`.
- **Física Independente de Taxa de Atualização (`deltaTime`):** Simulação normalizada para 60 FPS, garantindo velocidade idêntica em monitores de 60 Hz, 120 Hz, 144 Hz ou telas de celulares.
- **Persistência Local:** Recorde máximo (`High Score`) salvo automaticamente via `localStorage`.


## 🏗️ Estrutura do Projeto

```text
rudolph-express/
├── index.html      # Estrutura semântica, HUD, telas de estado e favicon SVG 8-bit embutido
├── style.css       # Estilização retrô, tipografia arcade e layout responsivo (desktop e mobile)
├── main.js         # Motor do jogo, física com deltaTime, renderização procedural e sintetizador Web Audio
└── README.md       # Documentação técnica do projeto
```


## ⚙️ Arquitetura e Técnicas Utilizadas

### 1. Game Loop, `deltaTime` & Resolução Pixel Art (`HTML5 Canvas`)
- **Canvas em Resolução Fixa (`640×400`):** O buffer interno opera em proporção `16:10` com coordenadas arredondadas (`Math.round`) na função `drawPixelRect()`, preservando bordas nítidas sem borrões de interpolação subpixel, enquanto o CSS escala o elemento suavemente conforme a largura da tela.
- **Loop via `requestAnimationFrame` com `deltaTime`:** Atualização desacoplada entre lógica de estado (`update(dt)`) e pipeline de renderização em camadas (`draw()`), utilizando `dt` normalizado para 60 FPS para manter a física uniforme em qualquer monitor ou aparelho.
- **Máquina de Estados Finita (FSM):** Controle limpo entre os estados `'START'`, `'PLAYING'` e `'GAMEOVER'`, gerenciando animações ociosas (*idle bobbing* do trenó na tela inicial) e transições de interface.

### 2. Física 2D, Planagem e Trava de Input
- **Cinemática Vertical com Teto de Queda:** A velocidade vertical (`vy`) sofre aceleração gravitacional constante (`0.12`), limitada por `maxFallSpeed` (`4.5`) para evitar quedas incontroláveis e garantir tempo de reação consistente.
- **Mecânica de Planagem (`isGliding`):** Quando o jogador mantém o controle pressionado enquanto `player.vy > 0` (fase descendente do arco), a gravidade reduz para `0.035` e a velocidade terminal cai para `1.1`, nivelando o ângulo de rotação do trenó.
- **Trava Manual de Disparo (`canJump`):** O sistema utiliza uma flag booleana explícita liberada apenas nos eventos `keyup`, `pointerup`, `pointercancel` e `blur`, eliminando disparos repetidos acidentais ao segurar a tecla ou o toque na tela.

### 3. Parallax Contínuo sem Costuras (*Seamless Scrolling*)
- **Módulo Sincronizado ao Padrão:** O deslocamento horizontal das camadas de fundo utiliza o operador de módulo (`%`) alinhado exatamente à largura do módulo repetível de cada camada (`180px` para as montanhas nevadas e `90px` para os pinheiros), garantindo transição contínua sem saltos visuais ao reiniciar o ciclo.
- **Profundidade em 4 Planos:** Céu noturno com gradiente linear e estrelas cintilantes senoidais (`Math.sin`), montanhas distantes (`0.25×` da velocidade), floresta de pinheiros (`0.55×`) e primeiro plano de neve com partículas em velocidade variável.

### 4. Geração Procedural de Obstáculos com Garantia de Navegabilidade
- **Espaçamento Baseado em Distância Real:** O `spawnEntities()` mede a distância horizontal em pixels em relação ao último obstáculo (`minHorizontalSpacing`), assegurando corredor mínimo de manobra independente da velocidade atual do jogo.
- **Restrição de Delta Vertical (`maxVerticalStep`):** A altura da abertura de cada novo par de chaminés é limitada a um deslocamento vertical máximo de `95px` em relação à chaminé anterior, impedindo combinações fisicamente impossíveis de atravessar.
- **Detecção de Colisão AABB com Margem Justa:** Colisão *Axis-Aligned Bounding Box* com *padding* interno (`pad = 4`), tornando as *hitboxes* ligeiramente menores que os sprites visuais para evitar colisões frustrantes nas bordas.

### 5. Sistema de Partículas e Efeitos Visuais (*Juice*)
- **Partículas & Aura de Planagem:** Emissão contínua de partículas pixeladas (`2×2` e `3×3`) distribuídas na traseira do trenó durante o *glide*, combinada com halo dourado pulsante (`rgba`) sob os patins.
- **Feedback Visual:** *Screen shake* (tremor de câmera via `ctx.translate` aleatório) nas colisões, explosões radiais de partículas ao coletar itens e textos flutuantes de pontuação (`+5`, `+10`, `+25★`).

### 6. Síntese de Áudio Procedural (`Web Audio API`)
Toda a sonorização é gerada matematicamente no navegador sem carregar arquivos externos:
- **Trilha Chiptune com 10 Faixas:** Sequenciador baseado em frequências de notas musicais (Hz) tocadas com osciladores de onda triangular (`triangle`), envelope de ganho exponencial (`exponentialRampToValueAtTime`) e multiplicador global de andamento (`tempoScale`).
- **Efeitos Sonoros (SFX):**
  - *Impulso:* Onda quadrada (`square`) com varredura ascendente de frequência (`220Hz → 440Hz`).
  - *Coletáveis:* Arpejos rápidos em ondas `square` (presentes) e `triangle` (estrelas).
  - *Colisão:* Onda dente de serra (`sawtooth`) descendente simulando impacto retrô.
- **Som Contínuo de Planagem:** Buffer de ruído branco (*White Noise*) em loop passado por um filtro passa-banda (`BiquadFilterNode` em `520Hz`) para simular brisa suave, combinado com pulsos senoidais agudos (`1568Hz` / `1760Hz`) que imitam guizos natalinos.

### 7. Favicon Pixel Art Inline (SVG Data URI)
- Ícone temático em SVG embutido diretamente na tag `<link rel="icon">` com `shape-rendering="crispEdges"`, mantendo a nitidez pixelada na aba do navegador sem requisições HTTP extras.

## 🚀 Como Executar Localmente

1. Clone ou baixe os arquivos deste repositório (`index.html`, `style.css` e `main.js`) na mesma pasta.
2. Abra o arquivo `index.html` diretamente em qualquer navegador moderno (Chrome, Firefox, Edge, Safari) ou utilize uma extensão como **Live Server** no VS Code (inclusive para testar pelo navegador do celular na mesma rede Wi-Fi).

## 🕹️ Controles

| Ação | Computador (Teclado / Mouse) | Celular / Tablet (Touch) |
| :--- | :--- | :--- |
| **Impulsionar Trenó** | `Espaço`, `Seta para Cima`, `W` ou Clique | Toque na tela |
| **Planar no Ar** | Manter tecla ou clique pressionado na descida | Manter o dedo pressionado na descida |
| **Iniciar / Reiniciar** | `Espaço`, `Seta para Cima`, `W` ou Botão | Toque no botão na tela |

---

```javascript
while (natal) {
  voarDeTreno();
  espalharMagia("Feito com carinho, pixels e sininhos de Natal! 🔔❤️🎄");
  // Boas festas e boa viagem de trenó! 🦌🛷✨
}
```