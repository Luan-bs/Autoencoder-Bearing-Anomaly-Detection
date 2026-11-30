# Experimentos e Resultados — Dataset 1 (`1st_test`, NASA IMS Bearings)

Este documento registra a metodologia, os achados da análise exploratória, o protocolo de pré-processamento, o treinamento de autoencoders neurais e os resultados da avaliação temporal no **Set 1 (`1st_test`)** do dataset **NASA IMS Bearings** (Frente A do projeto).

Diferentemente do Set 2 (`2nd_test`), que apresenta falha em apenas um rolamento (pista externa de B1), o **Set 1** possui **8 canais** (eixos ortogonais `X` e `Y` por rolamento), **24 lacunas reais de aquisição** ao longo de quase 35 dias e **dois rolamentos com falha em modos distintos ao final do ensaio**:
- **Rolamento 3 (`B3`):** falha na **pista interna** (*Inner Race* — frequência teórica $\text{BPFI} \approx 296{,}9\text{ Hz}$).
- **Rolamento 4 (`B4`):** falha nos **corpos rolantes** (*Rolling Element* — frequência teórica $2\times\text{BSF} \approx 278{,}4\text{ Hz}$).
- **Rolamentos 1 e 2 (`B1` e `B2`):** controles negativos sem falha primária registrada, úteis para monitorar acomodação da bancada e acoplamento mecânico (*cross-talk*).

Todo o fluxo foi executado de forma reproduzível nos notebooks [`01_EDA_set1.ipynb`](../notebooks/01_EDA_set1.ipynb), [`02_preprocess_set1.ipynb`](../notebooks/02_preprocess_set1.ipynb), [`03_modeling_set1.ipynb`](../notebooks/03_modeling_set1.ipynb) e [`04_set1_evaluation.ipynb`](../notebooks/04_set1_evaluation.ipynb).

### Resumo Executivo dos Resultados

| Rolamento | Modo de Falha | Arquitetura | Limiar ($P_{99}$ Validação) | Excedência na Validação | 1º Alarme Sustentado | Antecedência até `idx=2155` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **B3** (`b3_x`, `b3_y`) | Pista Interna ($\text{BPFI} \approx 296{,}9\text{ Hz}$) | `MLPAutoencoder` ($26 \to 32 \to 16 \to 4$) | `0,5938` | `1/44` (`2,27%`) | `idx=1812` (`22/11/2003 13:06:56`) | **`82,55 h`** |
| **B4** (`b4_x`, `b4_y`) | Corpos Rolantes ($2\times\text{BSF} \approx 278{,}4\text{ Hz}$) | `MLPAutoencoder` ($26 \to 32 \to 16 \to 4$) | `1,9899` | `1/44` (`2,27%`) | `idx=1480` (`19/11/2003 17:56:07`) | **`149,73 h`** (~6,24 dias) |

---

## 1. Setup Experimental, Integridade e Cronologia (`01_EDA_set1.ipynb`)

A bancada física é a mesma documentada em [`docs/data.md`](data.md): quatro rolamentos de dupla fileira **Rexnord ZA-2115** montados em eixo a **2.000 RPM** ($f_r \approx 33{,}33\text{ Hz}$) sob carga radial constante de **6.000 lbs**, lubrificação forçada e aquisição a **20.000 Hz** com **20.480 pontos por snapshot** ($\approx 1{,}024\text{ s}$).

| Parâmetro do Set 1 (`1st_test`) | Valor Observado |
| :--- | :--- |
| **Total de arquivos ASCII** | **2.156 snapshots** (`idx` de `0` a `2155`, sem duplicatas e 100% finitos) |
| **Canais por arquivo** | **8 canais:** `b1_x`, `b1_y`, `b2_x`, `b2_y`, `b3_x`, `b3_y`, `b4_x`, `b4_y` |
| **Início da coleta** | `2003-10-22 12:06:24` (`2003.10.22.12.06.24`) |
| **Fim da coleta** | `2003-11-25 23:39:56` (`2003.11.25.23.39.56`) |
| **Duração cronológica total** | **827,56 horas** (~34,48 dias) |
| **Cadência nominal** | ~5 min nos primeiros 43 arquivos (`idx 0..42`); ~10 min a partir de `idx 43` |
| **Timestamps repetidos** | `0` |

