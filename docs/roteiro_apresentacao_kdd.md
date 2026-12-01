# Roteiro Completo da Apresentação (Fluxo KDD — v2) — Detecção Não Supervisionada de Falhas em Rolamentos com Autoencoder

> **Disciplina:** Aprendizado Não Supervisionado — Faculdade de IA (Biopark)  
> **Formato planejado (próxima etapa):** Slides Web Interativos (`←` / `→`, tela cheia, design construído do zero com a skill `impeccable`)  
> **Regras de ouro aplicadas a 100% dos slides:**
> 1. **Zero código na tela** — foco total em intuição, matemática destrinchada visualmente e exemplos reais do dado em cada transformação.
> 2. **Zero jargão ou sigla solta** — todo termo técnico aparece acompanhado de uma micro-definição em linguagem simples (visível no slide ou em *tooltip*/card clicável).
> 3. **1 gráfico limpo por slide** — nada de colagens de PNGs com vários subplots; cada gráfico será renderizado com biblioteca interativa a partir dos dados reais do projeto.

---

## 1. Decisões de Escopo: O que Entra vs. O que Cortamos

| Status | Tópico do Repositório | Motivo Pedagógico |
| :--- | :--- | :--- |
| **Foco Principal** | **MLP Autoencoder baseline** (`11 → 32 → 16 → 4 → 16 → 32 → 11`) no **Set 2 (`2nd_test`)** | Permite ensinar a fundo o funcionamento interno de uma rede neural e do gargalo latente sem distrair a turma com arquiteturas complexas. |
| **Destaque Didático** | **Física tangível desde o zero:** Vibração, Aceleração (`g`), BPFO e **FFT explicada como mudança de eixo (Tempo → Frequência Hz × Amplitude)** | Garante que alunos sem bagagem em mecânica ou sinais entendam *o que* estão medindo antes de ver qualquer rede neural. |
| **Destaque Didático** | **Desafio ao vivo com a turma no Paradoxo do Rolamento 3** (gráfico de vibração com "espinhos" naturais de `B3` → pergunta à turma → revelação + Z-Score) | Transforma a normalização em um momento inesquecível que prova por que regras fixas falham na indústria. |
| **Destaque Didático** | **Comparação visual "Original vs. Reconstruído"** feature a feature + **Fenômeno de *Healing* (`750..880`)** | Mostra visualmente como o Autoencoder estranha a falha e por que séries temporais físicas não sobem em linha reta. |
| **Fechamento Breve (1 slide)** | **Benchmark consolidado** (MLP vs. PCA, Isolation Forest, Conv1D, LSTM e DeepOD) | Mostra que o baseline simples (`1.967` parâmetros) já supera modelos clássicos em **+11,5 horas** e empata com arquiteturas avançadas. |
| **Cortado** | Envelope de Hilbert (`02_envelope_hilbert.ipynb`), estudo completo Cross-Bearing B2/B3/B4 e matemática interna de Conv1D/LSTM/DeepOD | Mantém a aula enxuta, focada no Autoencoder baseline e sem sobrecarga técnica. |

---

## 2. Dicionário Anti-Jargão (Micro-Definições Obrigatórias)

Cada termo abaixo terá um **badge/tooltip clicável** (ou legenda curta fixa) no primeiro slide em que aparecer, servindo tanto de aprendizado para a turma quanto de apoio visual para a fala:

