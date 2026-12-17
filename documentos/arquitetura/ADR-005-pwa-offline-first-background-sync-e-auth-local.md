---
numero: 5
titulo: Arquitetura PWA Offline-First com Background Sync Nativo, IndexedDB, Auth Local e Deteccao Mobile
status: aceito
data: 2026-11-16
autores: ["Equipe Obras Jooy"]
aplica_a: ["frontend/public/sw-background-sync.js", "frontend/src/services/backgroundSync.ts", "frontend/src/services/offlineStorage.ts", "frontend/src/hooks/useOfflineSync.ts", "frontend/src/hooks/usePwaInstallPrompt.ts", "frontend/src/components/PwaInstallBanner.tsx", "frontend/vite.config.ts"]
tags: ["pwa", "offline", "service-worker", "mobile", "background-sync"]
---

# ADR-005 — Arquitetura PWA Offline-First com Background Sync Nativo, IndexedDB, Auth Local e Detecção Mobile

## Contexto

Canteiros de obras possuem zonas de sombra de sinal 4G/Wi-Fi (subsolos, garagens, lajes concretadas e áreas periféricas). O encarregado precisa conseguir abrir o aplicativo, autenticar-se e registrar pedidos mesmo totalmente desconectado — e, ao sair da área de sombra, os pedidos devem subir automaticamente sem exigir ação manual. Além disso, durante a orientação docente, foram definidas duas evoluções essenciais:
1. Agendamento nativo de sincronização em segundo plano no Service Worker (*Background Sync / Periodic Sync*) para envio sem abrir o aplicativo.
2. Detecção via `User-Agent` e `display-mode` quando o operador acessa pelo navegador do celular (fora do app instalado), exibindo um banner compacto orientando a instalação na Tela de Início.

## Decisão

1. **Armazenamento Offline Duplo (`localStorage` + `IndexedDB`):** cada requisição criada sem conexão é salva no `localStorage` (para resposta síncrona da interface) e espelhada no banco `IndexedDB` (`obras_jooy_offline_db`, stores `fila_requisicoes` e `config_sync`) para acesso direto pelo Service Worker, que não possui acesso a `localStorage`.
2. **Service Worker com Background Sync (`sw-background-sync.js`):** injetado no Workbox via `importScripts`. Ao criar um pedido offline, o cliente registra `registration.sync.register('obras-sync-requisicoes')`. No Chrome/Android, assim que a rede volta, o Service Worker acorda em segundo plano (mesmo com o app fechado), lê a fila do IndexedDB, dispara `POST /api/requisicoes` com `Idempotency-Key` e registra o ID sincronizado para reconciliação com a UI.
3. **Estratégia Híbrida para iOS/Safari e Atualização Periódica de Catálogo:** como a Apple restringe `SyncManager` com app suspenso, `useOfflineSync` aciona envio imediato nos eventos `online` e `visibilitychange` (ao desbloquear/focar o app). O catálogo de obras, materiais e ferramentas é atualizado ao focar a tela (quando expirado) e a cada **5 minutos** (`INTERVALO_SYNC_CATALOGO_MS`) em uso, além de registrar `PeriodicSyncManager` (`obras-periodic-catalog-sync`, 12 h) quando suportado.
4. **Autenticação Offline Segura (`PR #19`):** no primeiro login online, o app gera um `salt` aleatório por dispositivo e calcula `SHA-256` via Web Crypto API (`crypto.subtle.digest`), permitindo reautenticação offline sem armazenar senha em texto claro.
5. **Banner Flutuante Inteligente de Instalação (`F08`):** `usePwaInstallPrompt` combina `navigator.userAgent` (distinguindo `ios`, `android`, `outro_mobile` e `desktop`) com `verificarModoStandalone()` (`matchMedia('(display-mode: standalone)')` e `navigator.standalone`). O `PwaInstallBanner` é exibido como card flutuante compacto (`position: fixed`) apenas em navegadores móveis fora do modo instalado, oferecendo instalação direta (`beforeinstallprompt`) no Android ou tutorial recolhível (*Compartilhar -> Adicionar à Tela de Início*) no iOS, sem empurrar a tela de Login.

## Consequências

### Positivas
- Operação contínua em subsolos sem perda de pedidos e sem duplicação (protegida por `Idempotency-Key` e tratamento de HTTP `409`).
- Experiência nativa em tela cheia em Android e iOS (com `apple-touch-icon` em PNG e `pt-safe` para Dynamic Island/Notch).

### Negativas
- Exige reconciliação cuidadosa entre `IndexedDB` e `localStorage` ao retornar ao aplicativo (implementada em `reconciliarFilaComServiceWorker`).

### Riscos Mitigados
- Risco de tela de login esticada no mobile mitigado pela adoção de banner flutuante compacto (`PR #28`).
- Risco de ícone distorcido/cortado no iOS mitigado pelo uso de ícones PNG rasterizados 180x180 / 192x192 e `apple-mobile-web-app-status-bar-style=default` (`PR #25`).