### 1.1 Lacunas de Aquisição (*Gaps*) e Fim do Ensaio

A detecção de intervalos anormais considera a mudança de cadência após o arquivo `42`, sinalizando lacuna quando $\Delta t > 1{,}5 \times \Delta t_{\text{esperado}}$ (`7,5 min` antes de `idx=43` e `15 min` depois):

- Foram identificados **25 intervalos** acima desse limiar: `idx=42` (`8,58 min`) na transição da cadência de 5 para 10 minutos e **24 lacunas reais $> 15\text{ min}$** causadas por interrupções na coleta.
- As interrupções variam de `39,95 min` (`idx=931`) até **`8.905,55 min` (`148,43 h` $\approx 6{,}18$ dias)** em `idx=156` (`2003-10-23 10:14:13` $\to$ `2003-10-29 14:39:46`), momento em que se observa um degrau de acomodação da bancada em todos os canais.
- **Lacuna crítica antes da falha de B4:** entre `idx=1434` (`2003-11-18 19:12:30`) e `idx=1435` (`2003-11-19 09:06:09`), houve uma interrupção de **`833,65 min` (`13,89 h`)**. A degradação inicial de B4 emerge logo após essa retomada.
- **Ausência de parada com motor desligado no fim:** ao contrário do Set 2 (onde o motor foi desligado nos índices `982..983` com $\text{RMS} < 0{,}002\text{ g}$), no último snapshot do Set 1 (`idx=2155`) os canais mantêm energia vibratória máxima (`b3_x = 0,5936 g`, `b3_y = 0,4960 g`, `b4_x = 0,2292 g`, `b4_y = 0,2099 g`). Por isso, todo o trecho até `2155` é mantido na avaliação.

> **Implicação metodológica:** como a série não possui cadência uniforme e contém 24 interrupções relevantes, todas as regras de suavização (mediana móvel) e de alarme sustentado no Set 1 são ***gap-aware*** (nunca cruzam lacunas) e a antecedência é calculada sobre os **timestamps reais**, não por contagem fixa de arquivos.

---

## 2. Engenharia de Features e Comportamento dos 8 Canais

Para cada snapshot e cada canal (`b1_x` a `b4_y`), extraem-se as **11 features canônicas** definidas em [`src/data/features.py`](../src/data/features.py) e [`configs/data.yaml`](../configs/data.yaml):

- **Domínio do tempo (5 features):** `rms`, `peak`, `p2p`, `crest_factor` e `kurtosis` (curtose de Pearson).
- **Domínio da frequência (6 bandas FFT via `rfft`):** `energy_low` ($0\text{–}500\text{ Hz}$), `energy_mid` ($500\text{–}2000\text{ Hz}$), `energy_high` ($2000\text{–}5000\text{ Hz}$), `energy_bpfo` ($216\text{–}256\text{ Hz}$), `energy_bpfi` ($272\text{–}322\text{ Hz}$) e `energy_bsf2x` ($255\text{–}302\text{ Hz}$).

### 2.1 Indicadores Espectrais de Banda Estreita para B3 e B4

Como as bandas canônicas largas de `bpfi` ($272\text{–}322\text{ Hz}$) e `bsf2x` ($255\text{–}302\text{ Hz}$) se sobrepõem fortemente entre $272$ e $302\text{ Hz}$, o EDA adicionou **2 indicadores específicos por eixo** nos rolamentos-alvo (`b3_x`, `b3_y` em torno de $296{,}9\text{ Hz}$ e `b4_x`, `b4_y` em torno de $278{,}4\text{ Hz}$), totalizando **26 features por rolamento** (11 canônicas $\times$ 2 eixos $+$ 2 espectrais estreitas $\times$ 2 eixos):

1. **Energia em banda estreita ($\pm 5\text{ Hz}$):** sinal centrado ($x - \bar{x}$), multiplicado por janela de Hann $w$, com potência normalizada por $\sum w^2$ e somada em $|f - f_{\text{alvo}}| \le 5{,}0\text{ Hz}$.
2. **Contraste espectral local:** razão entre o pico na banda de $\pm 5\text{ Hz}$ e a mediana do piso espectral em $\pm 25\text{ Hz}$, excluindo $\pm 8\text{ Hz}$ ao redor de ambas as frequências ($296{,}9\text{ Hz}$ e $278{,}4\text{ Hz}$).