| Termo / Sigla | Tradução Simples (1 linha para o slide) |
| :--- | :--- |
| **PHM** (*Prognostics and Health Management*) | Área da engenharia que monitora a "saúde" de máquinas e estima quanto tempo falta para quebrarem. |
| **Run-to-Failure** | Experimento em que a máquina roda sem manutenção até quebrar naturalmente, gravando toda a sua vida útil. |
| **Vibração** | Movimento rápido de "vai e vem" (oscilação) da peça enquanto a máquina gira — suave no saudável, cheio de trancos na falha. |
| **Aceleração (`g`)** | Forma de medir a força dos "trancos" da vibração usando um acelerômetro (igual ao do celular), em múltiplos da gravidade (`1 g ≈ 9,8 m/s²`). |
| **RPM** e **Hz (Hertz)** | **RPM:** voltas do eixo por minuto (`2.000`). **Hz:** eventos ou ciclos por segundo (`2.000 ÷ 60 ≈ 33,3` voltas por segundo). |
| **Snapshot** | "Foto" curta de `1` segundo de vibração gravada pelo sensor (`20.480` medições seguidas, repetida a cada 10 minutos). |
| **BPFO** (*Ball Pass Frequency Outer Race*) | Quantas vezes por segundo uma esfera passa por cima de uma trinca na pista externa fixa (`~236,4` batidas/segundo). |
| **RMS** (*Root Mean Square*) | **Energia média** da vibração (eleva ao quadrado para positivos e negativos não se anularem) — sobe forte quando o desgaste cresce. |
| **Curtose** (*Kurtosis*) | Mede **picos secos ("espinhos"/choques)** no sinal. Sinal normal ≈ `3,0–3,5`; quando surgem batidas pontuais de trinca, o valor dispara. |
| **Crest Factor** (Fator de Crista) | Razão entre o maior pico de impacto e a energia média (`Peak ÷ RMS`) — sensível a batidas isoladas no início da falha. |
| **FFT** (*Fast Fourier Transform*) | Muda a forma de ler o sinal: troca o eixo do **Tempo (s)** pelo eixo da **Frequência (Hz)**, mostrando a **amplitude** da vibração em cada ritmo por segundo. |
| **Data Leakage** (Vazamento de Dados) | Erro de deixar informação do futuro (falha) entrar no treino ou na escala — faz o modelo "colar na prova". |
| **Z-Score** (`StandardScaler`) | Transforma cada métrica em **"quantos desvios padrão (`σ`) ela está acima/abaixo do normal daquele sensor"** (média `0`, desvio `1`). |
| **MLP** (*Multi-Layer Perceptron*) | Rede neural clássica em camadas densas: cada neurônio combina entradas com pesos, soma um viés e aplica uma curva não-linear. |
| **GELU** | Função de ativação suave que permite à rede aprender padrões curvos (não-lineares), e não apenas retas. |
| **Espaço Latente** (*Bottleneck* / Gargalo) | Camada estreita no meio do Autoencoder (`4` números) que obriga a rede a resumir o padrão saudável em vez de decorar. |
| **MSE** (*Mean Squared Error*) | **Erro Quadrático Médio:** média das diferenças ao quadrado entre a entrada real ($x$) e o que o Autoencoder reconstruiu ($\hat{x}$). |
| **Threshold** (Limiar de Anomalia) | Linha de corte (percentil 99 do treino saudável) acima da qual o erro vira alerta. |
| **Alarme Sustentado** | Regra prática: só dispara alerta real após **5 arquivos seguidos** (50 min) acima do limiar, evitando alarmes por ruído isolado. |
| **RUL** (*Remaining Useful Life*) | **Vida Útil Restante:** quantas horas de operação ainda existem entre o 1º alarme sustentado e o colapso físico da peça. |
| **Healing** (Alisamento Mecânico) | Fase real (`750–880`) em que os rolos "lixam" temporariamente as bordas ásperas da trinca, fazendo a vibração cair antes do colapso final. |
| **Recall** e **ROC-AUC** *(auditoria offline)* | Usadas **só na avaliação final** (nunca no treino): **Recall** = % da fase de degradação sinalizada; **ROC-AUC** = nota (`0` a `1`) de separação entre o erro no saudável e na falha. |

---

## 3. Nota Metodológica Importante: Recall e ROC-AUC em Aprendizado Não Supervisionado

> **Por que isso merece 1 explicação transparente na apresentação (Slide 15)?**
> - **No treino (100% Não Supervisionado):** O Autoencoder **nunca** vê rótulos (`normal` vs. `falha`). Ele aprende apenas a reconstruir os 401 arquivos saudáveis.
> - **Na avaliação (Auditoria Offline de Pesquisa):** Como estamos num experimento histórico da NASA em que sabemos *depois do fato* onde começou a degradação (`idx 531..981`), usamos essa fronteira **exclusivamente para auditar o detector**, nunca para treiná-lo.
> - **Hierarquia correta de métricas (conforme `configs/eval.yaml`):**
>   1. **Métricas principais de PHM (o que manda na prática):** **RUL no 1º Alarme Sustentado (`74,83 h`)** + **0 Alarmes Falsos Sustentados na Validação**. Acurácia pura é enganosa em degradação contínua porque detectar tarde demais não evita a quebra!
>   2. **Métricas auxiliares de auditoria offline:** **Recall (`99,78%` = `450/451`)** confirma que o alarme não "apagou" no meio da falha (nem durante o *Healing*), e **ROC-AUC (`0,9989`)** prova que a separação entre o erro no saudável e na falha independe de sorte na escolha do limiar.

