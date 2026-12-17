# Contrato Offline, Service Worker e Instalação PWA — Obras Jooy v1.0

Este documento define os contratos de armazenamento local, sincronização em segundo plano (`F05` / `F07`) e detecção de instalação mobile (`F08`) executados no navegador do usuário.

---

## 1. Banco Local IndexedDB (`obras_jooy_offline_db`)

Utilizado em conjunto por `frontend/src/services/backgroundSync.ts` e pelo Service Worker `frontend/public/sw-background-sync.js`:

- **Nome do Banco:** `obras_jooy_offline_db` (versão `1`)
- **Object Store `fila_requisicoes` (`keyPath: 'idLocal'`):**
  - Armazena cada requisição criada sem internet com `idLocal`, `dados` (`CriarRequisicaoInput` incluindo `chaveIdempotencia`), `criadaEm`, `tentativas`, `ultimoErro` e `dadosExibicao`.
- **Object Store `config_sync` (`keyPath: 'chave'`):**
  - Chave `'auth'`: guarda `token` JWT atual e `apiBaseUrl` (ex.: `https://obras-jooy-backend.onrender.com/api`) para que o Service Worker possa autenticar o `POST /api/requisicoes` mesmo com a aba fechada.
  - Chave `'sincronizados_sw'`: guarda array `ids: string[]` dos `idLocal` já enviados com sucesso em background pelo Service Worker, consumido e limpo por `reconciliarFilaComServiceWorker()` quando o app volta ao primeiro plano.

---

## 2. Chaves de `localStorage` e `sessionStorage`

| Storage | Chave | Finalidade |
|---|---|---|
| `localStorage` | `almox.token`, `almox.usuario`, `almox.offline_session` | Sessão autenticada ativa e flag de operação em modo offline |
| `localStorage` | `obras_offline_credenciais_usuarios` | Mapa de credenciais offline com `salt` por aparelho + hash `SHA-256` (Web Crypto API) — nunca armazena senha em texto claro |
| `localStorage` | `obras_offline_requisicoes_pendentes` | Espelho síncrono da fila de pedidos pendentes para renderização instantânea na UI |
| `localStorage` | `obras_offline_cache_obras`, `obras_offline_cache_materiais`, `obras_offline_cache_ferramentas`, `obras_offline_cache_etapas_<areaId>` | Cache de leitura do catálogo para permitir criar requisições sem sinal no subsolo |
| `localStorage` | `obras_offline_ultima_sync_catalogo` | Timestamp ISO da última atualização bem-sucedida do catálogo |
| `sessionStorage` | `obras_pwa_banner_instalacao_dispensado` | Persiste o fechamento manual do banner de instalação na sessão atual |

---

## 3. Tags de Background Sync e Protocolo de Mensagens do Service Worker

### Tags Registradas no Workbox / Service Worker (`sw-background-sync.js`)
| Evento | Tag | Disparo | Comportamento |
|---|---|---|---|
| `sync` (`SyncManager`) | `obras-sync-requisicoes` | Imediato ao salvar requisição offline ou ao falhar envio por rede | Acorda em background no retorno de sinal (Chrome/Android), lê `fila_requisicoes` e envia `POST <apiBaseUrl>/requisicoes` com `Authorization: Bearer <token>` e `Idempotency-Key`. Trata `200/201` e `409` como concluídos e reagenda em falhas de rede ou HTTP `5xx`. |
| `periodicsync` (`PeriodicSyncManager`) | `obras-periodic-catalog-sync` | Intervalo mínimo de `12h` (`INTERVALO_PERIODIC_BG_SYNC_MS`) quando permitido | Processa fila pendente e atualiza endpoints de obras, materiais e ferramentas em segundo plano. |
| Timer em uso (`useOfflineSync`) | `setInterval` (`5 min`) | `INTERVALO_SYNC_CATALOGO_MS = 300000 ms` | Mantém catálogo e fila sincronizados silenciosamente enquanto o app está aberto. |
| Foco / Rede (Fallback Universal iOS) | `online` + `visibilitychange` | Imediato ao recuperar sinal ou desbloquear a tela | Reconcilia itens enviados pelo SW, envia fila pendente e atualiza catálogo se expirado (> 5 min). |

### Mensagens `postMessage` (SW ↔ Cliente)
- **Cliente → SW:** `{ type: 'OBRAS_TRIGGER_SW_SYNC' }` (fallback quando `SyncManager` não existe).
- **SW → Clientes:**
  - `{ type: 'OBRAS_BG_SYNC_ITEM_ENVIADO', idLocal }` — remove item específico da fila da UI e invalida queries TanStack Query (`['requisicoes']`, `['estoque']`).
  - `{ type: 'OBRAS_BG_SYNC_COMPLETED', sincronizadas, timestamp }` — dispara reconciliação geral.
  - `{ type: 'OBRAS_PERIODIC_SYNC_COMPLETED', timestamp }` — atualiza caches do catálogo.

---

## 4. Contrato de Detecção Mobile e Banner de Instalação (`F08`)

Implementado em `frontend/src/hooks/usePwaInstallPrompt.ts` e `frontend/src/components/PwaInstallBanner.tsx`:

1. **Classificação via `User-Agent` (`detectarPlataformaPorUserAgent`):**
   - `ios`: `/iPhone|iPad|iPod/i` ou `/Macintosh/i` com `maxTouchPoints > 1` (iPadOS 13+).
   - `android`: `/Android/i`.
   - `outro_mobile`: `/webOS|BlackBerry|IEMobile|Opera Mini|Mobile/i`.
   - `desktop`: demais navegadores (banner nunca é exibido).
2. **Detecção de App Instalado (`verificarModoStandalone`):**
   - Retorna `true` se `navigator.standalone === true` (iOS), `matchMedia('(display-mode: standalone)').matches`, `matchMedia('(display-mode: fullscreen)').matches` ou `document.referrer.includes('android-app://')`.
3. **Regra de Exibição:** `deveExibirBanner = isMobile && !isStandalone && !foiDispensado`.
4. **Posicionamento:** card flutuante fixo (`fixed top-3 inset-x-3 z-50`), garantindo `0px` de impacto na altura da tela de Login. No Android com `beforeinstallprompt`, exibe botão direto **Instalar Aplicativo**; no iOS e demais navegadores, exibe botão **Como instalar** que expande os 2 passos de compartilhamento para a Tela de Início.