### 2.2 Estatísticas dos 8 Canais (Baseline de Treino vs. Fim de Vida)

| Canal | Papel no Set 1 | RMS Treino `0..1310` ($\text{média} \pm \sigma$) | Curtose Treino (média / mediana) | RMS em `idx=2155` (EOL) | RMS Máximo Global |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **`b1_x`** | Controle negativo | `0,1501 ± 0,0082` | `3,99` / `3,98` | `0,1742` | `0,1750` |
| **`b1_y`** | Controle negativo | `0,1441 ± 0,0090` | `4,15` / `4,12` | `0,1580` | `0,1595` |
| **`b2_x`** | Controle negativo | `0,1472 ± 0,0059` | `3,24` / `3,24` | `0,2119` | `0,2119` |
| **`b2_y`** | Controle negativo | `0,1380 ± 0,0060` | `3,39` / `3,38` | `0,2016` | `0,2016` |
| **`b3_x`** | **Falha (Pista Interna)** | `0,1562 ± 0,0093` | `3,58` / `3,52` | **`0,5936`** | **`0,5936`** |
| **`b3_y`** | **Falha (Pista Interna)** | `0,1591 ± 0,0093` | `3,53` / `3,52` | **`0,4960`** | **`0,4960`** |
| **`b4_x`** | **Falha (Corpos Rolantes)** | `0,1340 ± 0,0096` | `4,12` / `4,02` | `0,2292` | `0,2373` |
| **`b4_y`** | **Falha (Corpos Rolantes)** | `0,1368 ± 0,0103` | `4,39` / `4,25` | `0,2099` | `0,2345` |

![Vibração RMS nos 8 canais do Set 1](img/set1_eda_rms_8_canais.png)
*Figura 1: Evolução do RMS nos 8 canais do Set 1 em horas decorridas. Observa-se o degrau inicial de acomodação após a lacuna de ~148 h (`idx=156`), o crescimento intermediário de B4 por volta de ~700 h e a escalada acentuada de B3 ao final da corrida, com propagação parcial (*cross-talk*) para B1 e B2.*

![Energia FFT nas frequências de defeito de B3 e B4](img/set1_eda_energia_defeito.png)
*Figura 2: Energia espectral em banda estreita ($\pm 5\text{ Hz}$) em torno de BPFI (`296,9 Hz`, B3) e $2\times\text{BSF}$ (`278,4 Hz`, B4), em escala logarítmica.*

![Contraste espectral em BPFI e 2xBSF](img/set1_eda_contraste_espectral.png)
*Figura 3: Contraste espectral (pico / mediana do piso local $\pm 25\text{ Hz}$) para B3 e B4. Nos estágios iniciais, o contraste oscila próximo ao piso de ruído, confirmando que a FFT direta isolada é pouco sensível para marcar o início da microtrinca.*

---

## 3. Detecção Exploratória de Início de Degradação e Split Temporal

### 3.1 Heurística Robusta (*Gap-Aware*) para Candidatos de Início

Para definir a fronteira do conjunto de teste antes de treinar qualquer modelo, o EDA aplicou uma regra conservadora sobre a **referência estável** `idx 700..1299` (evitando a acomodação inicial da bancada nos primeiros ~156 arquivos):

$$\text{Limiar}_{\text{EDA}} = \text{mediana}(x_{700..1299}) + 4 \times 1{,}4826 \times \text{MAD}(x_{700..1299})$$

Sobre a série suavizada com **mediana móvel causal de 15 snapshots** (reiniciada em cada lacuna), buscou-se a primeira sequência de **10 ultrapassagens consecutivas** a partir de `idx >= 1300`:

| Canal | Frequência-Alvo | Início por Curtose | Limiar Curtose (Mediana / MAD) | Início por RMS | Início por Energia Estreita |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **`b3_x`** | BPFI (`296,9 Hz`) | **`1825`** (`2003-11-22 15:16:56`) | `4,5445` (`3,6983` / `0,2116`) | `1872` | `None` |
| **`b3_y`** | BPFI (`296,9 Hz`) | `1843` | `3,9559` (`3,5321` / `0,1060`) | `1870` | `None` |
| **`b4_x`** | 2×BSF (`278,4 Hz`) | **`1452`** (`2003-11-19 13:16:07`) | `4,7402` (`3,8588` / `0,2203`) | `1300` *(descartado)* | `None` |
| **`b4_y`** | 2×BSF (`278,4 Hz`) | `1628` | `4,8519` (`4,0061` / `0,2115`) | `1452` | `None` |

**Interpretação física desses candidatos:**
- **Rolamento 4 (`idx=1452`):** a curtose de `b4_x` salta logo após a lacuna de `833,65 min` (`idx=1434 → 1435`), acompanhada pelo RMS de `b4_y` exatamente em `1452`. O disparo de RMS em `b4_x` no índice `1300` reflete deriva gradual de amplitude e não foi adotado como marco de falha. Como houve quase 14 horas sem coleta antes de `1435`, o instante físico exato de abertura do defeito nos corpos rolantes pode ter ocorrido dentro dessa lacuna.
- **Rolamento 3 (`idx=1825`):** a curtose de `b3_x` sobe de forma persistente em `1820–1825` (`6,79` em `1825`), seguida por `b3_y` (`1843`) e pelo RMS dos dois eixos (`1870–1872`), evoluindo rapidamente nos últimos dias até `0,5936 g` em `b3_x`.
- **Inspeção espectral direta:** nos snapshots próximos aos candidatos (`idx=1825` em `b3_x` e `idx=1452` em `b4_x`), o espectro FFT direto ainda se confunde com o espectro saudável (`idx=1000`), sem linha tonal inequívoca em `296,9 Hz` ou `278,4 Hz`; a amplificação espectral torna-se evidente no fim de vida (`idx=2155`). Isso reforça a necessidade de detectores multivariados não supervisionados no domínio combinado tempo+frequência (ou demodulação por envelope como trabalho futuro).

![Curtose de Pearson e candidatos de início](img/set1_eda_curtose_onsets.png)
*Figura 4: Curtose de Pearson (azul), mediana móvel causal de 15 pontos (laranja), limiar `mediana + 4 × 1,4826 × MAD` (vermelho tracejado) e candidatos de início sustentado (laranja pontilhado) para B3 e B4.*

| Espectro Direto — `B3_X` (BPFI `296,9 Hz`) | Espectro Direto — `B4_X` (`2×BSF` `278,4 Hz`) |
| :---: | :---: |
| ![Espectro FFT direto de B3-X](img/set1_eda_espectro_b3x.png) | ![Espectro FFT direto de B4-X](img/set1_eda_espectro_b4x.png) |
| *Figura 5: Espectro FFT direto de `b3_x` em `idx=1000` (saudável), `1825` (candidato EDA) e `2155` (fim de vida).* | *Figura 6: Espectro FFT direto de `b4_x` em `idx=1000` (saudável), `1452` (candidato EDA) e `2155` (fim de vida).* |

### 3.2 Split Temporal Aprovado e Congelado (`configs/labeling.yaml`)

A partir do candidato mais precoce ($\text{earliest} = 1452$), adotou-se um buffer simétrico de $\max(20,\; \lceil 0{,}03 \times 1452 \rceil) = 44$ snapshots para separar o fim do treino, a zona cinza, a validação e o início do teste, garantindo que a validação termine **antes** da primeira mudança sustentada de B4 (`1452`) e de B3 (`1825`):

```text
[           TREINO           ][  CINZA  ][   VAL   ][                 TESTE                 ]
 0 ───────────────────── 1310  1311─1354  1355─1398  1399 ───────────────────────────── 2155
  1.311 arq. (saudável)        44 arq.    44 arq.     757 arq. (inclui trecho pré-falha + falha)
```