---

## 4. As 4 Micro-Interações Estratégicas Planejadas

1. **Clique nos termos das fórmulas (Slides 8, 10, 11 e 13):** Clicar em cada bloco colorido da fórmula (ex.: $x_i^2$, $\mu$, $\sigma$, $w \cdot x + b$, $(x_j - \hat{x}_j)^2$) abre um destaque curto traduzindo aquele símbolo com um número real do projeto.
2. **Quiz Interativo do Paradoxo do Rolamento 3 (Slide 10):**
   - **Estado 1 (Pergunta à turma):** Mostra a vibração bruta dos 4 rolamentos (`B1`, `B2`, `B3`, `B4`) na fase saudável (`idx 100` / `0..400`), evidenciando os **"espinhos" altos de `B3`** → pergunta: *"Qual desses 4 rolamentos quebrou?"*
   - **Estado 2 (Revelação + Z-Score):** 1 clique revela que `B3` **nunca falhou** (é o padrão mecânico natural dele) e aplica o **Z-Score por canal**, alinhando todos no `0σ` e fazendo apenas o **Rolamento 1** disparar na degradação!
3. **Alternador `Domínio do Tempo` ↔ `Domínio da Frequência (FFT)` (Slide 9):** Com 1 clique, a turma vê o **mesmo segundo de vibração** sair do gráfico *Tempo (s) × Aceleração (g)* e se transformar no espectro *Frequência (Hz) × Amplitude*, destacando as 6 bandas de energia!
4. **Seletor `Saudável (idx 100)` ↔ `1º Alarme (idx 532)` ↔ `Falha Severa (idx 950)` (Slide 14):** Compara barra a barra a **Entrada Real ($x$)** vs. a **Reconstrução do Autoencoder ($\hat{x}$)** nas 11 features.

---

## 5. Ordem Exata da Apresentação — Roteiro Slide a Slide (18 Slides no Fluxo KDD)

```text
[ABERTURA]       Slides 1–2   → O Problema Real (Por que Não Supervisionado?) + Mapa KDD
[KDD 1: SELEÇÃO] Slides 3–5   → Bancada NASA IMS, O que é Vibração/Aceleração (g) & BPFO, e o Dado Bruto Real
[KDD 2: PRÉ-PROC]Slides 6–7   → Limpeza (Motor Desligado 982–983) & Split Temporal Anti-Leakage (5 Zonas)
[KDD 3: TRANSF.] Slides 8–10  → Feature Engine Tempo (5), FFT Explicada (Tempo → Hz × Amplitude) & Quiz Paradoxo B3 + Z-Score
[KDD 4: MINERAÇ.]Slides 11–13 → 1 Neurônio do Zero, Arquitetura Autoencoder (11→4→11) & Treino + MSE + Limiar
[KDD 5: AVALIAÇ.]Slides 14–16 → Original vs. Reconstruído, Linha do Tempo (RUL + Healing + Métricas) & Explicabilidade Física
[KDD 6: CONHEC.] Slides 17–18 → Benchmark de Contexto (MLP vs. Outros Modelos) & Síntese Final
```

---

### Abertura — O Problema e o Mapa da Aula

#### **Slide 1 — Capa & Gancho: Como detectar uma falha que a IA nunca viu?**
- **Ideia central:** Na indústria, máquinas operam saudáveis quase o tempo todo e quebrar equipamentos caros para criar "exemplos rotulados de falha" é inviável. Em **Aprendizado Não Supervisionado**, invertemos a lógica: **ensinamos a IA apenas como o saudável funciona** — e qualquer desvio desse padrão vira alerta.
- **Visual único:** Diagrama limpo de contraste: *Supervisionado (precisa de exemplos de Normal + Falha)* vs. *Nosso Projeto (treina SÓ com Normal → estranha a Falha)*.
- **Termos traduzidos no slide:** `PHM`, `Run-to-Failure`.