| Partição | Índices | Snapshots | Timestamp Inicial | Timestamp Final | Uso no Protocolo |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Treino** | `0 .. 1310` | **1.311** | `2003-10-22 12:06:24` | `2003-11-17 22:32:30` | Ajuste do `StandardScaler` e treino do Autoencoder |
| **Zona Cinza** | `1311 .. 1354` | **44** | `2003-11-17 22:42:30` | `2003-11-18 05:52:30` | **Excluída** de todas as etapas (buffer de segurança) |
| **Validação** | `1355 .. 1398` | **44** | `2003-11-18 06:02:30` | `2003-11-18 13:12:30` | Seleção exclusiva do limiar ($P_{99}$) e taxa de falso alarme |
| **Teste** | `1399 .. 2155` | **757** | `2003-11-18 13:22:30` | `2003-11-25 23:39:56` | Avaliação temporal cega de alarmes e antecedência |

Split congelado em [`configs/labeling.yaml`](../configs/labeling.yaml) (`approved_by: "Owner (2026-11-22)"`, `frozen: true`) e registrado em [`data/processed/1st_test_split_proposal.json`](../data/processed/1st_test_split_proposal.json).

![Split temporal aprovado sobre B3 e B4](img/set1_eda_split_temporal.png)
*Figura 7: Sobreposição dos cortes temporais congelados (`train_end_idx=1310`, `val_start_idx=1355`, `test_start_idx=1399`) sobre as séries RMS dos eixos X e Y de B3 e B4.*

---

## 4. Pré-processamento sem Vazamento (`02_preprocess_set1.ipynb`)

O pré-processamento verifica a monotonicidade estrita das fronteiras, a contiguidade dos 2.156 índices (`0..2155`) e a ausência de valores ausentes (`NaN`). Em seguida, isola as features de cada rolamento-alvo de forma independente:

- **Rolamento B3:** 26 colunas (`b3_x_*`, `b3_y_*`, `b3_x_bpfi_energy/contrast`, `b3_y_bpfi_energy/contrast`).
- **Rolamento B4:** 26 colunas (`b4_x_*`, `b4_y_*`, `b4_x_bsf2x_energy/contrast`, `b4_y_bsf2x_energy/contrast`).
- **Padronização estrita:** um `StandardScaler` independente é ajustado **apenas** no treino (`0..1310`) de cada rolamento e salvo em `data/processed/1st_test_{b3,b4}_scaler.joblib`. Validação e teste são apenas transformados, sem vazar estatísticas futuras.

![Conferência dos cortes no pré-processamento](img/set1_preprocess_cortes.png)
*Figura 8: Conferência visual dos cortes congelados sobre `b3_x` e `b4_x` antes da exportação dos CSVs padronizados.*

---

## 5. Modelagem e Calibração de Limiar (`03_modeling_set1.ipynb`)

Para B3 e B4 separadamente, treinou-se um **`MLPAutoencoder`** (`src/models/autoencoder.py`) com a arquitetura simétrica:

$$\text{Entrada } (26) \xrightarrow{\text{Linear+GELU}} 32 \xrightarrow{\text{Linear+GELU}} 16 \xrightarrow{\text{Linear}} \text{Latente } (4) \xrightarrow{\text{Linear+GELU}} 16 \xrightarrow{\text{Linear+GELU}} 32 \xrightarrow{\text{Linear}} \text{Reconstrução } (26)$$

- **Parâmetros por modelo:** **2.942** parâmetros treináveis.
- **Hiperparâmetros de treino:** `60` épocas, `batch_size = 32`, otimizador `AdamW` (`lr = 1e-3`, `weight_decay = 1e-4`), função de perda **MSE** entre o vetor padronizado $x$ e sua reconstrução $\hat{x}$, com `seed = 42`.
- **Score de anomalia e limiar:** $\text{score}(x) = \frac{1}{26} \sum_{j=1}^{26} (x_j - \hat{x}_j)^2$. O limiar foi fixado exclusivamente como o **percentil 99 (`P99`) dos scores de validação** (`1355..1398`), resultando em **`0,5938`** (`0,593780`) para B3 e **`1,9899`** (`1,989916`) para B4.

### 5.1 Distribuição dos Scores de Reconstrução (MSE)

| Rolamento | Partição ($n$) | Média | Mediana | $P_{95}$ | $P_{99}$ | Máximo | Acima do Limiar |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **B3** *(limiar `0,5938`)* | Treino (`1.311`) | `0,2279` | `0,1973` | `0,4655` | `0,6384` | `1,5233` | `26/1311` (`1,98%`) |
| **B3** *(limiar `0,5938`)* | Validação (`44`) | `0,2511` | `0,2443` | `0,3913` | `0,5029` | `0,6623` | `1/44` (`2,27%`) |
| **B3** *(limiar `0,5938`)* | Teste (`757`) | `57,9108` | `0,6090` | `248,1316` | `1.285,6649` | `3.452,6597` | `382/757` (`50,46%`) |
| **B4** *(limiar `1,9899`)* | Treino (`1.311`) | `0,2938` | `0,2524` | `0,5956` | `0,8170` | `6,4800` | `1/1311` (`0,08%`) |
| **B4** *(limiar `1,9899`)* | Validação (`44`) | `0,4920` | `0,3990` | `0,7165` | `0,9613` | `2,7659` | `1/44` (`2,27%`) |
| **B4** *(limiar `1,9899`)* | Teste (`757`) | `38,4035` | `32,8991` | `87,0469` | `178,1548` | `837,1627` | `693/757` (`91,55%`) |

![Curvas de treino e distribuição dos scores de B3 e B4](img/set1_modeling_treino_scores.png)
*Figura 9: Esquerda — convergência da perda MSE durante as 60 épocas de treino (B3 atinge MSE ~0,23; B4 atinge ~0,30). Direita — histogramas de `log10(MSE)` para treino (verde), validação (azul) e teste (vermelho), com o limiar $P_{99}$ da validação marcado pela linha preta tracejada.*

---

## 6. Avaliação Temporal, Alarmes e Evidência Física (`04_set1_evaluation.ipynb`)

A detecção de alarme utiliza a regra de **alarme sustentado *gap-aware***: o primeiro bloco de **5 snapshots consecutivos** (`width = 5`) no conjunto de teste com `score > limiar`, mantendo índices estritamente contíguos (`diff == 1`) e intervalo entre snapshots adjacentes $\le 15\text{ min}$. Qualquer lacuna de coleta reinicia a contagem. A antecedência é medida pela diferença real de timestamp entre o 1º alarme e `idx=2155` (`2003-11-25 23:39:56`).

| Rolamento | Limiar ($P_{99}$ Val) | Falso Alarme (Val) | Excedência Pré-EDA (Teste) | Excedência Pós-EDA (Teste) | 1º Alarme Sustentado | Antecedência (h) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **B3** *(candidato EDA: `1825`)* | `0,5938` | `1/44` (`2,27%`) | `56/426` (`13,15%`) | `326/331` (`98,49%`) | **`1812`** (`2003-11-22 13:06:56`) | **`82,55 h`** |
| **B4** *(candidato EDA: `1452`)* | `1,9899` | `1/44` (`2,27%`) | `5/53` (`9,43%`) | `688/704` (`97,73%`) | **`1480`** (`2003-11-19 17:56:07`) | **`149,73 h`** |

*(Dados salvos em [`notebooks/models/set1_autoencoder/set1_evaluation_summary.csv`](../notebooks/models/set1_autoencoder/set1_evaluation_summary.csv).)*

![Scores de reconstrução e evidência física de B3 e B4](img/set1_evaluation_scores_evidencia.png)
*Figura 10: Painel comparativo final. À esquerda, série temporal do MSE de reconstrução com o limiar da validação (vermelho) e os marcos verticais de início do teste (cinza), candidato EDA (laranja) e 1º alarme sustentado do Autoencoder (roxo). À direita, evolução da energia espectral nas bandas estreitas de defeito (`bpfi` para B3 e `bsf2x` para B4).*

### 6.1 Análise Comparativa dos Resultados (B3 vs. B4)