#### **Slide 2 — Nossa Jornada pelo Processo KDD**
- **Ideia central:** Mostrar o mapa completo de como transformamos números brutos de um sensor em **74,8 horas de aviso prévio antes da quebra**:
  1. **Seleção** (Sensor NASA IMS — 984 arquivos brutos)
  2. **Pré-processamento** (Remoção do desligamento + divisão temporal sem vazamento)
  3. **Transformação** (Features no tempo + FFT + Z-Score por sensor)
  4. **Mineração de Dados** (MLP Autoencoder `11 → 4 → 11` treinado só no saudável)
  5. **Interpretação / Avaliação** (Erro MSE, Limiar, RUL de `74,8h`, *Healing* e Explicabilidade)

---

### Etapa KDD 1 — Seleção de Dados & Física Mínima Essencial

#### **Slide 3 — De Onde Vêm os Dados? A Bancada NASA IMS (Set 2)**
- **Ideia central:** Apresentar o cenário real: 4 rolamentos iguais (Rexnord ZA-2115) girando no mesmo eixo a `2.000 RPM` sob quase `3 toneladas` de carga radial (`6.000 lbs`) por `6,8 dias ininterruptos` (`163,8h`), até o **Rolamento 1** falhar naturalmente na pista externa.
- **Visual único:** Imagem real da bancada (`docs/img/IMS_testsetup.webp`) + 4 cartões limpos (`984 snapshots`, `1 a cada 10 min`, `20.000 medições/s`, `0 lacunas`).
- **Termos traduzidos no slide:** `RPM`, `Hz` (`2.000 ÷ 60 ≈ 33,3 voltas/s`), `Snapshot`.

#### **Slide 4 — O Que o Sensor Mede? Vibração, Aceleração (`g`) e a Batida da Trinca (`BPFO`)**
- **Ideia central:** Construir a intuição física em 3 blocos curtos antes de abrir qualquer arquivo:
  1. **O que é Vibração?** O tremor contínuo de "vai e vem" da peça girando.
  2. **Por que Aceleração (`g`)?** O acelerômetro (igual ao do celular) mede a **força do tranco** em múltiplos da gravidade (`1 g ≈ 9,8 m/s²`): valores positivos (`+`) e negativos (`-`) indicam o sensor indo para cima e para baixo em torno do zero (`~0,07 g` no saudável vs. picos de `3,7 g` na quebra).
  3. **De onde vem `BPFO = 236,4 Hz`?** A pista externa fica parada (`0 RPM`), mas cada um dos 16 rolos bate na trinca ao passar por ela — a `2.000 RPM`, são **`236,4` batidas por segundo**.
- **Visual único:** Ilustração anatômica do rolamento (`docs/img/bearing.webp`) com setas limpas indicando a pista externa fixa, os 16 rolos passando pela fissura e o acelerômetro no topo medindo em `g`.
- **Termos traduzidos no slide:** `Vibração`, `Aceleração (g)`, `Pista Externa`, `BPFO`.

#### **Slide 5 — Olhando o Dado Bruto: O Que Existe Dentro de 1 Arquivo?**
- **Ideia central:** Mostrar o dado nu e cru antes de qualquer processamento: cada arquivo é uma tabela de **`20.480` linhas × `4` colunas** (1 segundo de aceleração em `g` para os 4 rolamentos).
- **Recorte real exibido no slide:**
  ```text
  Arquivo: 2004.02.12.10.32.39  (20.480 medições em ~1 segundo × 4 sensores em g)
  Linha |    b1    |    b2    |    b3    |    b4
    0   | -0.049   | -0.071   | -0.132   | -0.010
    1   | -0.042   | -0.073   | -0.007   | -0.105
    2   |  0.015   |  0.000   |  0.007   |  0.000
    3   | -0.051   |  0.020   | -0.002   |  0.100
  ```
- **Visual único:** 1 gráfico limpo sobrepondo um recorte curto da onda bruta do Rolamento 1 em `idx 100` (saudável, ~`±0,3 g`) vs. `idx 975` (falha severa, choques > `±2,0 g`).

---

### Etapa KDD 2 — Pré-processamento & Protocolo Anti-Leakage

#### **Slide 6 — Limpeza: Zero Nulos, Zero Lacunas… Mas o Motor Foi Desligado!**
- **Ideia central:** Pré-processamento em sensores reais vai além de checar `NaN`: os `984` arquivos têm `0%` de valores ausentes e `0` lacunas de tempo, mas nos **2 últimos arquivos (`idx 982` e `983`)** o motor foi desligado após a peça quebrar — a vibração despenca de `RMS = 0,4838 g` (`981`) para `0,0021 g` (`982`). Por isso, esses 2 arquivos são removidos da avaliação.
- **Visual único:** 1 gráfico limpo focado nos últimos 30 arquivos (`idx 955..983`) evidenciando o "penhasco" do desligamento em `982–983`.
- **Recorte real exibido:** Mini-tabela `idx 981` (`0.4838 g` — colapso) vs. `idx 982` (`0.0021 g` — motor desligado).

#### **Slide 7 — Divisão Temporal (Por Que Jamais Embaralhar os Dados?)**
- **Ideia central:** Explicar **Data Leakage** na prática: se usássemos `train_test_split` aleatório, arquivos do dia 6 (já degradados) entrariam no treino e a IA "colaria na prova". Por isso congelamos 4 zonas estritamente cronológicas:
  - **Treino (`0..400` · 401 arq · 66,8h):** só saudável — onde o Autoencoder e o scaler aprendem.
  - **Zona Cinza (`401..450` · 50 arq · 8,3h):** margem de segurança excluída de tudo.
  - **Validação (`451..530` · 80 arq · 13,3h):** saudável recente — usada só para conferir falsos alarmes.
  - **Teste (`531..981` · 451 arq · 75,1h):** da microtrinca (`532`) até a quebra (`981`).
- **Visual único:** 1 gráfico limpo do RMS do Rolamento 1 (`0..981`) com as 4 faixas temporais sombreadas ao fundo e marcadas em horas.
- **Termos traduzidos no slide:** `Data Leakage`, `Zona Cinza`.

---

### Etapa KDD 3 — Transformação (Feature Engineering & Normalização)

#### **Slide 8 — Feature Engine (Parte 1 · Domínio do Tempo): De 20.480 Pontos a 5 Métricas**
- **Ideia central:** Por que não jogar 20.480 números brutos direto na rede? Porque a rede gastaria capacidade tentando copiar ruído aleatório. Primeiro resumimos a vibração de cada segundo em **5 métricas estatísticas no tempo**:
  - **RMS** (energia média): $\text{RMS} = \sqrt{\frac{1}{N}\sum x_i^2}$ *(eleva ao quadrado porque a aceleração oscila entre `+` e `-` — uma média simples daria ~zero!)*
  - **Curtose** (medidor de "espinhos"/choques): $\text{Kurt} = \frac{\frac{1}{N}\sum(x_i-\bar{x})^4}{\left(\frac{1}{N}\sum(x_i-\bar{x})^2\right)^2}$ *(a potência 4 amplifica picos isolados muito antes do RMS subir)*.
  - **Peak** (maior tranco), **Peak-to-Peak** (amplitude total) e **Crest Factor** (`Peak ÷ RMS`).
- **Recorte real exibido ("Como o dado ficou"):** 1 linha real de `idx 0` resumindo `20.480` linhas em `rms=0.0742`, `peak=0.454`, `p2p=0.840`, `cf=6.12`, `kurt=3.63`.
- **Visual único + Micro-interação #1:** Fórmula clicável (cada termo explicado com o número real) + 1 gráfico limpo comparando a evolução relativa de **Curtose** vs. **RMS** em `B1` (mostrando como picos reagem cedo e o RMS explode depois).

#### **Slide 9 — Feature Engine (Parte 2 · FFT): Mudando o Jeito de Enxergar o Sinal**
- **Ideia central:** Explicar **FFT** sem vaguidão — como uma **mudança direta de interpretação dos dados**:
  - **No Domínio do Tempo:** Eixo X = **Tempo (segundos)**, Eixo Y = **Aceleração (`g`)**. Todas as vibrações estão misturadas numa única onda difícil de decifrar.
  - **Após a FFT (Domínio da Frequência):** Trocamos o eixo X! Agora Eixo X = **Frequência em Hz (quantas vezes por segundo a vibração se repete)** e Eixo Y = **Amplitude (força da vibração naquela frequência)**.
  - **Analogia:** Igual a um equalizador de áudio — em vez de ver a música embolada no tempo, vemos separadamente a força dos graves, médios e agudos naquele 1 segundo.
  - **As 6 bandas que viram colunas (features):** somamos a energia dentro de `low (0–500 Hz)`, `mid (500–2k Hz)`, `high (2k–5k Hz — impactos agudos)`, `bpfo (216–256 Hz)`, `bpfi` e `bsf2x`. Total: **5 (tempo) + 6 (FFT) = 11 features por arquivo**.