1. **Ordem cronológica das falhas:** o **B4** inicia sua trajetória de degradação cerca de **67,18 horas (~2,8 dias) antes** do **B3** (`idx=1480` contra `idx=1812`), o que é coerente com a inspeção visual dos canais RMS (Figura 1) e com a maior taxa de excedência global no segmento de teste (`91,55%` em B4 vs. `50,46%` em B3).
2. **Comportamento de B4 (corpos rolantes):** logo após a lacuna de `833,65 min` (`1434 → 1435`), a curtose sinaliza mudança sustentada em `1452` e o `MLPAutoencoder` confirma o alarme sustentado **28 snapshots depois (`1480`)**, mantendo **97,73%** de excedência após o marco do EDA (`688/704`). O MSE cresce até um pico intenso próximo a `idx ~ 1750` (chegando a `837,16`), passa por um platô intermediário compatível com alisamento parcial de superfície em fadiga de corpos rolantes e volta a subir na reta final.
3. **Comportamento de B3 (pista interna):** o Autoencoder permanece majoritariamente abaixo do limiar durante a primeira metade do teste (com algumas excursões pontuais antes de `1812`, totalizando `13,15%` de excedência pré-EDA), e dispara o alarme sustentado em **`1812` — 13 snapshots antes do candidato conservador de curtose (`1825`)**, sustentando **98,49%** de excedência pós-EDA (`326/331`) e atingindo MSE máximo de `3.452,66` no fim do ensaio.
4. **Limitação da confirmação cinemática precoce pela FFT direta:** embora os dois modelos detectem com clareza a saída do regime saudável (~83 h e ~150 h antes do fim), os painéis da direita na Figura 10 e as Figuras 5–6 mostram que a energia direta em `296,9 Hz` e `278,4 Hz` só se destaca de forma inequívoca em estágios mais avançados.

---

## 7. Rigor Metodológico, Limitações e Próximos Passos

- **Por que não reportar ROC-AUC, Precision ou Recall supervisionados aqui?**
  O Set 1 não possui rótulo *ground truth* snapshot a snapshot, e o corte do conjunto de teste (`1399..2155`) foi posicionado propositalmente antes do início estimado de B4 (`1452`) e muito antes de B3 (`1825`). Portanto, o segmento de teste inclui centenas de snapshots ainda saudáveis — especialmente em B3 (`1399..1811`). Tratar todo o `test` como classe positiva distorceria essas métricas; as taxas de excedência pré e pós-EDA servem apenas como diagnóstico descritivo.
- **Incerteza introduzida pelas lacunas de coleta:**
  A ausência de coleta contínua (24 lacunas $> 15\text{ min}$, em especial a de `13,89 h` antes de `1435`) impede determinar o minuto exato de surgimento físico da microtrinca em B4. Todos os índices reportados referem-se à **primeira evidência observada**.
- **Escopo atual e evoluções planejadas:**
  - Os experimentos atuais no Set 1 foram executados com arquitetura `MLPAutoencoder` ($L=1$) e uma única semente (`seed = 42`).
  - Próximos passos naturais: (i) estender a avaliação para múltiplas seeds (`[42, 123, 456]`), (ii) comparar com `PCA`, `Isolation Forest`, `Conv1D` e `LSTM` respeitando fronteiras *gap-aware* para janelas $L > 1$, (iii) aplicar decomposição exata do MSE por feature no instante do 1º alarme, e (iv) incorporar análise de envelope (transformada de Hilbert) para confirmar precocemente BPFI e $2\times\text{BSF}$.

---

## 8. Mapa de Artefatos do Set 1

| Categoria | Arquivo | Descrição |
| :--- | :--- | :--- |
| **Notebooks** | [`01_EDA_set1.ipynb`](../notebooks/01_EDA_set1.ipynb) → [`04_set1_evaluation.ipynb`](../notebooks/04_set1_evaluation.ipynb) | Pipeline completo de EDA, pré-processamento, treino e avaliação |
| **Configuração** | [`configs/labeling.yaml`](../configs/labeling.yaml) | Split temporal congelado do `1st_test` |
| **Features & Split** | [`data/processed/1st_test_eda_features.csv`](../data/processed/1st_test_eda_features.csv), [`1st_test_split_proposal.json`](../data/processed/1st_test_split_proposal.json) | Tabela de features dos 8 canais e marcos do EDA |
| **Modelos & Scores** | `notebooks/models/set1_autoencoder/{b3,b4}.pt`, `*_scores.csv`, `*_threshold.json`, [`set1_evaluation_summary.csv`](../notebooks/models/set1_autoencoder/set1_evaluation_summary.csv) | Pesos PyTorch, limiares $P_{99}$, scores por split e resumo final |
| **Gráficos (`docs/img/`)** | `docs/img/set1_*.png` (10 figuras) | Cópias organizadas dos gráficos originalmente salvos em `reports/set1/` |