- **Visual único + Micro-interação #3:** 1 gráfico limpo com botão alternador **`Domínio do Tempo (s × g)` ↔ `Domínio da Frequência / FFT (Hz × Amplitude)`** usando os dados reais do Rolamento 1 e destacando as faixas `low`, `bpfo`, `mid` e `high`.
- **Termos traduzidos no slide:** `FFT`, `Frequência (Hz)`, `Amplitude`, `Banda de Energia`.

#### **Slide 10 — Desafio para a Turma: O Paradoxo do Rolamento 3 & Por Que Usar Z-Score**
- **Ideia central (Interação ao vivo em 2 atos!):**
  - **Ato 1 — Pergunta à turma:** Exibimos o gráfico real das vibrações/picos dos 4 rolamentos (`B1`, `B2`, `B3`, `B4`) na fase inicial (`0..400`) — **`B3` salta aos olhos cheio de "espinhos" desde o começo** (`RMS = 0,1019 g`, `Curtose = 4,53`, picos de `1,0 g`, `BPFO = 75.908`), enquanto `B1` está quietinho lá embaixo (`RMS = 0,0772 g`, `Curtose = 3,43`). **Pergunta:** *"Olhando esse gráfico, qual rolamento vocês diriam que está com defeito?"* (Quase todos vão apontar o **Rolamento 3**!).
  - **Ato 2 — Revelação + Z-Score:** **O Rolamento 3 NÃO falhou nesse teste!** Esses "espinhos" são o padrão natural da posição do mancal 3 (carga radial direta + 7º harmônico do eixo em `231,4 Hz`). Quem quebrou foi o **Rolamento 1**!
  - **Lição:** Regras de limiar fixo (*"Curtose > 4,5 = falha"*) falham na indústria. Aplicando o **Z-Score (`StandardScaler`) ajustado só no treino (`0..400`)**, cada sensor é medido em **desvios padrão (`σ`) em relação ao seu próprio normal**:
    $$z = \frac{x - \mu_{\text{treino}}}{\sigma_{\text{treino}}}$$
    *(Exemplo real no `idx 532`: `b1_rms` sobe só de `0,0772` para `0,0823 g`, mas como $\sigma = 0,0011$, já equivale a **`+4,70 σ`**!)*
- **Visual único + Micro-interação #2:** 1 gráfico limpo dos 4 rolamentos com toggle de 2 etapas: **`1. Desafio: Valores Brutos (Qual falhou?)`** → **`2. Revelar Verdade + Aplicar Z-Score`**.

---

### Etapa KDD 4 — Mineração de Dados (Autoencoder Destrinchado do Zero)

#### **Slide 11 — Por Dentro de 1 Neurônio (Sem Caixa-Preta)**
- **Ideia central:** Abrir a "caixa-preta" de uma rede neural para a turma antes de montar o Autoencoder: mostrar o que 1 único neurônio faz com as 11 features normalizadas.
- **Visual único + Fórmula clicável (Micro-interação #1):** Diagrama limpo de 1 neurônio recebendo as entradas ($x_1 \dots x_{11}$), multiplicando por pesos ($w$), somando o viés ($b$) e aplicando a curva suave **GELU**:
  $$y = \text{GELU}\big(w_1 x_1 + w_2 x_2 + \dots + w_{11} x_{11} + b\big)$$
- **Intuição:** Pesos $w$ = "quanto cada feature importa"; viés $b$ = "ponto de partida"; **GELU** = "dobra a linha reta em curva" para capturar relações complexas entre as 11 variáveis.
- **Termos traduzidos no slide:** `Peso (w)`, `Viés (b)`, `GELU`, `MLP`.

#### **Slide 12 — A Arquitetura do Nosso Autoencoder (`11 → 32 → 16 → 4 → 16 → 32 → 11`)**
- **Ideia central:** Explicar a estrutura em "ampulheta" do nosso baseline (`1.967` parâmetros) com uma analogia visual clara: **um desenhista treinado apenas desenhando peças saudáveis, obrigado a resumir tudo em apenas 4 números num papelzinho**.
  - **Encoder (`11 → 32 → 16 → 4`):** Comprime as 11 features em **4 números** no **Espaço Latente (Gargalo)**.
  - **Por que o gargalo de 4 é o segredo?** Se houvesse 11 neurônios no meio, a rede apenas copiaria a entrada para a saída (decoraria até falhas — *overfitting*). Com 4, ela é forçada a aprender apenas a "assinatura" do estado saudável.
  - **Decoder (`4 → 16 → 32 → 11`):** Tenta reconstruir as 11 features originais ($\hat{x}$) a partir dos 4 números.
- **Visual único:** Diagrama vetorial limpo da ampulheta `11 → 32 → 16 → [4] → 16 → 32 → 11`.
- **Termos traduzidos no slide:** `Encoder`, `Decoder`, `Espaço Latente (Gargalo)`, `Overfitting`.

#### **Slide 13 — Como a Rede Aprende e Como Nasce o Alarme (MSE + Limiar)**
- **Ideia central:** Fechar o ciclo matemático do Autoencoder em 3 passos simples:
  1. **Erro de Reconstrução (MSE):** Para cada arquivo, mede o quanto a reconstrução ($\hat{x}$) errou em relação à entrada real ($x$), elevando cada diferença ao quadrado para punir desvios grandes:
     $$\text{MSE}(x, \hat{x}) = \frac{1}{11}\sum_{j=1}^{11} (x_j - \hat{x}_j)^2$$
  2. **Treino (`150 épocas`, só em `0..400`):** A rede ajusta os pesos até reconstruir muito bem o saudável (MSE cai para `0,1833` no treino e `0,2347` na validação).
  3. **Regra do Alarme (sem jamais ver o teste):** Fixamos o **Limiar (`Threshold`)** no **Percentil 99 do treino saudável** (`0,6977` no notebook; `0,49–0,66` nas 3 seeds) e exigimos **Alarme Sustentado (`5` arquivos seguidos = 50 min)** para evitar alertas por picos isolados.
- **Visual único + Fórmula clicável:** 1 gráfico limpo da curva de queda do MSE durante as 150 épocas (Treino vs. Validação saudável) + termos clicáveis da fórmula do MSE.

---

### Etapa KDD 5 — Interpretação & Avaliação dos Resultados

#### **Slide 14 — A Prova Visual: Entrada Real ($x$) vs. Reconstrução ($\hat{x}$) Feature a Feature**
- **Ideia central:** O momento *"aha!"* da aula — enxergar com os próprios olhos o Autoencoder funcionando na prática em 3 instantes reais:
  - **Saudável (`idx 100`):** As barras originais ($x$) e reconstruídas ($\hat{x}$) quase se encostam → erro minúsculo → *Tudo normal*.
  - **1º Alarme (`idx 532`):** `b1_energy_high` (`+5,84σ`) e `b1_rms` (`+4,70σ`) fogem do padrão aprendido e o Autoencoder não consegue acompanhá-las → erro cruza o limiar → *Alerta incipiente!*
  - **Falha Severa (`idx 950`):** O Autoencoder tenta puxar tudo de volta para o mundo saudável que conhece, gerando um abismo entre $x$ e $\hat{x}$ → erro explode!
- **Visual único + Micro-interação #4:** 1 gráfico limpo de barras pareadas (Real $x$ vs. Reconstruído $\hat{x}$ nas 11 features) com 3 botões de snapshot real (`Saudável 100` · `1º Alarme 532` · `Falha 950`).

#### **Slide 15 — Linha do Tempo do Erro: 74,83h de Antecedência (RUL), *Healing* e Como Avaliar um Modelo Não Supervisionado**
- **Ideia central:** Mostrar a trajetória completa do Erro de Reconstrução (MSE) ao longo dos `982` arquivos e destacar 3 pontos-chave:
  1. **Métricas principais de PHM:** **1º Alarme Sustentado em `idx 532`** (ponto exato da literatura da NASA — Qiu et al., 2006) → **`RUL = 74,83 horas` (mais de 3 dias antes da quebra!)** e **`0` alarmes falsos sustentados** na validação.
  2. **O Fenômeno de *Healing* (`750..880`):** Após o pico em `705`, o erro recua temporariamente porque os rolos lixam e arredondam as bordas da trinca antes do lascamento final (`900+`).
  3. **Auditoria Offline (por que `Recall` e `ROC-AUC` entram aqui):** Explicação clara à turma — o treino foi 100% não supervisionado, mas como conhecemos o histórico da NASA *depois*, auditamos a consistência da detecção: **`Recall = 99,78%` (`450/451` arquivos de degradação acima do limiar, mesmo durante o *Healing*)** e **`ROC-AUC = 0,9989`** (separação quase perfeita entre saudável e falha independente do limiar).
- **Visual único:** 1 gráfico limpo em escala logarítmica do Erro de Reconstrução (MSE) de `0` a `981` com linha do Limiar, marcação do **1º Alarme (`idx 532 · RUL 74,83h`)** e faixa destacada do ***Healing* (`750..880`)**.

#### **Slide 16 — Explicabilidade Física: Por Que o Alarme Disparou no Arquivo 532?**
- **Ideia central:** Provar que o Autoencoder **não é caixa-preta**: decompondo o MSE feature por feature no arquivo `532`, calculamos a responsabilidade exata de cada variável:
  $$\text{Contribuição}(j) = 100\% \times \frac{(x_j - \hat{x}_j)^2}{\sum_{k=1}^{11} (x_k - \hat{x}_k)^2}$$
- **Descoberta física:** No 1º alarme (`idx 532`), **`b1_energy_high` (`2–5 kHz`) responde por `57,4%`** e **`b1_rms` por `32,1%`** (~`89,5%` do erro!), enquanto `b1_energy_bpfo` ainda está quase parada (`+0,51σ`). **Por quê?** Os primeiros choques da microtrinca são batidas curtíssimas que excitam primeiro a ressonância aguda da carcaça (`2–5 kHz`); só quando a trinca cresce o pico direto em `236,4 Hz` domina a FFT.
- **Visual único:** 1 gráfico limpo de barras horizontais ordenado da contribuição (%) de cada uma das 11 features no instante do 1º alarme (`idx 532`).

---

### Etapa KDD 6 — Conhecimento Extraído & Fechamento

#### **Slide 17 — Contexto Final: Nosso Baseline Simples vs. Modelos Clássicos e Avançados**
- **Ideia central:** Sem abrir matemática extra, contextualizar o resultado do nosso MLP baseline (média de 3 seeds: `42, 123, 456`):
  - **Supera modelos clássicos com folga:** Detecta em `idx 532` (`74,83h` RUL) — **`+11,5h` antes do PCA (`idx 601`, `63,33h`)** e **`+17,3h` antes do Isolation Forest (`idx 636`, `57,50h`)**.
  - **Empata em antecedência com arquiteturas muito mais complexas:** `LSTM` e `Conv1D` (`idx 535`, `74,33h`, 1ª janela de 5 arquivos) e modelos modernos da biblioteca `DeepOD` (`Deep SVDD`, `DIF`, `TranAD` — `532..535`).
- **Visual único:** 1 gráfico limpo horizontal comparando o **RUL no 1º Alarme (horas de antecedência)** entre `MLP Autoencoder (74,83h)`, `Deep SVDD / DIF (74,83h)`, `LSTM / Conv1D / TranAD (74,33h)`, `PCA (63,33h)` e `Isolation Forest (57,50h)`.

#### **Slide 18 — Síntese & 4 Lições Para Levar da Disciplina**
- **Ideia central:** Fechar a aula conectando toda a jornada KDD em 4 aprendizados práticos de Aprendizado Não Supervisionado:
  1. **Aprender só o "normal" funciona:** o gargalo latente de `4` números impediu a rede de decorar e permitiu detectar uma falha jamais vista.
  2. **Entender o dado + Física vence força bruta:** transformar vibração bruta em `11` features (Tempo + FFT) e padronizar por sensor (`Z-Score`) fez um MLP simples de `1.967` parâmetros empatar com modelos estado da arte.
  3. **Rigor metodológico evita ilusões:** limpeza do motor desligado, divisão temporal e *scaler* ajustado só no treino protegem contra *Data Leakage*.
  4. **IA não precisa ser caixa-preta:** decompor o erro de reconstrução mostra *qual* fenômeno físico disparou o alerta.
- **Visual único:** 4 cartões limpos numerados + link / QR Code para o portal interativo do projeto (`https://luan-bs.github.io/Autoencoder-Bearing-Anomaly-Detection/`).
