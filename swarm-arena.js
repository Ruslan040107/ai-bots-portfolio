(() => {
  'use strict';

  const IS_EN = document.documentElement.lang === 'en';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const RUB_PER_USD = 92;
  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TXT = IS_EN ? {
    run: '▶ Run Swarm',
    stop: '⏹ Stop',
    replay: '↻ Replay',
    faultIdle: '⚡ Inject Failure',
    faultArmed: '⚡ Failure Armed (Run to trigger)',
    faultLive: '⚡ Trigger Fault Now',
    faultQueued: '⚡ Fault Triggered!',
    fbOn: 'Fallback model: ON',
    fbOff: 'Fallback model: OFF',
    speed1: 'Speed: 1x',
    speed2: 'Speed: 2x',
    copy: 'Copy code',
    copied: 'Copied!',
    showCode: 'Preview code',
    hideCode: 'Hide code',
    states: { idle: 'IDLE', thinking: 'THINK', done: 'DONE', error: 'ERROR', fallback: 'FALLBACK' },
    runStates: { idle: 'IDLE', thinking: 'RUNNING', done: 'COMPLETED', error: 'DEGRADED', fallback: 'RECOVERED' },
    nodes: {
      router: { title: 'Router', role: 'Task Decomposer' },
      researcher: { title: 'Researcher', role: 'Context & Data' },
      coder: { title: 'Coder', role: 'Execution & Math' },
      critic: { title: 'Critic / QA', role: 'Fact & Schema Gate' },
      reviewer: { title: 'Reviewer', role: 'Editorial Polish' },
      output: { title: 'Final Output', role: 'Verified Artifact' }
    },
    insp: {
      model: 'Model',
      tokens: 'Tokens',
      latency: 'Latency',
      systemPrompt: 'System Prompt',
      inputPayload: 'Input Payload',
      agentOutput: 'Agent Output',
      waiting: 'Waiting for execution. Click "Run Swarm" to inspect live output.',
      bypassed: 'Bypassed in Fast 4-node topology to minimize latency and cost.',
      noTrace: 'No events yet. Run any scenario to inspect real-time orchestration logs.',
      noOutput: 'Final deliverable will appear here once the swarm finishes.',
      retriesSuffix: 'retries'
    },
    cbClosed: 'CB: CLOSED · 0 faults',
    cbOpen: 'CB: OPEN · retrying upstream',
    cbRecovered: 'CB: RECOVERED · fallback active',
    cbDegraded: 'CB: OPEN · fallback disabled',
    verdictReady: 'Ready to benchmark',
    verdictRunning: 'Benchmarking live...',
    verdictPass: 'Swarm +27% reliability · faster',
    verdictRecovered: 'Swarm recovered · Monolith failed',
    verdictDegraded: 'Fallback OFF · Enable to auto-heal',
    noteDefault: 'A monolithic prompt mixes research, math, and self-checking in one context: a single API timeout or hallucination ruins the entire output. A swarm isolates each role, routes cheap models where possible, and catches defects before delivery.',
    noteRecovered: 'Fault injection proved the difference: the single monolithic call crashed on HTTP 502 / leaked an unverified defect, while the swarm tripped its circuit breaker, switched to a fallback model, and passed Critic QA.',
    noteDegraded: 'HTTP 502 exhausted all retries because Fallback model is OFF. Toggle "Fallback model: ON" and re-run to watch automatic failover recover the pipeline.',
    tokensSub: (i, o) => `in ${i} · out ${o}`,
    latSub: (saved) => saved > 0 ? `saved ~${saved} ms via parallel` : 'sequential path',
    costSub: (rub) => `${rub.toFixed(2)} ₽ per run`,
    resSub: 'faults · auto-recoveries',
    monoFailed: '0% (CRASH)',
    defaultCustom: 'Audit 50 SaaS onboarding reviews and build a prioritized UX fix plan',
    trace: {
      start: (name, topo) => `Orchestrator started "${name}" [${topo}]`,
      stopped: 'Simulation stopped by user.',
      routerDone: (branches) => `Router decomposed task into ${branches}`,
      parallelLaunch: 'Launching Researcher and Coder concurrently via asyncio.gather()',
      nodeDone: (title, ms, tok) => `${title} completed in ${ms} ms (${tok} tok)`,
      userFault: 'User injected live fault into active pipeline!',
      http502: (title) => `[FAULT] ${title} upstream HTTP 502 Bad Gateway (timeout 2400 ms) -> Circuit Breaker OPEN`,
      retry: (title, n, max, wait) => `[RETRY] ${title} attempt ${n}/${max} after ${wait} ms exponential backoff`,
      fallbackSwitch: (title, model) => `[FALLBACK] Switching ${title} to ${model} via healthy provider route`,
      fallbackFail: (title) => `[DEGRADED] ${title} retries exhausted and fallback is OFF`,
      criticReject: (reason) => `[QA REJECT] Critic blocked output: ${reason}`,
      criticLoop: 'Routing targeted fix request back to Coder (Critic -> Coder feedback edge)',
      criticPass: 'Critic QA verified schema, constraints, and facts -> PASS',
      dualCheck: 'Strict Dual-Review: Reviewer cross-checking Researcher evidence against Critic notes',
      finished: (ms, tok) => `Pipeline finished in ${ms} ms wall-clock (${tok} total tokens)`
    }
  } : {
    run: '▶ Запустить рой',
    stop: '⏹ Стоп',
    replay: '↻ Повторить',
    faultIdle: '⚡ Инъекция сбоя',
    faultArmed: '⚡ Сбой заряжен (жми Запуск)',
    faultLive: '⚡ Вбросить сбой сейчас',
    faultQueued: '⚡ Сбой активирован!',
    fbOn: 'Fallback-модель: ВКЛ',
    fbOff: 'Fallback-модель: ВЫКЛ',
    speed1: 'Скорость: 1x',
    speed2: 'Скорость: 2x',
    copy: 'Копировать код',
    copied: 'Скопировано!',
    showCode: 'Показать код',
    hideCode: 'Скрыть код',
    states: { idle: 'ЖДЁТ', thinking: 'ДУМАЕТ', done: 'ГОТОВО', error: 'СБОЙ', fallback: 'FALLBACK' },
    runStates: { idle: 'IDLE', thinking: 'РАБОТАЕТ', done: 'ЗАВЕРШЕНО', error: 'ДЕГРАДАЦИЯ', fallback: 'ВОССТАНОВЛЕН' },
    nodes: {
      router: { title: 'Router', role: 'Декомпозитор' },
      researcher: { title: 'Researcher', role: 'Сбор и факты' },
      coder: { title: 'Coder', role: 'Расчёт и синтез' },
      critic: { title: 'Critic / QA', role: 'Контроль качества' },
      reviewer: { title: 'Reviewer', role: 'Редактура' },
      output: { title: 'Final Output', role: 'Готовый итог' }
    },
    insp: {
      model: 'Модель',
      tokens: 'Токены',
      latency: 'Задержка',
      systemPrompt: 'Системный промпт',
      inputPayload: 'Входной payload',
      agentOutput: 'Ответ агента',
      waiting: 'Ожидает запуска. Нажмите «Запустить рой», чтобы увидеть работу узла.',
      bypassed: 'Узел пропущен в быстром 4-узловом контуре для снижения задержки и стоимости.',
      noTrace: 'Событий пока нет. Запустите сценарий, чтобы наблюдать трассировку оркестратора.',
      noOutput: 'Финальный артефакт появится здесь после завершения работы роя.',
      retriesSuffix: 'повтора'
    },
    cbClosed: 'CB: CLOSED · 0 сбоев',
    cbOpen: 'CB: OPEN · ретрай узла',
    cbRecovered: 'CB: RECOVERED · активен fallback',
    cbDegraded: 'CB: OPEN · fallback выключен',
    verdictReady: 'Готов к замеру',
    verdictRunning: 'Идёт замер...',
    verdictPass: 'Рой +27% к надёжности · быстрее',
    verdictRecovered: 'Рой восстановился · Монолит упал',
    verdictDegraded: 'Fallback ВЫКЛ · Включите для авто-лечения',
    noteDefault: 'Монолитный промпт смешивает сбор данных, расчёты и самопроверку в одном контексте: при таймауте API или галлюцинации весь ответ ломается целиком. В рое каждый агент решает узкую задачу, а Critic и circuit-breaker ловят ошибки до выдачи.',
    noteRecovered: 'Инъекция сбоя показала разницу наглядно: одиночный монолитный запрос упал с 502 или пропустил дефект в ответ, а рой сработал по circuit-breaker, переключил узел на fallback-модель и прошёл проверку Critic QA.',
    noteDegraded: 'После серии ретраев HTTP 502 пайплайн перешёл в деградацию, потому что Fallback-модель выключена. Включите «Fallback-модель: ВКЛ» и повторите прогон, чтобы увидеть авто-восстановление.',
    tokensSub: (i, o) => `вход ${i} · выход ${o}`,
    latSub: (saved) => saved > 0 ? `экономия ~${saved} ms за счёт параллели` : 'последовательный контур',
    costSub: (usd) => `$${usd.toFixed(4)} за прогон`,
    resSub: 'сбоев · авто-восстановлений',
    monoFailed: '0% (ПАДЕНИЕ)',
    defaultCustom: 'Проанализировать 50 отзывов на кофейню и собрать план правок по приоритету',
    trace: {
      start: (name, topo) => `Оркестратор запустил сценарий «${name}» [${topo}]`,
      stopped: 'Симуляция остановлена пользователем.',
      routerDone: (branches) => `Router разбил задачу на ${branches}`,
      parallelLaunch: 'Параллельный запуск Researcher и Coder через asyncio.gather()',
      nodeDone: (title, ms, tok) => `${title} завершил работу за ${ms} ms (${tok} tok)`,
      userFault: 'Пользователь вбросил живой сбой в активный пайплайн!',
      http502: (title) => `[СБОЙ] ${title} получил HTTP 502 Bad Gateway (таймаут 2400 ms) -> Circuit Breaker OPEN`,
      retry: (title, n, max, wait) => `[РЕТРАЙ] ${title} попытка ${n}/${max} через ${wait} ms (exponential backoff)`,
      fallbackSwitch: (title, model) => `[FALLBACK] Переключаю ${title} на резервную модель ${model}`,
      fallbackFail: (title) => `[ДЕГРАДАЦИЯ] ${title} исчерпал лимит ретраев, а fallback отключён`,
      criticReject: (reason) => `[QA ОТКЛОНЕНО] Critic заблокировал ответ: ${reason}`,
      criticLoop: 'Отправляю точечный запрос на исправление обратно в Coder (ребро Critic -> Coder)',
      criticPass: 'Critic QA проверил схему, ограничения и расчёты -> PASS',
      dualCheck: 'Режим Dual-Review: Reviewer сверяет источники Researcher с замечаниями Critic',
      finished: (ms, tok) => `Пайплайн завершён за ${ms} ms wall-clock (всего ${tok} токенов)`
    }
  };

  const MODELS = {
    router: { primary: 'gpt-4o-mini', fallback: 'llama-3.1-8b', inRate: 0.15, outRate: 0.60 },
    researcher: { primary: 'claude-3.5-sonnet', fallback: 'gpt-4o-mini', inRate: 3.00, outRate: 15.00 },
    coder: { primary: 'claude-3.5-sonnet', fallback: 'deepseek-v3-fb', inRate: 3.00, outRate: 15.00 },
    critic: { primary: 'gpt-4o-mini', fallback: 'qwen-2.5-32b', inRate: 0.15, outRate: 0.60 },
    reviewer: { primary: 'gpt-4o-mini', fallback: 'claude-haiku-fb', inRate: 0.15, outRate: 0.60 },
    output: { primary: 'schema-pack', fallback: 'schema-pack', inRate: 0.0, outRate: 0.0 }
  };

  const NODE_LAYOUT = {
    router: { cx: 96, cy: 220 },
    researcher: { cx: 336, cy: 104 },
    coder: { cx: 336, cy: 336 },
    critic: { cx: 584, cy: 122 },
    reviewer: { cx: 584, cy: 318 },
    output: { cx: 824, cy: 220 }
  };

  const CARD_W = 164;
  const CARD_H = 92;

  const EDGES = [
    { id: 'e-r-res', from: 'router', to: 'researcher', d: 'M 178 202 C 222 202, 212 104, 250 104' },
    { id: 'e-r-cod', from: 'router', to: 'coder', d: 'M 178 238 C 222 238, 212 336, 250 336' },
    { id: 'e-res-cri', from: 'researcher', to: 'critic', d: 'M 418 104 C 460 104, 460 112, 498 112' },
    { id: 'e-cod-cri', from: 'coder', to: 'critic', d: 'M 418 320 C 468 320, 456 142, 498 142' },
    { id: 'e-res-rev', from: 'researcher', to: 'reviewer', d: 'M 418 126 C 470 126, 454 298, 498 298', strictOnly: true },
    { id: 'e-cod-rev', from: 'coder', to: 'reviewer', d: 'M 418 342 C 460 342, 460 330, 498 330' },
    { id: 'e-cri-rev', from: 'critic', to: 'reviewer', d: 'M 584 168 C 584 218, 584 224, 584 268' },
    { id: 'e-cri-cod', from: 'critic', to: 'coder', d: 'M 540 168 C 516 242, 474 266, 422 296', feedback: true, label: 'QA LOOP', lx: 484, ly: 244 },
    { id: 'e-cri-out', from: 'critic', to: 'output', d: 'M 666 122 C 710 122, 700 204, 738 204', fastOnly: true },
    { id: 'e-rev-out', from: 'reviewer', to: 'output', d: 'M 666 318 C 710 318, 700 236, 738 236' }
  ];

  function getScenarios() {
    if (IS_EN) {
      return {
        wb_audit: {
          name: 'WB/Ozon Card Audit',
          task: 'Audit Wildberries SKU 184920411 (Vitamin C Serum 30 ml, CTR 2.4%, CR 3.8%, price 890 RUB) against top-5 competitors and generate slide & SEO fixes.',
          criticDefect: 'Proposed title length is 73 chars (WB strict limit is 60 chars) and margin ignored 4% buyout-return logistics.',
          nodes: {
            router: {
              prompt: 'Split marketplace audit into parallel tracks: (1) top-5 competitor pricing/CTR/USP benchmark, (2) SEO keyword gap + unit economics margin model.',
              input: 'SKU: 184920411 | Vitamin C 15% Serum 30ml | Price: 890 RUB | CTR: 2.4% | CR: 3.8%',
              output: '{\n  "plan": ["researcher: top5_competitors", "coder: seo_and_margin"],\n  "constraints": {"wb_title_max": 60, "target_margin_pct": 22},\n  "priority": "high_ctr_drop"\n}',
              inTok: 190, outTok: 120, ms: 420
            },
            researcher: {
              prompt: 'Analyze top-5 Vitamin C serum listings on WB/Ozon. Extract median price, first-slide hooks, and recurring negative review triggers.',
              input: 'Category: Facial Serums | Benchmark SKU 184920411 vs Top-5 leaders',
              output: 'Top-5 Benchmark:\n- Median price: 840 RUB (our 890 RUB is +6%)\n- Top-3 cover hooks: "15% Ascorbic + Ferulic", dark amber UV glass badge, before/after tone metric\n- Main negative review cluster (31%): dropper leaks & oxidation smell -> add "airtight UV glass" badge on slide 2.',
              inTok: 460, outTok: 310, ms: 960
            },
            coder: {
              prompt: 'Compute unit economics (commission 19%, logistics 68 RUB, COGS 215 RUB, return factor 4%) and generate SEO title + structured 5-slide rewrite JSON.',
              input: 'Price: 890 RUB | COGS: 215 RUB | Logistics: 68 RUB | Commission: 19%',
              output: '{\n  "unit_econ": {"net_profit_rub": 344, "margin_pct": 38.6},\n  "seo_title": "Vitamin C 15% Face Serum 30ml Glow & Anti-Spot UV Glass",\n  "missing_keywords": ["ferulic acid", "pigment spots", "radiance"],\n  "slide_1_cta": "15% Vitamin C + Ferulic · Visible glow in 14 days"\n}',
              outputFixed: '{\n  "unit_econ": {"net_profit_rub": 318, "margin_pct": 35.7, "returns_adj_pct": 4.0},\n  "seo_title": "Vitamin C 15% Face Serum 30ml Anti-Spot Glow (54 chars)",\n  "missing_keywords": ["ferulic acid", "pigment spots", "radiance"],\n  "slide_1_cta": "15% Vitamin C + Ferulic · Airtight UV Glass"\n}',
              inTok: 420, outTok: 340, ms: 1080
            },
            critic: {
              prompt: 'Verify strict WB listing rules: title <= 60 chars, no banned medical claims, unit economics includes return logistics, JSON valid.',
              input: 'Researcher benchmark + Coder SEO & unit economics JSON',
              output: 'QA Checklist:\n[PASS] Title length: 54 / 60 chars\n[PASS] Zero banned medical claims\n[PASS] Unit margin includes 4% return logistics (318 RUB net)\n[PASS] Cover addresses #1 negative review (UV glass / leakproof).',
              inTok: 580, outTok: 190, ms: 540
            },
            reviewer: {
              prompt: 'Format approved audit into a concise action checklist for a marketplace manager and designer.',
              input: 'Verified audit payload from Critic + Researcher insights',
              output: 'Manager Action Brief:\n1. Cover slide: swap generic text for "15% Vitamin C + Ferulic" + UV dropper badge (target CTR 2.4% -> 4.1%).\n2. SEO title (54 chars): add "ferulic acid" & "pigment spots" to description.\n3. Margin guard: floor promo price is 790 RUB (net >= 238 RUB).',
              inTok: 430, outTok: 240, ms: 590
            },
            output: {
              prompt: 'Assemble final JSON + Markdown artifact.',
              input: 'Approved Reviewer brief + telemetry',
              output: 'AUDIT COMPLETE · SKU 184920411\n----------------------------------------\nNet Margin: 318 RUB (35.7% incl. 4% returns)\nPromo Floor: 790 RUB\nSEO Title (54/60): Vitamin C 15% Face Serum 30ml Anti-Spot Glow\n\nPriority Slide Fixes:\n1. Slide 1: High-contrast "15% Vit C + Ferulic" badge + dark UV glass visual.\n2. Slide 2: Address top 31% complaint with leakproof pipette close-up.\n3. Description: Inject 3 high-frequency missing queries (ferulic acid, pigment spots, radiance).',
              inTok: 120, outTok: 150, ms: 210
            }
          }
        },
        hr_screen: {
          name: 'HR Resume Screening',
          task: 'Screen Senior Python/FastAPI backend resume (5 yrs exp, PostgreSQL, Redis, aiogram) against fintech role rubric and generate weighted score + interview questions.',
          criticDefect: 'Coder awarded full 20/20 on Kubernetes despite CV mentioning K8s only in a 2-week pet project.',
          nodes: {
            router: {
              prompt: 'Decompose candidate screening into (1) fact/claim extraction from CV, (2) rubric scoring math + targeted interview question synthesis.',
              input: 'Role: Senior Python/FastAPI Backend | Rubric: Python 30%, SQL 25%, Async/Queues 25%, K8s/Ops 20%',
              output: '{\n  "plan": ["researcher: claim_extraction", "coder: rubric_scoring"],\n  "strict_evidence": true,\n  "min_pass_score": 78\n}',
              inTok: 175, outTok: 110, ms: 390
            },
            researcher: {
              prompt: 'Extract concrete production metrics, stack tenure, and unverified claims from candidate resume.',
              input: 'CV: Alexey M. | 5.2 yrs Python | FastAPI 3 yrs | Postgres 4 yrs | K8s listed under "Side Projects"',
              output: 'Verified Production Evidence:\n- FastAPI + asyncio: 3.1 yrs, 1,200 RPS billing service\n- PostgreSQL: query tuning, partitioning, p95 cut 420ms -> 65ms\n- Gap flagged: Kubernetes appears only in 1 personal pet repo (no prod cluster ownership).',
              inTok: 510, outTok: 290, ms: 890
            },
            coder: {
              prompt: 'Calculate weighted score (0-100) per rubric and generate 3 deep technical interview questions targeting weak spots.',
              input: 'Rubric weights + Candidate profile',
              output: '{\n  "scores": {"python": 28, "sql": 24, "async": 23, "k8s": 11},\n  "total_score": 86,\n  "decision": "SHORTLIST",\n  "questions": ["Explain Postgres lock queues on ALTER TABLE", "How do you prevent connection pool starvation under FastAPI?", "Walk through a zero-downtime rollout in Docker/K8s"]\n}',
              outputFixed: '{\n  "scores": {"python": 28, "sql": 24, "async": 23, "k8s": 9},\n  "total_score": 84,\n  "decision": "SHORTLIST_WITH_OPS_PROBE",\n  "questions": ["How did you cut Postgres p95 from 420ms to 65ms?", "FastAPI async worker starvation & backpressure design", "Verify K8s prod gap: readiness probes & PodDisruptionBudget"]\n}',
              inTok: 390, outTok: 320, ms: 980
            },
            critic: {
              prompt: 'Audit scoring fairness: ensure every rubric point is backed by production evidence and no bias or hallucinated tenure exists.',
              input: 'Researcher evidence + Coder scorecard JSON',
              output: 'QA Verification:\n[PASS] Rubric weights sum to 100%\n[PASS] K8s downgraded to 9/20 (matches non-prod evidence)\n[PASS] Zero demographic bias markers\n[PASS] Interview probes map directly to CV gaps.',
              inTok: 540, outTok: 185, ms: 510
            },
            reviewer: {
              prompt: 'Write a crisp hiring-manager summary with clear verdict and 30-minute tech screen agenda.',
              input: 'Approved scorecard + Critic verification',
              output: 'Hiring Manager Brief:\nCandidate: Alexey M. - Score 84/100 (Shortlist).\nStrengths: Strong FastAPI + high-load Postgres tuning.\nRisk to verify: No production Kubernetes ownership - allocate 10 min of tech screen to container ops & incident debugging.',
              inTok: 400, outTok: 215, ms: 540
            },
            output: {
              prompt: 'Package final ATS JSON + hiring brief.',
              input: 'Reviewer brief + validated scorecard',
              output: 'CANDIDATE SCORECARD · 84 / 100 (SHORTLIST)\n----------------------------------------\nPython/FastAPI: 28/30 | PostgreSQL: 24/25\nAsync/Queues:   23/25 | K8s/Ops:     9/20 (gap flagged)\n\nNext Step: 45-min technical interview.\nFocus Probes:\n1. Live review of Postgres p95 tuning (420ms -> 65ms).\n2. Asyncio backpressure & Redis queue retry strategy.\n3. Practical container healthchecks & deployment rollback.',
              inTok: 115, outTok: 145, ms: 200
            }
          }
        },
        devops_triage: {
          name: 'DevOps Incident Triage',
          task: 'Triage checkout-api p99 latency spike (180ms -> 4,820ms) and 502 bursts from Nginx + PostgreSQL slow-query logs; output root cause and safe zero-downtime patch.',
          criticDefect: 'Proposed SQL migration used blocking CREATE INDEX instead of CREATE INDEX CONCURRENTLY on a 18M-row table.',
          nodes: {
            router: {
              prompt: 'Route incident triage into parallel tracks: (1) log correlation across Nginx/App/Postgres, (2) root-cause isolation + SQL/config patch drafting.',
              input: 'ALERT SEV-2 | checkout-api | p99=4820ms | 502 rate=14.3% | Started 14:12 UTC after deploy #482',
              output: '{\n  "plan": ["researcher: log_correlation", "coder: root_cause_and_patch"],\n  "safety_policy": "zero_downtime_ddl_only",\n  "sev": "SEV-2"\n}',
              inTok: 205, outTok: 125, ms: 410
            },
            researcher: {
              prompt: 'Correlate Nginx 502 timestamps, PgBouncer pool saturation, and slow queries introduced in deploy #482.',
              input: 'Logs: Nginx upstream timed out (60s) | PgBouncer waiting_clients=142 | Seq Scan on orders(user_id, created_at)',
              output: 'Log Correlation:\n- 14:12:08 UTC: Deploy #482 added sorting by created_at DESC in GET /orders/recent\n- 14:12:41 UTC: Seq Scan on 18.4M-row orders table (avg 3.9s/query)\n- 14:13:02 UTC: PgBouncer pool (max 80) hit 100%, triggering cascading Nginx 502s.',
              inTok: 540, outTok: 330, ms: 940
            },
            coder: {
              prompt: 'Draft immediate mitigation commands and safe PostgreSQL migration + PgBouncer timeout guard.',
              input: 'Correlated incident trace + table size 18.4M rows',
              output: '-- Immediate mitigation:\nROLLBACK deploy #482 OR enable statement_timeout = 3000ms\n\n-- Safe DDL patch:\nCREATE INDEX CONCURRENTLY idx_orders_user_created\n  ON orders (user_id, created_at DESC);\n\n-- Pool guard:\nSET lock_timeout = \'2s\';',
              outputFixed: '-- 1. Immediate relief (30s):\nALTER ROLE checkout_app SET statement_timeout = \'2500ms\';\n\n-- 2. Non-blocking index (verified CONCURRENTLY):\nCREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_created\n  ON orders (user_id, created_at DESC);\n\n-- 3. Pooler protection:\nmax_client_conn = 400, default_pool_size = 60, query_wait_timeout = 5',
              inTok: 460, outTok: 360, ms: 1050
            },
            critic: {
              prompt: 'Verify SRE safety: zero table-locking DDL, explicit statement_timeout, rollback path exists before schema change.',
              input: 'Researcher timeline + Coder SQL patch',
              output: 'SRE Safety Gate:\n[PASS] CREATE INDEX CONCURRENTLY confirmed (no write lock)\n[PASS] statement_timeout=2500ms protects connection pool\n[PASS] Immediate mitigation precedes index build.',
              inTok: 600, outTok: 180, ms: 530
            },
            reviewer: {
              prompt: 'Assemble concise Slack #incidents postmortem & runbook steps for on-call engineer.',
              input: 'Verified root cause + safe SQL patch',
              output: 'On-Call Runbook (#incidents):\nRoot Cause: Deploy #482 triggered Seq Scan on 18.4M orders -> PgBouncer exhaustion -> 14.3% Nginx 502.\nAction: Apply statement_timeout now, run CONCURRENTLY index off-transaction, verify p99 < 200ms.',
              inTok: 440, outTok: 230, ms: 560
            },
            output: {
              prompt: 'Emit final incident triage report.',
              input: 'Reviewer runbook + validated DDL',
              output: 'INCIDENT TRIAGE · SEV-2 (checkout-api)\n----------------------------------------\nRoot Cause: Unindexed ORDER BY created_at DESC from deploy #482 caused 3.9s Seq Scans and saturated PgBouncer.\n\nSafe Recovery Plan:\n1. Cap runaway queries: statement_timeout = 2500ms.\n2. Run CREATE INDEX CONCURRENTLY idx_orders_user_created ON orders(user_id, created_at DESC).\n3. Expected recovery: p99 drops 4820ms -> ~165ms, 502 rate -> 0.0%.',
              inTok: 130, outTok: 160, ms: 210
            }
          }
        }
      };
    }

    return {
      wb_audit: {
        name: 'Аудит карточки WB/Ozon',
        task: 'Провести аудит карточки WB арт. 184920411 (сыворотка Vitamin C 30 мл, CTR 2.4%, CR 3.8%, цена 890 ₽) против топ-5 конкурентов и дать правки по слайдам и SEO.',
        criticDefect: 'Предложенный заголовок 73 символа (лимит WB - 60 символов), а в марже не учтена обратная логистика 4% отказов.',
        nodes: {
          router: {
            prompt: 'Разбей аудит карточки маркетплейса на 2 параллельные ветки: (1) анализ топ-5 конкурентов и отзывов, (2) расчёт юнит-экономики и SEO-структуры.',
            input: 'SKU: 184920411 | Сыворотка Vitamin C 15% 30 мл | Цена: 890 ₽ | CTR: 2.4% | CR: 3.8%',
            output: '{\n  "plan": ["researcher: top5_competitors", "coder: seo_and_margin"],\n  "constraints": {"wb_title_max": 60, "target_margin_pct": 22},\n  "priority": "low_ctr_fix"\n}',
            inTok: 190, outTok: 120, ms: 420
          },
          researcher: {
            prompt: 'Сравни топ-5 карточек сывороток с витамином C на WB/Ozon. Выдели медианную цену, триггеры первого слайда и частые жалобы в отзывах.',
            input: 'Категория: Сыворотки для лица | Сравнение SKU 184920411 с топ-5',
            output: 'Срез по топ-5:\n- Медиана цены: 840 ₽ (наша 890 ₽ - выше на 6%)\n- Сильные офферы на 1 слайде: «15% Витамин C + феруловая», тёмное UV-стекло, эффект за 14 дней\n- Главная боль в негативе (31%): течёт пипетка и окисляется состав -> вынести «герметичное UV-стекло» на 2 слайд.',
            inTok: 460, outTok: 310, ms: 960
          },
          coder: {
            prompt: 'Посчитай юнит-экономику (комиссия 19%, логистика 68 ₽, себестоимость 215 ₽, возвраты 4%) и собери JSON с новым заголовком и правками слайдов.',
            input: 'Цена: 890 ₽ | Себестоимость: 215 ₽ | Логистика: 68 ₽ | Комиссия: 19%',
            output: '{\n  "unit_econ": {"net_profit_rub": 344, "margin_pct": 38.6},\n  "seo_title": "Сыворотка для лица с витамином C 15% 30 мл от пигментации",\n  "missing_keywords": ["феруловая кислота", "ровный тон", "UV-стекло"],\n  "slide_1_cta": "15% Витамин C + феруловая · Сияние за 14 дней"\n}',
            outputFixed: '{\n  "unit_econ": {"net_profit_rub": 318, "margin_pct": 35.7, "returns_adj_pct": 4.0},\n  "seo_title": "Сыворотка с витамином C 15% для лица 30 мл (52 симв.)",\n  "missing_keywords": ["феруловая кислота", "ровный тон", "UV-стекло"],\n  "slide_1_cta": "15% Витамин C + феруловая · Герметичное UV-стекло"\n}',
            inTok: 420, outTok: 340, ms: 1080
          },
          critic: {
            prompt: 'Проверь лимиты WB: заголовок <= 60 символов, нет запрещённых медицинских обещаний, в марже учтены возвраты, JSON валиден.',
            input: 'Срез Researcher + JSON расчётов и SEO от Coder',
            output: 'Чек-лист QA:\n[PASS] Длина заголовка: 52 / 60 символов\n[PASS] Нет запрещённых формулировок\n[PASS] В марже учтена обратная логистика 4% (чистая прибыль 318 ₽)\n[PASS] Закрыт главный негатив из отзывов (пипетка и UV-стекло).',
            inTok: 580, outTok: 190, ms: 540
          },
          reviewer: {
            prompt: 'Оформи проверенный аудит в короткий план действий для менеджера маркетплейса и дизайнера.',
            input: 'Утверждённый payload Critic + тезисы Researcher',
            output: 'План правок для команды:\n1. Главный слайд: крупный бейдж «15% Витамин C + феруловая» и акцент на тёмном стекле (цель CTR 2.4% -> 4.1%).\n2. SEO-заголовок (52 симв.): дошить в описание 3 пропущенных ключа.\n3. Порог акций: не опускать цену ниже 790 ₽ (прибыль сохранится >= 238 ₽).',
            inTok: 430, outTok: 240, ms: 590
          },
          output: {
            prompt: 'Собери итоговый отчёт в формате JSON + Markdown.',
            input: 'Финальный бриф Reviewer + телеметрия',
            output: 'АУДИТ ЗАВЕРШЁН · WB SKU 184920411\n----------------------------------------\nЧистая прибыль: 318 ₽ (маржа 35.7% с учётом 4% возвратов)\nМинимум по акциям: 790 ₽\nЗаголовок (52/60): Сыворотка с витамином C 15% для лица 30 мл\n\nПриоритетные правки:\n1. Слайд 1: контрастный оффер «15% Витамин C + феруловая» + UV-флакон.\n2. Слайд 2: крупный план герметичной пипетки (закрывает 31% жалоб).\n3. Описание: добавить ключи «феруловая кислота», «ровный тон», «UV-стекло».',
            inTok: 120, outTok: 150, ms: 210
          }
        }
      },
      hr_screen: {
        name: 'HR скрининг резюме',
        task: 'Оценить резюме Senior Python/FastAPI разработчика (5 лет опыта, PostgreSQL, Redis, aiogram) по матрице финтех-вакансии и подготовить вопросы на интервью.',
        criticDefect: 'Coder начислил 20/20 за Kubernetes, хотя в резюме K8s указан только в учебном пет-проекте на 2 недели.',
        nodes: {
          router: {
            prompt: 'Разбей скрининг кандидата на 2 ветки: (1) извлечение фактов и пробелов из резюме, (2) скоринг по весам вакансии и список вопросов.',
            input: 'Вакансия: Senior Python/FastAPI | Веса: Python 30%, SQL 25%, Async 25%, K8s/Ops 20%',
            output: '{\n  "plan": ["researcher: claim_extraction", "coder: rubric_scoring"],\n  "strict_evidence": true,\n  "min_pass_score": 78\n}',
            inTok: 175, outTok: 110, ms: 390
          },
          researcher: {
            prompt: 'Вытащи подтверждённые продовые метрики, реальный стаж по стеку и неподтверждённые навыки.',
            input: 'Резюме: Алексей М. | 5.2 года Python | FastAPI 3 года | Postgres 4 года | K8s в блоке «Пет-проекты»',
            output: 'Подтверждённый опыт:\n- FastAPI + asyncio: 3.1 года, биллинг на 1 200 RPS\n- PostgreSQL: партиционирование и индексы, ускорение p95 с 420 ms до 65 ms\n- Риск: Kubernetes фигурирует только в личном репозитории (прод-кластера не вёл).',
            inTok: 510, outTok: 290, ms: 890
          },
          coder: {
            prompt: 'Рассчитай итоговый балл (0-100) строго по матрице и сгенерируй 3 точечных вопроса на техсобес.',
            input: 'Веса вакансии + профиль кандидата',
            output: '{\n  "scores": {"python": 28, "sql": 24, "async": 23, "k8s": 11},\n  "total_score": 86,\n  "decision": "SHORTLIST",\n  "questions": ["Очередь блокировок при ALTER TABLE в Postgres", "Защита пула соединений под FastAPI", "Откат релиза в Docker/K8s без даунтайма"]\n}',
            outputFixed: '{\n  "scores": {"python": 28, "sql": 24, "async": 23, "k8s": 9},\n  "total_score": 84,\n  "decision": "SHORTLIST_WITH_OPS_PROBE",\n  "questions": ["Разбор кейса ускорения Postgres p95 (420 ms -> 65 ms)", "Backpressure в asyncio и ретраи очередей Redis", "Проверка пробела по K8s: readiness probes и PodDisruptionBudget"]\n}',
            inTok: 390, outTok: 320, ms: 980
          },
          critic: {
            prompt: 'Проверь объективность скоринга: каждый балл подкреплён опытом в проде, сумма весов равна 100%, нет предвзятости.',
            input: 'Факты Researcher + скоринг JSON от Coder',
            output: 'Проверка QA:\n[PASS] Сумма весов критериев = 100%\n[PASS] Оценка K8s снижена до 9/20 по факту отсутствия прода\n[PASS] Формулировки нейтральные и проверяемые\n[PASS] Вопросы бьют ровно в зоны риска резюме.',
            inTok: 540, outTok: 185, ms: 510
          },
          reviewer: {
            prompt: 'Собери короткую карточку кандидата для тимлида с рекомендацией и планом 45-минутного интервью.',
            input: 'Одобренный скоринг + заметки Critic',
            output: 'Сводка для тимлида:\nКандидат: Алексей М. - 84/100 (в шортлист).\nСильные стороны: высокий уровень FastAPI и оптимизации PostgreSQL под нагрузкой.\nЧто проверить: нет продакшн-опыта в K8s - выделить 10 минут на вопросы по деплою и отладке контейнеров.',
            inTok: 400, outTok: 215, ms: 540
          },
          output: {
            prompt: 'Сформируй итоговую карточку для ATS.',
            input: 'Бриф Reviewer + подтверждённые баллы',
            output: 'СКОРИНГ КАНДИДАТА · 84 / 100 (ШОРТЛИСТ)\n----------------------------------------\nPython/FastAPI: 28/30 | PostgreSQL: 24/25\nAsync/Очереди:  23/25 | K8s/Ops:     9/20 (отмечен пробел)\n\nСледующий шаг: техсобес 45 минут.\nКлючевые вопросы:\n1. Разбор кейса по PostgreSQL (420 ms -> 65 ms).\n2. Управление backpressure в asyncio + Redis.\n3. Базовая эксплуатация контейнеров и безопасный откат релиза.',
            inTok: 115, outTok: 145, ms: 200
          }
        }
      },
      devops_triage: {
        name: 'DevOps разбор инцидента',
        task: 'Разобрать скачок p99 в checkout-api (180 ms -> 4 820 ms) и волну 502 по логам Nginx и PostgreSQL; найти первопричину и дать безопасный патч без простоя.',
        criticDefect: 'В миграции указан блокирующий CREATE INDEX вместо CREATE INDEX CONCURRENTLY на таблице в 18 млн строк.',
        nodes: {
          router: {
            prompt: 'Раздели триаж инцидента на 2 ветки: (1) корреляция логов Nginx/PgBouncer/Postgres, (2) выделение root cause и подготовка безопасного DDL-патча.',
            input: 'ALERT SEV-2 | checkout-api | p99=4820ms | 502=14.3% | Начало 14:12 UTC после релиза #482',
            output: '{\n  "plan": ["researcher: log_correlation", "coder: root_cause_and_patch"],\n  "safety_policy": "zero_downtime_ddl_only",\n  "sev": "SEV-2"\n}',
            inTok: 205, outTok: 125, ms: 410
          },
          researcher: {
            prompt: 'Сопоставь таймстампы 502 в Nginx, очередь PgBouncer и медленные запросы после выката #482.',
            input: 'Логи: Nginx upstream timeout (60s) | PgBouncer waiting=142 | Seq Scan orders(user_id, created_at)',
            output: 'Корреляция логов:\n- 14:12:08 UTC: Релиз #482 добавил сортировку ORDER BY created_at DESC в GET /orders/recent\n- 14:12:41 UTC: Начался Seq Scan по таблице orders (18.4 млн строк, 3.9 с на запрос)\n- 14:13:02 UTC: Пул PgBouncer (80 коннектов) забился на 100%, пошли каскадные 502.',
            inTok: 540, outTok: 330, ms: 940
          },
          coder: {
            prompt: 'Подготовь команды быстрой разгрузки и безопасную SQL-миграцию + лимит пула PgBouncer.',
            input: 'Таймлайн инцидента + размер таблицы 18.4 млн строк',
            output: '-- Быстрая защита:\nROLLBACK #482 или statement_timeout = 3000ms\n\n-- Безопасный индекс:\nCREATE INDEX CONCURRENTLY idx_orders_user_created\n  ON orders (user_id, created_at DESC);\n\n-- Защита блокировок:\nSET lock_timeout = \'2s\';',
            outputFixed: '-- 1. Быстрая разгрузка (30 сек):\nALTER ROLE checkout_app SET statement_timeout = \'2500ms\';\n\n-- 2. Неблокирующий индекс (подтверждён CONCURRENTLY):\nCREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_created\n  ON orders (user_id, created_at DESC);\n\n-- 3. Лимиты PgBouncer:\nmax_client_conn = 400, default_pool_size = 60, query_wait_timeout = 5',
            inTok: 460, outTok: 360, ms: 1050
          },
          critic: {
            prompt: 'Проверь безопасность патча: нет блокирующих DDL, задан statement_timeout, есть шаг быстрого снятия нагрузки до построения индекса.',
            input: 'Таймлайн Researcher + SQL-патч Coder',
            output: 'SRE-проверка:\n[PASS] Используется CREATE INDEX CONCURRENTLY (без блокировки записи)\n[PASS] statement_timeout=2500ms спасает пул соединений\n[PASS] Порядок действий: сначала снятие нагрузки, затем индекс.',
            inTok: 600, outTok: 180, ms: 530
          },
          reviewer: {
            prompt: 'Оформи короткую сводку в #incidents и пошаговый план для дежурного инженера.',
            input: 'Подтверждённая причина + безопасный патч',
            output: 'Сводка для дежурного (#incidents):\nПричина: Релиз #482 вызвал Seq Scan на 18.4 млн строк -> забит PgBouncer -> 14.3% 502.\nПлан: ставим statement_timeout 2500 ms, запускаем индекс CONCURRENTLY вне транзакции, контролируем падение p99 ниже 200 ms.',
            inTok: 440, outTok: 230, ms: 560
          },
          output: {
            prompt: 'Сформируй итоговый отчёт по инциденту.',
            input: 'Runbook Reviewer + проверенный DDL',
            output: 'РАЗБОР ИНЦИДЕНТА · SEV-2 (checkout-api)\n----------------------------------------\nПричина: запрос ORDER BY created_at DESC из релиза #482 пошёл в Seq Scan (3.9 с) и исчерпал пул PgBouncer.\n\nБезопасный план восстановления:\n1. Ограничить зависшие запросы: statement_timeout = 2500ms.\n2. Создать индекс без блокировок: CREATE INDEX CONCURRENTLY idx_orders_user_created ON orders(user_id, created_at DESC).\n3. Прогноз после выката: p99 4820 ms -> ~165 ms, доля 502 -> 0.0%.',
            inTok: 130, outTok: 160, ms: 210
          }
        }
      }
    };
  }

  function buildCustomScenario(rawGoal) {
    const goal = (rawGoal || '').trim() || TXT.defaultCustom;
    const words = goal.split(/\s+/).filter(Boolean);
    const complexity = Math.min(1.6, Math.max(0.85, 0.8 + words.length * 0.045));
    const lower = goal.toLowerCase();

    let domain = IS_EN ? 'Operations & Automation' : 'Автоматизация и аналитика';
    let checks = IS_EN
      ? ['Schema validity', 'Actionable priorities', 'Zero fabricated metrics']
      : ['Валидность структуры', 'Конкретные приоритеты', 'Нет выдуманных цифр'];

    if (/(wb|ozon|карточ|маркет|отзыв|review|competitor|конкурент|цен|price)/i.test(lower)) {
      domain = IS_EN ? 'E-Commerce & Market Intelligence' : 'Маркетплейсы и конкурентный анализ';
      checks = IS_EN
        ? ['Price & metric consistency', 'Top-3 quick wins highlighted', 'Actionable copy edits']
        : ['Сходимость цен и метрик', 'Выделены 3 быстрые правки', 'Конкретные изменения текста'];
    } else if (/(бот|bot|telegram|api|парс|скрипт|код|code|crm|sql|fastapi|python)/i.test(lower)) {
      domain = IS_EN ? 'Software & Bot Architecture' : 'Архитектура ботов и бэкенда';
      checks = IS_EN
        ? ['Edge cases & retries covered', 'Clean data schema', 'Realistic integration scope']
        : ['Учтены таймауты и ретраи', 'Чёткая схема данных', 'Реалистичный контур интеграции'];
    } else if (/(договор|юрист|contract|risk|риск|штраф|legal|clause)/i.test(lower)) {
      domain = IS_EN ? 'Contract & Risk Audit' : 'Проверка договоров и рисков';
      checks = IS_EN
        ? ['Penalty clauses isolated', 'Concrete redline wording', 'Severity ranking']
        : ['Выделены скрытые штрафы', 'Готовые формулировки правок', 'Приоритет по уровню риска'];
    }

    const tok = (base) => Math.round(base * complexity);
    const ms = (base) => Math.round(base * (0.9 + (complexity - 0.85) * 0.35));
    const shortGoal = goal.length > 90 ? goal.slice(0, 87) + '...' : goal;

    if (IS_EN) {
      return {
        name: 'Custom Task',
        task: goal,
        criticDefect: `Draft output missed measurable KPI targets and skipped one constraint in "${shortGoal}".`,
        nodes: {
          router: {
            prompt: `Decompose user goal into parallel execution tracks for domain: ${domain}.`,
            input: `User Goal: "${goal}"\nDetected Domain: ${domain} | Complexity factor: ${complexity.toFixed(2)}x`,
            output: `{\n  "domain": "${domain}",\n  "branches": ["researcher: context_and_constraints", "coder: structured_plan"],\n  "qa_rules": ${JSON.stringify(checks)}\n}`,
            inTok: tok(185), outTok: tok(115), ms: ms(410)
          },
          researcher: {
            prompt: `Gather domain context, key bottlenecks, and input assumptions for: ${shortGoal}`,
            input: `Goal: "${goal}" | Focus: key criteria & hidden edge cases`,
            output: `Context & Assumptions (${domain}):\n- Primary objective: ${shortGoal}\n- Identified 3 core leverage points and 2 failure modes to guard against\n- Structured input signals ready for synthesis.`,
            inTok: tok(440), outTok: tok(290), ms: ms(910)
          },
          coder: {
            prompt: `Draft structured execution steps, estimates, and concrete deliverable for: ${shortGoal}`,
            input: `Goal + Domain constraints (${domain})`,
            output: `{\n  "deliverable": "${shortGoal}",\n  "phases": [\n    {"step": 1, "action": "Ingest & normalize source data", "effort": "20%"},\n    {"step": 2, "action": "Core analysis & automated scoring", "effort": "50%"},\n    {"step": 3, "action": "Prioritized action output + alerts", "effort": "30%"}\n  ]\n}`,
            outputFixed: `{\n  "deliverable": "${shortGoal}",\n  "kpi_target": "Measurable baseline + 3 prioritized fixes",\n  "phases": [\n    {"step": 1, "action": "Ingest & validate inputs (schema guard)", "effort": "20%"},\n    {"step": 2, "action": "Core synthesis with risk scoring", "effort": "50%"},\n    {"step": 3, "action": "Structured summary + next-step checklist", "effort": "30%"}\n  ]\n}`,
            inTok: tok(410), outTok: tok(330), ms: ms(1020)
          },
          critic: {
            prompt: `Verify output against QA checklist: ${checks.join(', ')}.`,
            input: 'Researcher constraints + Coder structured deliverable',
            output: `QA Gate Results:\n[PASS] ${checks[0]}\n[PASS] ${checks[1]}\n[PASS] ${checks[2]}\nAll constraints aligned with user goal.`,
            inTok: tok(520), outTok: tok(180), ms: ms(520)
          },
          reviewer: {
            prompt: 'Condense verified plan into a clean executive summary with immediate next actions.',
            input: 'Approved Critic payload',
            output: `Executive Plan (${domain}):\nGoal: ${shortGoal}\n1. Lock input validation and baseline metrics.\n2. Execute core workflow with automated QA checks.\n3. Deliver prioritized recommendations ready for sign-off.`,
            inTok: tok(390), outTok: tok(215), ms: ms(550)
          },
          output: {
            prompt: 'Package final verified response.',
            input: 'Reviewer output + telemetry',
            output: `CUSTOM SWARM OUTPUT · ${domain.toUpperCase()}\n----------------------------------------\nGoal: ${goal}\n\nVerified Execution Plan:\n1. Input & Discovery: Extract structured signals and edge-case constraints.\n2. Core Synthesis: Run specialized worker logic with schema validation.\n3. QA & Delivery: Verified against ${checks.join(' / ')}.`,
            inTok: tok(110), outTok: tok(145), ms: ms(200)
          }
        }
      };
    }

    return {
      name: 'Своя задача',
      task: goal,
      criticDefect: `Черновик не содержал измеримых критериев приёмки и упустил ограничение из задачи «${shortGoal}».`,
      nodes: {
        router: {
          prompt: `Разбей пользовательскую цель на параллельные ветки для домена: ${domain}.`,
          input: `Задача: «${goal}»\nДомен: ${domain} | Коэффициент сложности: ${complexity.toFixed(2)}x`,
          output: `{\n  "domain": "${domain}",\n  "branches": ["researcher: context_and_constraints", "coder: structured_plan"],\n  "qa_rules": ${JSON.stringify(checks)}\n}`,
          inTok: tok(185), outTok: tok(115), ms: ms(410)
        },
        researcher: {
          prompt: `Собери контекст, ключевые риски и критерии качества по задаче: ${shortGoal}`,
          input: `Цель: «${goal}» | Фокус: ограничения и скрытые узкие места`,
          output: `Контекст и вводные (${domain}):\n- Основная цель: ${shortGoal}\n- Выделены 3 главные точки роста и 2 риска, которые нужно закрыть проверкой\n- Входные данные нормализованы для передачи исполнителю.`,
          inTok: tok(440), outTok: tok(290), ms: ms(910)
        },
        coder: {
          prompt: `Собери структурированный план реализации, шаги и итоговый артефакт для задачи: ${shortGoal}`,
          input: `Цель + ограничения домена (${domain})`,
          output: `{\n  "deliverable": "${shortGoal}",\n  "phases": [\n    {"step": 1, "action": "Сбор и очистка исходных данных", "effort": "20%"},\n    {"step": 2, "action": "Основной расчёт и приоритизация", "effort": "50%"},\n    {"step": 3, "action": "Готовый отчёт и контрольный список", "effort": "30%"}\n  ]\n}`,
          outputFixed: `{\n  "deliverable": "${shortGoal}",\n  "kpi_target": "Измеримая база + 3 приоритетных действия",\n  "phases": [\n    {"step": 1, "action": "Сбор и валидация входных данных по схеме", "effort": "20%"},\n    {"step": 2, "action": "Основной синтез со скорингом рисков", "effort": "50%"},\n    {"step": 3, "action": "Структурированный итог + чек-лист запуска", "effort": "30%"}\n  ]\n}`,
          inTok: tok(410), outTok: tok(330), ms: ms(1020)
        },
        critic: {
          prompt: `Проверь черновик по чек-листу QA: ${checks.join(', ')}.`,
          input: 'Ограничения Researcher + структура Coder',
          output: `Результат QA-проверки:\n[PASS] ${checks[0]}\n[PASS] ${checks[1]}\n[PASS] ${checks[2]}\nИтог полностью соответствует поставленной задаче.`,
          inTok: tok(520), outTok: tok(180), ms: ms(520)
        },
        reviewer: {
          prompt: 'Упакуй проверенное решение в короткую рабочую сводку без воды.',
          input: 'Утверждённый ответ Critic',
          output: `Рабочий план (${domain}):\nЗадача: ${shortGoal}\n1. Зафиксировать входную схему и базовые метрики.\n2. Провести основной прогон с автоматической QA-проверкой.\n3. Выдать приоритетный список действий на согласование.`,
          inTok: tok(390), outTok: tok(215), ms: ms(550)
        },
        output: {
          prompt: 'Собери финальный артефакт.',
          input: 'Итог Reviewer + телеметрия',
          output: `ИТОГ ПО СВОЕЙ ЗАДАЧЕ · ${domain.toUpperCase()}\n----------------------------------------\nЦель: ${goal}\n\nПроверенный план действий:\n1. Подготовка: выделены ключевые сигналы и ограничения домена.\n2. Выполнение: сформирована структура с проверкой схемы.\n3. Контроль качества: пройдены критерии - ${checks.join(' / ')}.`,
          inTok: tok(110), outTok: tok(145), ms: ms(200)
        }
      }
    };
  }

  const state = {
    scenarioKey: 'wb_audit',
    customGoal: '',
    topology: 'parallel_6',
    retries: 2,
    fallbackEnabled: true,
    faultMode: '502_timeout',
    speed: 1,
    armedFault: false,
    liveInjectRequested: false,
    running: false,
    runId: 0,
    selectedNode: 'router',
    activeTab: 'node',
    nodeRuntime: {},
    traces: [],
    startTs: 0,
    metrics: {
      inTok: 0,
      outTok: 0,
      wallMs: 0,
      seqMs: 0,
      costUsd: 0,
      faults: 0,
      recoveries: 0,
      degraded: false,
      faultOccurred: false
    },
    finalOutputText: ''
  };

  const els = {};

  function $(id) { return document.getElementById(id); }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtInt(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function getActiveScenario() {
    if (state.scenarioKey === 'custom') {
      return buildCustomScenario(state.customGoal);
    }
    return getScenarios()[state.scenarioKey];
  }

  function getBypassedNodes() {
    if (state.topology === 'fast_4') return new Set(['researcher', 'reviewer']);
    return new Set();
  }

  function calcNodeCostUsd(nodeId, inTok, outTok, useFallback) {
    const m = MODELS[nodeId];
    if (!m) return 0;
    const mult = useFallback ? 0.25 : 1;
    return ((inTok * m.inRate + outTok * m.outRate) / 1_000_000) * mult;
  }

  function initNodeRuntime() {
    const sc = getActiveScenario();
    const bypassed = getBypassedNodes();
    state.nodeRuntime = {};
    for (const id of Object.keys(NODE_LAYOUT)) {
      const cfg = sc.nodes[id];
      state.nodeRuntime[id] = {
        id,
        state: 'idle',
        bypassed: bypassed.has(id),
        model: MODELS[id].primary,
        usedFallback: false,
        retries: 0,
        inTok: 0,
        outTok: 0,
        ms: 0,
        prompt: cfg.prompt,
        input: cfg.input,
        output: ''
      };
    }
    state.traces = [];
    state.finalOutputText = '';
    state.metrics = {
      inTok: 0,
      outTok: 0,
      wallMs: 0,
      seqMs: 0,
      costUsd: 0,
      faults: 0,
      recoveries: 0,
      degraded: false,
      faultOccurred: false
    };
  }

  function buildDagSvg() {
    const svg = els.dagSvg;
    svg.innerHTML = '';

    const defs = createSvgEl('defs');
    const markers = [
      { id: 'arrow-idle', color: 'var(--sa-edge)' },
      { id: 'arrow-active', color: 'var(--sa-edge-active)' },
      { id: 'arrow-error', color: 'var(--sa-edge-error)' },
      { id: 'arrow-fallback', color: 'var(--sa-edge-fallback)' }
    ];
    for (const m of markers) {
      const marker = createSvgEl('marker', {
        id: m.id,
        viewBox: '0 0 10 10',
        refX: '8.5',
        refY: '5',
        markerWidth: '6.5',
        markerHeight: '6.5',
        orient: 'auto-start-reverse'
      });
      marker.appendChild(createSvgEl('path', {
        d: 'M 0 1.5 L 9 5 L 0 8.5 z',
        fill: m.color,
        stroke: 'none'
      }));
      defs.appendChild(marker);
    }
    svg.appendChild(defs);

    const edgesLayer = createSvgEl('g', { id: 'dag-edges-layer' });
    const pulsesLayer = createSvgEl('g', { id: 'dag-pulses-layer' });
    const nodesLayer = createSvgEl('g', { id: 'dag-nodes-layer' });

    for (const e of EDGES) {
      const path = createSvgEl('path', {
        id: e.id,
        d: e.d,
        class: 'dag-edge' + (e.feedback ? ' feedback' : ''),
        'marker-end': 'url(#arrow-idle)'
      });
      edgesLayer.appendChild(path);
      if (e.label) {
        const lbl = createSvgEl('text', {
          x: e.lx,
          y: e.ly,
          class: 'edge-label',
          id: e.id + '-lbl'
        });
        lbl.textContent = e.label;
        edgesLayer.appendChild(lbl);
      }
    }

    for (const [id, pos] of Object.entries(NODE_LAYOUT)) {
      const x = pos.cx - CARD_W / 2;
      const y = pos.cy - CARD_H / 2;
      const info = TXT.nodes[id];

      const g = createSvgEl('g', {
        class: 'dag-node',
        id: 'node-' + id,
        'data-node': id,
        'data-state': 'idle',
        tabindex: '0',
        role: 'button',
        'aria-label': `${info.title} - ${info.role}`
      });

      g.appendChild(createSvgEl('rect', {
        class: 'dag-node-halo',
        x: x - 3,
        y: y - 3,
        width: CARD_W + 6,
        height: CARD_H + 6,
        rx: 17
      }));

      g.appendChild(createSvgEl('rect', {
        class: 'dag-node-card',
        x,
        y,
        width: CARD_W,
        height: CARD_H,
        rx: 14
      }));

      const titleEl = createSvgEl('text', {
        class: 'node-title',
        x: x + 10,
        y: y + 25
      });
      titleEl.textContent = info.title;
      g.appendChild(titleEl);

      const badgeW = 54;
      const badgeX = x + CARD_W - badgeW - 8;
      const badgeY = y + 11;
      g.appendChild(createSvgEl('rect', {
        class: 'node-badge-bg',
        x: badgeX,
        y: badgeY,
        width: badgeW,
        height: 19,
        rx: 9.5
      }));

      const badgeTxt = createSvgEl('text', {
        class: 'node-badge-text',
        id: `badge-${id}`,
        x: badgeX + badgeW / 2,
        y: badgeY + 13
      });
      badgeTxt.textContent = TXT.states.idle;
      g.appendChild(badgeTxt);

      const modelEl = createSvgEl('text', {
        class: 'node-model',
        id: `model-${id}`,
        x: x + 10,
        y: y + 51
      });
      modelEl.textContent = MODELS[id].primary;
      g.appendChild(modelEl);

      const metEl = createSvgEl('text', {
        class: 'node-metrics',
        id: `met-${id}`,
        x: x + 10,
        y: y + 75
      });
      metEl.textContent = info.role;
      g.appendChild(metEl);

      const selectHandler = () => {
        state.selectedNode = id;
        state.activeTab = 'node';
        updateDagVisuals();
        renderInspector();
      };
      g.addEventListener('click', selectHandler);
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectHandler();
        }
      });

      nodesLayer.appendChild(g);
    }

    svg.appendChild(edgesLayer);
    svg.appendChild(pulsesLayer);
    svg.appendChild(nodesLayer);
  }

  function updateEdgeVisibility() {
    const topo = state.topology;
    for (const e of EDGES) {
      const path = document.getElementById(e.id);
      if (!path) continue;
      let bypassed = false;
      if (topo === 'fast_4') {
        if (e.from === 'researcher' || e.to === 'researcher' || e.from === 'reviewer' || e.to === 'reviewer') {
          bypassed = true;
        }
      } else {
        if (e.fastOnly) bypassed = true;
        if (e.strictOnly && topo !== 'strict_dual') bypassed = true;
      }
      path.classList.toggle('bypassed', bypassed);
    }
  }

  function setEdgeState(edgeId, mode) {
    const path = document.getElementById(edgeId);
    if (!path) return;
    path.classList.remove('active', 'error', 'fallback');
    if (mode === 'active') {
      path.classList.add('active');
      path.setAttribute('marker-end', 'url(#arrow-active)');
    } else if (mode === 'error') {
      path.classList.add('error');
      path.setAttribute('marker-end', 'url(#arrow-error)');
    } else if (mode === 'fallback') {
      path.classList.add('fallback');
      path.setAttribute('marker-end', 'url(#arrow-fallback)');
    } else {
      path.setAttribute('marker-end', 'url(#arrow-idle)');
    }
  }

  function resetEdges() {
    for (const e of EDGES) setEdgeState(e.id, 'idle');
    const pulses = document.getElementById('dag-pulses-layer');
    if (pulses) pulses.innerHTML = '';
  }

  function updateDagVisuals() {
    const bypassed = getBypassedNodes();
    for (const id of Object.keys(NODE_LAYOUT)) {
      const rt = state.nodeRuntime[id];
      const g = document.getElementById('node-' + id);
      if (!g || !rt) continue;
      g.setAttribute('data-state', rt.state);
      g.classList.toggle('selected', state.selectedNode === id);
      g.classList.toggle('bypassed', bypassed.has(id));

      const badge = document.getElementById('badge-' + id);
      if (badge) badge.textContent = TXT.states[rt.state] || rt.state.toUpperCase();

      const modelEl = document.getElementById('model-' + id);
      if (modelEl) modelEl.textContent = rt.model;

      const metEl = document.getElementById('met-' + id);
      if (metEl) {
        const totalTok = rt.inTok + rt.outTok;
        if (bypassed.has(id)) {
          metEl.textContent = IS_EN ? 'bypassed' : 'пропущен';
        } else if (totalTok > 0 || rt.ms > 0) {
          metEl.textContent = `${totalTok} tok · ${rt.ms} ms`;
        } else {
          metEl.textContent = TXT.nodes[id].role;
        }
      }
    }
    updateEdgeVisibility();
  }

  function triggerShake(nodeId) {
    const g = document.getElementById('node-' + nodeId);
    if (!g) return;
    g.classList.remove('shake');
    void g.getBoundingClientRect();
    g.classList.add('shake');
  }

  function sleep(ms, runId) {
    const scaled = Math.max(40, Math.round(ms / state.speed));
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(runId === state.runId), scaled);
    });
  }

  function animatePulse(edgeId, variant, durationMs, runId) {
    const path = document.getElementById(edgeId);
    const layer = document.getElementById('dag-pulses-layer');
    if (!path || !layer) return Promise.resolve(runId === state.runId);

    setEdgeState(edgeId, variant);
    if (REDUCED_MOTION) {
      return sleep(Math.min(180, durationMs), runId);
    }

    const colorVar = variant === 'error'
      ? 'var(--sa-edge-error)'
      : variant === 'fallback'
        ? 'var(--sa-edge-fallback)'
        : 'var(--sa-edge-active)';

    const len = path.getTotalLength();
    const scaledDur = Math.max(180, durationMs / state.speed);

    const pulseGroup = createSvgEl('g');
    const halo = createSvgEl('circle', { r: 9, fill: colorVar, opacity: '0.26', stroke: 'none' });
    const core = createSvgEl('circle', { r: 4.5, fill: colorVar, stroke: '#ffffff', 'stroke-width': '1.5' });
    pulseGroup.appendChild(halo);
    pulseGroup.appendChild(core);
    layer.appendChild(pulseGroup);

    return new Promise((resolve) => {
      const t0 = performance.now();
      function frame(now) {
        if (runId !== state.runId) {
          pulseGroup.remove();
          resolve(false);
          return;
        }
        const p = Math.min(1, (now - t0) / scaledDur);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const pt = path.getPointAtLength(eased * len);
        pulseGroup.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          pulseGroup.remove();
          resolve(true);
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function addTrace(text, level = 'info') {
    const elapsedSec = state.startTs ? ((performance.now() - state.startTs) / 1000) : 0;
    const stamp = elapsedSec.toFixed(2).padStart(5, '0') + 's';
    state.traces.unshift({ stamp, text, level });
    if (state.activeTab === 'trace') renderInspector();
  }

  function renderInspector() {
    for (const btn of els.inspTabs) {
      btn.setAttribute('aria-selected', btn.dataset.tab === state.activeTab ? 'true' : 'false');
    }

    const body = els.inspBody;
    if (state.activeTab === 'node') {
      const rt = state.nodeRuntime[state.selectedNode];
      const info = TXT.nodes[state.selectedNode];
      const pills = Object.keys(NODE_LAYOUT).map((id) => {
        const active = id === state.selectedNode ? 'true' : 'false';
        return `<button type="button" class="mini-node-btn" data-pick-node="${id}" aria-pressed="${active}">${TXT.nodes[id].title}</button>`;
      }).join('');

      const outText = rt.bypassed
        ? TXT.insp.bypassed
        : (rt.output || TXT.insp.waiting);

      body.innerHTML = `
        <div class="insp-node-bar">${pills}</div>
        <div class="insp-header">
          <h3>${escapeHtml(info.title)} · ${escapeHtml(info.role)}</h3>
          <span class="run-pill" data-state="${rt.state}">${escapeHtml(TXT.states[rt.state] || rt.state)}</span>
        </div>
        <div class="insp-meta-grid">
          <div class="insp-stat"><small>${TXT.insp.model}</small><strong>${escapeHtml(rt.model)}</strong></div>
          <div class="insp-stat"><small>${TXT.insp.tokens}</small><strong>${fmtInt(rt.inTok + rt.outTok)}</strong></div>
          <div class="insp-stat"><small>${TXT.insp.latency}</small><strong>${rt.ms} ms${rt.retries ? ` · ${rt.retries} ${TXT.insp.retriesSuffix}` : ''}</strong></div>
        </div>
        <div class="insp-block">
          <span class="insp-block-label">${TXT.insp.systemPrompt}</span>
          <pre class="insp-pre">${escapeHtml(rt.prompt)}</pre>
        </div>
        <div class="insp-block">
          <span class="insp-block-label">${TXT.insp.inputPayload}</span>
          <pre class="insp-pre">${escapeHtml(rt.input)}</pre>
        </div>
        <div class="insp-block">
          <span class="insp-block-label">${TXT.insp.agentOutput}</span>
          <pre class="insp-pre">${escapeHtml(outText)}</pre>
        </div>
      `;

      body.querySelectorAll('[data-pick-node]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.selectedNode = btn.dataset.pickNode;
          updateDagVisuals();
          renderInspector();
        });
      });
      return;
    }

    if (state.activeTab === 'trace') {
      if (!state.traces.length) {
        body.innerHTML = `<p class="insp-pre">${escapeHtml(TXT.insp.noTrace)}</p>`;
        return;
      }
      const items = state.traces.map((t) =>
        `<div class="trace-item ${t.level}"><span class="trace-time">${escapeHtml(t.stamp)}</span><span>${escapeHtml(t.text)}</span></div>`
      ).join('');
      body.innerHTML = `<div class="trace-list">${items}</div>`;
      return;
    }

    if (state.activeTab === 'output') {
      const sc = getActiveScenario();
      const content = state.finalOutputText || TXT.insp.noOutput;
      body.innerHTML = `
        <div class="output-card">
          <h4>${escapeHtml(sc.name)}</h4>
          <pre class="insp-pre">${escapeHtml(content)}</pre>
        </div>
      `;
    }
  }

  function updateTelemetryUI() {
    const m = state.metrics;
    const totalTok = m.inTok + m.outTok;
    const rub = m.costUsd * RUB_PER_USD;
    const savedMs = Math.max(0, m.seqMs - m.wallMs);

    els.kpiTokens.textContent = fmtInt(totalTok);
    els.kpiTokensSub.textContent = TXT.tokensSub(fmtInt(m.inTok), fmtInt(m.outTok));
    els.kpiLatency.textContent = `${fmtInt(m.wallMs)} ms`;
    els.kpiLatencySub.textContent = TXT.latSub(fmtInt(savedMs));

    if (IS_EN) {
      els.kpiCost.textContent = `$${m.costUsd.toFixed(4)}`;
      els.kpiCostSub.textContent = TXT.costSub(rub);
    } else {
      els.kpiCost.textContent = `${rub.toFixed(2)} ₽`;
      els.kpiCostSub.textContent = TXT.costSub(m.costUsd);
    }

    els.kpiResilience.textContent = `${m.faults} / ${m.recoveries}`;
    els.kpiResilienceSub.textContent = TXT.resSub;

    updateComparisonUI();
  }

  function getBaselineEstimates() {
    const sc = getActiveScenario();
    const bypassed = getBypassedNodes();
    let inT = 0;
    let outT = 0;
    let costUsd = 0;

    for (const id of Object.keys(NODE_LAYOUT)) {
      if (bypassed.has(id)) continue;
      const n = sc.nodes[id];
      inT += n.inTok;
      outT += n.outTok;
      costUsd += calcNodeCostUsd(id, n.inTok, n.outTok, false);
    }

    const rMs = sc.nodes.router.ms;
    const midMs = bypassed.has('researcher')
      ? sc.nodes.coder.ms
      : Math.max(sc.nodes.researcher.ms, sc.nodes.coder.ms);
    const criMs = sc.nodes.critic.ms;
    const revMs = bypassed.has('reviewer') ? 0 : sc.nodes.reviewer.ms + (state.topology === 'strict_dual' ? 240 : 0);
    const outMs = sc.nodes.output.ms;
    const swarmMs = rMs + midMs + criMs + revMs + outMs;

    const monoIn = Math.round((inT + outT * 0.45) * 1.15);
    const monoOut = Math.round(outT * 0.92);
    const monoCostUsd = (monoIn * 3.0 + monoOut * 15.0) / 1_000_000;
    const monoMs = Math.round(swarmMs * 1.62 + 480);

    return { swarmMs, costUsd, monoMs, monoCostUsd };
  }

  function updateComparisonUI() {
    const m = state.metrics;
    const base = getBaselineEstimates();
    const hasRun = m.wallMs > 0;

    const swarmMs = hasRun ? m.wallMs : base.swarmMs;
    const swarmUsd = hasRun ? m.costUsd : base.costUsd;
    const monoMs = hasRun ? Math.max(base.monoMs, Math.round(swarmMs * 1.48)) : base.monoMs;
    const monoUsd = Math.max(base.monoCostUsd, swarmUsd * 1.65);

    let swarmRel = state.topology === 'strict_dual' ? 99.2 : state.topology === 'fast_4' ? 95.1 : 98.4;
    let monoRel = 71.0;
    let monoFailed = false;

    if (m.faultOccurred) {
      if (m.degraded) {
        swarmRel = 42.0;
        monoRel = 0;
        monoFailed = true;
      } else if (m.recoveries > 0) {
        swarmRel = 99.4;
        monoRel = 0;
        monoFailed = true;
      }
    }

    els.cmpRelSwarm.textContent = `${swarmRel.toFixed(1)}%`;
    els.barRelSwarm.style.width = `${swarmRel}%`;

    els.cmpRelMono.textContent = monoFailed ? TXT.monoFailed : `${monoRel.toFixed(1)}%`;
    els.barRelMono.style.width = monoFailed ? '14%' : `${monoRel}%`;
    els.barRelMono.classList.toggle('mono-fail', monoFailed);
    els.barRelMono.classList.toggle('mono', !monoFailed);

    const maxLat = Math.max(swarmMs, monoMs, 1);
    els.cmpLatSwarm.textContent = `${fmtInt(swarmMs)} ms`;
    els.barLatSwarm.style.width = `${Math.max(12, Math.round((swarmMs / maxLat) * 100))}%`;
    els.cmpLatMono.textContent = `${fmtInt(monoMs)} ms`;
    els.barLatMono.style.width = `${Math.max(12, Math.round((monoMs / maxLat) * 100))}%`;

    const maxCost = Math.max(swarmUsd, monoUsd, 0.0001);
    const fmtCost = (usd) => {
      const rub = usd * RUB_PER_USD;
      return IS_EN
        ? `$${usd.toFixed(4)} (${rub.toFixed(2)} ₽)`
        : `${rub.toFixed(2)} ₽ ($${usd.toFixed(4)})`;
    };
    els.cmpCostSwarm.textContent = fmtCost(swarmUsd);
    els.barCostSwarm.style.width = `${Math.max(12, Math.round((swarmUsd / maxCost) * 100))}%`;
    els.cmpCostMono.textContent = fmtCost(monoUsd);
    els.barCostMono.style.width = `${Math.max(12, Math.round((monoUsd / maxCost) * 100))}%`;

    els.cmpVerdict.classList.remove('warn');
    if (state.running) {
      els.cmpVerdict.textContent = TXT.verdictRunning;
      els.cmpNote.textContent = TXT.noteDefault;
    } else if (m.degraded) {
      els.cmpVerdict.textContent = TXT.verdictDegraded;
      els.cmpVerdict.classList.add('warn');
      els.cmpNote.textContent = TXT.noteDegraded;
    } else if (m.faultOccurred && m.recoveries > 0) {
      els.cmpVerdict.textContent = TXT.verdictRecovered;
      els.cmpNote.textContent = TXT.noteRecovered;
    } else if (hasRun) {
      els.cmpVerdict.textContent = TXT.verdictPass;
      els.cmpNote.textContent = TXT.noteDefault;
    } else {
      els.cmpVerdict.textContent = TXT.verdictReady;
      els.cmpNote.textContent = TXT.noteDefault;
    }
  }

  function updateStatusPill(stateKey) {
    els.runStatusPill.setAttribute('data-state', stateKey);
    els.runStatusPill.textContent = TXT.runStates[stateKey] || stateKey.toUpperCase();
  }

  function updateCbBadge(mode) {
    els.cbIndicator.setAttribute('data-cb', mode);
    if (mode === 'open') {
      els.cbIndicator.textContent = TXT.cbOpen;
    } else if (mode === 'recovered') {
      els.cbIndicator.textContent = TXT.cbRecovered;
    } else if (mode === 'degraded') {
      els.cbIndicator.setAttribute('data-cb', 'open');
      els.cbIndicator.textContent = TXT.cbDegraded;
    } else {
      els.cbIndicator.textContent = TXT.cbClosed;
    }
  }

  function updateControlsUI() {
    els.btnRun.textContent = state.running
      ? TXT.stop
      : (state.metrics.wallMs > 0 ? TXT.replay : TXT.run);

    if (state.running) {
      els.btnFault.textContent = state.liveInjectRequested ? TXT.faultQueued : TXT.faultLive;
      els.btnFault.setAttribute('aria-pressed', state.liveInjectRequested ? 'true' : 'false');
    } else {
      els.btnFault.textContent = state.armedFault ? TXT.faultArmed : TXT.faultIdle;
      els.btnFault.setAttribute('aria-pressed', state.armedFault ? 'true' : 'false');
    }

    els.cfgFallback.setAttribute('aria-pressed', state.fallbackEnabled ? 'true' : 'false');
    els.cfgFallback.textContent = state.fallbackEnabled ? TXT.fbOn : TXT.fbOff;

    els.cfgSpeed.setAttribute('aria-pressed', state.speed > 1 ? 'true' : 'false');
    els.cfgSpeed.textContent = state.speed > 1 ? TXT.speed2 : TXT.speed1;

    els.customBox.hidden = state.scenarioKey !== 'custom';
  }

  function addNodeStats(nodeId, inTok, outTok, ms, usedFallback) {
    const rt = state.nodeRuntime[nodeId];
    rt.inTok += inTok;
    rt.outTok += outTok;
    rt.ms += ms;
    state.metrics.inTok += inTok;
    state.metrics.outTok += outTok;
    state.metrics.seqMs += ms;
    state.metrics.costUsd += calcNodeCostUsd(nodeId, inTok, outTok, usedFallback);
    updateDagVisuals();
    updateTelemetryUI();
  }

  function shouldInject502() {
    const active = state.armedFault || state.liveInjectRequested;
    return active && (state.faultMode === '502_timeout' || state.faultMode === 'both');
  }

  function shouldInjectCriticReject() {
    const active = state.armedFault || state.liveInjectRequested;
    return active && (state.faultMode === 'critic_reject' || state.faultMode === 'both');
  }

  async function runSingleNode(nodeId, scNode, runId, options = {}) {
    const rt = state.nodeRuntime[nodeId];
    rt.state = 'thinking';
    updateDagVisuals();
    if (state.selectedNode === nodeId && state.activeTab === 'node') renderInspector();

    const ok1 = await sleep(Math.round(scNode.ms * 0.55), runId);
    if (!ok1) return { aborted: true };

    if (options.trigger502) {
      state.metrics.faultOccurred = true;
      state.metrics.faults += 1;
      rt.state = 'error';
      updateDagVisuals();
      triggerShake(nodeId);
      updateStatusPill('error');
      updateCbBadge('open');
      addTrace(TXT.trace.http502(TXT.nodes[nodeId].title), 'error');
      updateTelemetryUI();

      for (let attempt = 1; attempt <= state.retries; attempt++) {
        const waitMs = 260 * attempt;
        rt.retries = attempt;
        addTrace(TXT.trace.retry(TXT.nodes[nodeId].title, attempt, state.retries, waitMs), 'fallback');
        if (state.selectedNode === nodeId && state.activeTab === 'node') renderInspector();
        const okRetry = await sleep(waitMs, runId);
        if (!okRetry) return { aborted: true };
      }

      if (!state.fallbackEnabled) {
        state.metrics.degraded = true;
        rt.output = IS_EN
          ? 'ERROR: HTTP 502 Bad Gateway after max retries. Fallback model is disabled.'
          : 'ОШИБКА: HTTP 502 Bad Gateway после исчерпания ретраев. Fallback-модель выключена.';
        updateCbBadge('degraded');
        addTrace(TXT.trace.fallbackFail(TXT.nodes[nodeId].title), 'error');
        updateDagVisuals();
        if (state.selectedNode === nodeId && state.activeTab === 'node') renderInspector();
        return { aborted: false, failed: true, ms: scNode.ms + state.retries * 300 };
      }

      rt.usedFallback = true;
      rt.model = MODELS[nodeId].fallback;
      rt.state = 'fallback';
      state.metrics.recoveries += 1;
      updateStatusPill('fallback');
      updateCbBadge('recovered');
      addTrace(TXT.trace.fallbackSwitch(TXT.nodes[nodeId].title, rt.model), 'fallback');
      updateDagVisuals();
      if (state.selectedNode === nodeId && state.activeTab === 'node') renderInspector();

      const okFb = await sleep(Math.round(scNode.ms * 0.5), runId);
      if (!okFb) return { aborted: true };

      rt.output = scNode.output;
      const totalMs = Math.round(scNode.ms * 0.9 + state.retries * 240);
      addNodeStats(nodeId, scNode.inTok, scNode.outTok, totalMs, true);
      addTrace(TXT.trace.nodeDone(`${TXT.nodes[nodeId].title} (${rt.model})`, totalMs, scNode.inTok + scNode.outTok), 'done');
      if (state.selectedNode === nodeId && state.activeTab === 'node') renderInspector();
      return { aborted: false, failed: false, ms: totalMs, fallback: true };
    }

    const ok2 = await sleep(Math.round(scNode.ms * 0.45), runId);
    if (!ok2) return { aborted: true };

    rt.state = 'done';
    rt.output = options.useFixed && scNode.outputFixed ? scNode.outputFixed : scNode.output;
    addNodeStats(nodeId, scNode.inTok, scNode.outTok, scNode.ms, false);
    addTrace(TXT.trace.nodeDone(TXT.nodes[nodeId].title, scNode.ms, scNode.inTok + scNode.outTok), 'done');
    if (state.selectedNode === nodeId && state.activeTab === 'node') renderInspector();
    return { aborted: false, failed: false, ms: scNode.ms, fallback: false };
  }

  async function runSimulation() {
    state.runId += 1;
    const runId = state.runId;
    state.running = true;
    state.liveInjectRequested = false;
    state.startTs = performance.now();

    initNodeRuntime();
    resetEdges();
    updateDagVisuals();
    updateControlsUI();
    updateTelemetryUI();
    updateStatusPill('thinking');
    updateCbBadge('closed');

    const sc = getActiveScenario();
    const fast = state.topology === 'fast_4';
    const strict = state.topology === 'strict_dual';

    addTrace(TXT.trace.start(sc.name, state.topology), 'info');
    renderInspector();

    // 1. Router
    const rRes = await runSingleNode('router', sc.nodes.router, runId);
    if (rRes.aborted) return;
    state.metrics.wallMs += rRes.ms;
    updateTelemetryUI();
    addTrace(TXT.trace.routerDone(fast ? 'Coder' : 'Researcher + Coder (parallel)'), 'info');

    // 2. Worker layer (parallel or fast single)
    let injected502Done = false;
    let workerWallMs = 0;

    if (fast) {
      if (!(await animatePulse('e-r-cod', 'active', 420, runId))) return;
      const fire502 = shouldInject502();
      if (fire502) injected502Done = true;
      const cRes = await runSingleNode('coder', sc.nodes.coder, runId, { trigger502: fire502 });
      if (cRes.aborted) return;
      workerWallMs = cRes.ms;
      state.metrics.wallMs += workerWallMs;
      updateTelemetryUI();
      if (cRes.failed) {
        finishDegraded(runId);
        return;
      }
      if (!(await animatePulse('e-cod-cri', cRes.fallback ? 'fallback' : 'active', 420, runId))) return;
    } else {
      addTrace(TXT.trace.parallelLaunch, 'info');
      const pEdges = await Promise.all([
        animatePulse('e-r-res', 'active', 430, runId),
        animatePulse('e-r-cod', 'active', 430, runId)
      ]);
      if (pEdges.some((v) => !v)) return;

      const fire502 = shouldInject502();
      if (fire502) injected502Done = true;

      const [resOut, codOut] = await Promise.all([
        runSingleNode('researcher', sc.nodes.researcher, runId),
        runSingleNode('coder', sc.nodes.coder, runId, { trigger502: fire502 })
      ]);
      if (resOut.aborted || codOut.aborted) return;
      workerWallMs = Math.max(resOut.ms, codOut.ms);
      state.metrics.wallMs += workerWallMs;
      updateTelemetryUI();

      if (codOut.failed) {
        finishDegraded(runId);
        return;
      }

      const toCritic = [
        animatePulse('e-res-cri', 'active', 410, runId),
        animatePulse('e-cod-cri', codOut.fallback ? 'fallback' : 'active', 410, runId)
      ];
      if (strict) toCritic.push(animatePulse('e-res-rev', 'active', 460, runId));
      const pCrit = await Promise.all(toCritic);
      if (pCrit.some((v) => !v)) return;
    }

    // 3. Critic / QA (with optional QA reject revision loop or late live-injected 502)
    const late502 = !injected502Done && shouldInject502();
    const fireReject = shouldInjectCriticReject();

    if (fireReject) {
      const criRt = state.nodeRuntime.critic;
      criRt.state = 'thinking';
      updateDagVisuals();
      if (!(await sleep(380, runId))) return;

      state.metrics.faultOccurred = true;
      state.metrics.faults += 1;
      criRt.state = 'error';
      criRt.output = `QA REJECT:\n${sc.criticDefect}\nAction: sending targeted revision back to Coder.`;
      updateDagVisuals();
      triggerShake('critic');
      updateStatusPill('error');
      updateCbBadge('open');
      addTrace(TXT.trace.criticReject(sc.criticDefect), 'error');
      updateTelemetryUI();
      if (state.selectedNode === 'critic' && state.activeTab === 'node') renderInspector();

      if (!(await sleep(340, runId))) return;
      addTrace(TXT.trace.criticLoop, 'fallback');
      if (!(await animatePulse('e-cri-cod', 'error', 540, runId))) return;

      const codRt = state.nodeRuntime.coder;
      codRt.state = 'fallback';
      codRt.retries += 1;
      updateDagVisuals();
      if (!(await sleep(520, runId))) return;

      codRt.output = sc.nodes.coder.outputFixed || sc.nodes.coder.output;
      addNodeStats('coder', 140, 110, 460, true);
      state.metrics.wallMs += 460;
      state.metrics.recoveries += 1;
      updateStatusPill('fallback');
      updateCbBadge('recovered');
      updateTelemetryUI();

      if (!(await animatePulse('e-cod-cri', 'fallback', 440, runId))) return;
    }

    const criRes = await runSingleNode('critic', sc.nodes.critic, runId, { trigger502: late502 });
    if (criRes.aborted) return;
    state.metrics.wallMs += criRes.ms;
    updateTelemetryUI();
    if (criRes.failed) {
      finishDegraded(runId);
      return;
    }
    addTrace(TXT.trace.criticPass, 'done');

    // 4. Reviewer (skipped in fast_4)
    if (fast) {
      if (!(await animatePulse('e-cri-out', 'active', 420, runId))) return;
    } else {
      const revPulses = [
        animatePulse('e-cri-rev', 'active', 390, runId),
        animatePulse('e-cod-rev', 'active', 390, runId)
      ];
      if ((await Promise.all(revPulses)).some((v) => !v)) return;

      if (strict) {
        addTrace(TXT.trace.dualCheck, 'info');
      }
      const revRes = await runSingleNode('reviewer', sc.nodes.reviewer, runId);
      if (revRes.aborted) return;
      state.metrics.wallMs += revRes.ms + (strict ? 220 : 0);
      updateTelemetryUI();
      if (!(await animatePulse('e-rev-out', 'active', 420, runId))) return;
    }

    // 5. Final Output
    const outRes = await runSingleNode('output', sc.nodes.output, runId);
    if (outRes.aborted) return;
    state.metrics.wallMs += outRes.ms;
    state.finalOutputText = sc.nodes.output.output;

    state.running = false;
    state.armedFault = false;
    state.liveInjectRequested = false;

    const endState = state.metrics.recoveries > 0 ? 'fallback' : 'done';
    updateStatusPill(endState);
    if (state.metrics.recoveries > 0) updateCbBadge('recovered');
    addTrace(TXT.trace.finished(fmtInt(state.metrics.wallMs), fmtInt(state.metrics.inTok + state.metrics.outTok)), 'done');

    updateControlsUI();
    updateTelemetryUI();
    if (state.activeTab === 'output' || state.selectedNode === 'output') {
      renderInspector();
    }
  }

  function finishDegraded(runId) {
    if (runId !== state.runId) return;
    state.running = false;
    state.armedFault = false;
    state.liveInjectRequested = false;
    state.finalOutputText = IS_EN
      ? 'PIPELINE DEGRADED: Upstream returned HTTP 502 after all retries and Fallback model is OFF.\nSwitch "Fallback model: ON" and replay to watch automatic recovery.'
      : 'ПАЙПЛАЙН В ДЕГРАДАЦИИ: Узел вернул HTTP 502 после всех ретраев, а Fallback-модель выключена.\nВключите «Fallback-модель: ВКЛ» и перезапустите прогон, чтобы увидеть авто-восстановление.';
    updateStatusPill('error');
    updateControlsUI();
    updateTelemetryUI();
    renderInspector();
  }

  function stopSimulation() {
    if (!state.running) return;
    state.runId += 1;
    state.running = false;
    state.liveInjectRequested = false;
    resetEdges();
    updateStatusPill('idle');
    addTrace(TXT.trace.stopped, 'info');
    updateControlsUI();
    updateTelemetryUI();
  }

  function pyStr(str) {
    return '"' + String(str)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\r?\n/g, '\\n') + '"';
  }

  function generatePythonCode() {
    const sc = getActiveScenario();
    const pyBool = state.fallbackEnabled ? 'True' : 'False';
    const simFault = state.armedFault ? state.faultMode : 'none';

    return `import asyncio
import logging
import time
from dataclasses import dataclass

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("swarm_pipeline")

TOPOLOGY = ${pyStr(state.topology)}
MAX_RETRIES = ${state.retries}
ENABLE_FALLBACK = ${pyBool}
SIMULATE_FAULT = ${pyStr(simFault)}
DEFAULT_TASK = ${pyStr(sc.task)}


@dataclass
class AgentResult:
    agent: str
    model: str
    output: str
    tokens: int
    latency_ms: int
    used_fallback: bool = False


class CircuitBreaker:
    def __init__(self, threshold: int = 2) -> None:
        self.threshold = threshold
        self.failures = 0
        self.is_open = False

    def record_failure(self) -> None:
        self.failures += 1
        if self.failures >= self.threshold:
            self.is_open = True

    def record_success(self) -> None:
        self.failures = 0
        self.is_open = False


async def call_llm(agent: str, model: str, prompt: str, fail_502: bool = False) -> AgentResult:
    started = time.perf_counter()
    await asyncio.sleep(0.12)
    if fail_502:
        raise TimeoutError(f"HTTP 502 Bad Gateway from {model}")
    elapsed = int((time.perf_counter() - started) * 1000)
    tokens = max(120, len(prompt) // 3 + 180)
    return AgentResult(
        agent=agent,
        model=model,
        output=f"[{agent}:{model}] processed: {prompt[:90]}",
        tokens=tokens,
        latency_ms=elapsed,
    )


class SwarmOrchestrator:
    def __init__(self, topology: str, max_retries: int, enable_fallback: bool) -> None:
        self.topology = topology
        self.max_retries = max_retries
        self.enable_fallback = enable_fallback
        self.breakers = {
            name: CircuitBreaker()
            for name in ("router", "researcher", "coder", "critic", "reviewer")
        }

    async def run_agent(
        self,
        agent: str,
        primary_model: str,
        fallback_model: str,
        prompt: str,
        inject_502: bool = False,
    ) -> AgentResult:
        breaker = self.breakers[agent]
        last_error: Exception | None = None

        for attempt in range(1, self.max_retries + 1):
            try:
                res = await call_llm(agent, primary_model, prompt, fail_502=inject_502)
                breaker.record_success()
                return res
            except Exception as exc:
                last_error = exc
                breaker.record_failure()
                backoff = 0.2 * attempt
                log.warning("%s failed (%s) - retry %d/%d in %.1fs", agent, exc, attempt, self.max_retries, backoff)
                await asyncio.sleep(backoff)

        if not self.enable_fallback:
            raise RuntimeError(f"{agent} exhausted retries and fallback is disabled") from last_error

        log.warning("Circuit breaker OPEN on %s -> routing to fallback %s", agent, fallback_model)
        res = await call_llm(agent, fallback_model, prompt, fail_502=False)
        res.used_fallback = True
        return res

    async def execute(self, task: str, simulate_fault: str = "none") -> dict:
        t0 = time.perf_counter()
        results: list[AgentResult] = []
        inject_502 = simulate_fault in ("502_timeout", "both")
        inject_qa = simulate_fault in ("critic_reject", "both")

        router_res = await self.run_agent("router", "gpt-4o-mini", "llama-3.1-8b", f"Decompose: {task}")
        results.append(router_res)

        if self.topology == "fast_4":
            coder_res = await self.run_agent(
                "coder", "claude-3.5-sonnet", "deepseek-v3-fb", router_res.output, inject_502=inject_502
            )
            results.append(coder_res)
            worker_context = coder_res.output
        else:
            researcher_task = self.run_agent("researcher", "claude-3.5-sonnet", "gpt-4o-mini", router_res.output)
            coder_task = self.run_agent(
                "coder", "claude-3.5-sonnet", "deepseek-v3-fb", router_res.output, inject_502=inject_502
            )
            researcher_res, coder_res = await asyncio.gather(researcher_task, coder_task)
            results.extend([researcher_res, coder_res])
            worker_context = f"{researcher_res.output}\\n{coder_res.output}"

        if inject_qa:
            log.warning("Critic QA rejected draft -> sending revision request back to coder")
            fix_res = await self.run_agent("coder", "deepseek-v3-fb", "gpt-4o-mini", f"Fix QA issues: {worker_context}")
            fix_res.used_fallback = True
            results.append(fix_res)
            worker_context = fix_res.output

        critic_res = await self.run_agent("critic", "gpt-4o-mini", "qwen-2.5-32b", f"Verify: {worker_context}")
        results.append(critic_res)

        final_text = critic_res.output
        if self.topology != "fast_4":
            prompt = f"Review and polish: {critic_res.output}"
            if self.topology == "strict_dual":
                prompt = f"Dual-Review cross-check: {worker_context}\\n{critic_res.output}"
            reviewer_res = await self.run_agent("reviewer", "gpt-4o-mini", "claude-haiku-fb", prompt)
            results.append(reviewer_res)
            final_text = reviewer_res.output

        wall_ms = int((time.perf_counter() - t0) * 1000)
        return {
            "topology": self.topology,
            "wall_clock_ms": wall_ms,
            "total_tokens": sum(r.tokens for r in results),
            "fallbacks_used": sum(1 for r in results if r.used_fallback),
            "final_output": final_text,
        }


async def main() -> None:
    orchestrator = SwarmOrchestrator(
        topology=TOPOLOGY,
        max_retries=MAX_RETRIES,
        enable_fallback=ENABLE_FALLBACK,
    )
    summary = await orchestrator.execute(DEFAULT_TASK, simulate_fault=SIMULATE_FAULT)
    log.info("Swarm finished: %s", summary)


if __name__ == "__main__":
    asyncio.run(main())
`;
  }

  function updateExportUI() {
    const tags = [
      `topology=${state.topology}`,
      `max_retries=${state.retries}`,
      `fallback=${state.fallbackEnabled ? 'ON' : 'OFF'}`,
      `fault=${state.armedFault ? state.faultMode : 'none'}`
    ];
    els.exportTags.innerHTML = tags.map((t) => `<span class="export-tag">${escapeHtml(t)}</span>`).join('');
    if (!els.codePreviewWrap.hidden) {
      els.codePreview.textContent = generatePythonCode();
    }
  }

  function downloadPythonFile() {
    const code = generatePythonCode();
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'swarm_pipeline.py';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyPythonCode() {
    const code = generatePythonCode();
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    els.btnCopyPy.textContent = TXT.copied;
    window.setTimeout(() => { els.btnCopyPy.textContent = TXT.copy; }, 1600);
  }

  function bindEvents() {
    document.querySelectorAll('.scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.running) stopSimulation();
        state.scenarioKey = btn.dataset.scenario;
        document.querySelectorAll('.scenario-btn').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        initNodeRuntime();
        resetEdges();
        updateDagVisuals();
        updateControlsUI();
        updateTelemetryUI();
        updateExportUI();
        renderInspector();
      });
    });

    els.customInput.addEventListener('input', () => {
      state.customGoal = els.customInput.value;
      if (state.scenarioKey === 'custom' && !state.running) {
        initNodeRuntime();
        updateDagVisuals();
        updateTelemetryUI();
        updateExportUI();
        renderInspector();
      }
    });

    els.customInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        state.customGoal = els.customInput.value.trim() || TXT.defaultCustom;
        els.customInput.value = state.customGoal;
        runSimulation();
      }
    });

    els.btnCustomRun.addEventListener('click', () => {
      state.customGoal = els.customInput.value.trim() || TXT.defaultCustom;
      els.customInput.value = state.customGoal;
      updateExportUI();
      runSimulation();
    });

    document.querySelectorAll('.preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        els.customInput.value = chip.dataset.preset;
        state.customGoal = chip.dataset.preset;
        initNodeRuntime();
        updateDagVisuals();
        updateTelemetryUI();
        updateExportUI();
        renderInspector();
      });
    });

    els.btnRun.addEventListener('click', () => {
      if (state.running) {
        stopSimulation();
      } else {
        runSimulation();
      }
    });

    els.btnFault.addEventListener('click', () => {
      if (state.running) {
        if (!state.liveInjectRequested) {
          state.liveInjectRequested = true;
          addTrace(TXT.trace.userFault, 'error');
          updateControlsUI();
        }
      } else {
        state.armedFault = !state.armedFault;
        updateControlsUI();
        updateExportUI();
      }
    });

    els.cfgFaultMode.addEventListener('change', () => {
      state.faultMode = els.cfgFaultMode.value;
      updateExportUI();
    });

    els.cfgTopology.addEventListener('change', () => {
      if (state.running) stopSimulation();
      state.topology = els.cfgTopology.value;
      initNodeRuntime();
      resetEdges();
      updateDagVisuals();
      updateTelemetryUI();
      updateExportUI();
      renderInspector();
    });

    els.cfgRetries.addEventListener('change', () => {
      state.retries = Number(els.cfgRetries.value) || 2;
      updateExportUI();
    });

    els.cfgFallback.addEventListener('click', () => {
      state.fallbackEnabled = !state.fallbackEnabled;
      updateControlsUI();
      updateExportUI();
    });

    els.cfgSpeed.addEventListener('click', () => {
      state.speed = state.speed === 1 ? 2 : 1;
      updateControlsUI();
    });

    els.inspTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.activeTab = tab.dataset.tab;
        renderInspector();
      });
    });

    els.btnDownloadPy.addEventListener('click', downloadPythonFile);
    els.btnCopyPy.addEventListener('click', copyPythonCode);
    els.btnToggleCode.addEventListener('click', () => {
      const opening = els.codePreviewWrap.hidden;
      els.codePreviewWrap.hidden = !opening;
      els.btnToggleCode.setAttribute('aria-expanded', opening ? 'true' : 'false');
      els.btnToggleCode.textContent = opening ? TXT.hideCode : TXT.showCode;
      if (opening) els.codePreview.textContent = generatePythonCode();
    });
  }

  function init() {
    els.dagSvg = $('dag-svg');
    if (!els.dagSvg) return;

    els.btnRun = $('btn-run');
    els.btnFault = $('btn-fault');
    els.customBox = $('custom-box');
    els.customInput = $('custom-task-input');
    els.btnCustomRun = $('btn-custom-run');
    els.cfgFaultMode = $('cfg-fault-mode');
    els.cfgTopology = $('cfg-topology');
    els.cfgRetries = $('cfg-retries');
    els.cfgFallback = $('cfg-fallback');
    els.cfgSpeed = $('cfg-speed');
    els.runStatusPill = $('run-status-pill');
    els.cbIndicator = $('cb-indicator');
    els.inspTabs = [...document.querySelectorAll('.insp-tab')];
    els.inspBody = $('insp-body');
    els.kpiTokens = $('kpi-tokens');
    els.kpiTokensSub = $('kpi-tokens-sub');
    els.kpiLatency = $('kpi-latency');
    els.kpiLatencySub = $('kpi-latency-sub');
    els.kpiCost = $('kpi-cost');
    els.kpiCostSub = $('kpi-cost-sub');
    els.kpiResilience = $('kpi-resilience');
    els.kpiResilienceSub = $('kpi-resilience-sub');
    els.cmpVerdict = $('cmp-verdict');
    els.cmpRelSwarm = $('cmp-rel-swarm');
    els.barRelSwarm = $('bar-rel-swarm');
    els.cmpRelMono = $('cmp-rel-mono');
    els.barRelMono = $('bar-rel-mono');
    els.cmpLatSwarm = $('cmp-lat-swarm');
    els.barLatSwarm = $('bar-lat-swarm');
    els.cmpLatMono = $('cmp-lat-mono');
    els.barLatMono = $('bar-lat-mono');
    els.cmpCostSwarm = $('cmp-cost-swarm');
    els.barCostSwarm = $('bar-cost-swarm');
    els.cmpCostMono = $('cmp-cost-mono');
    els.barCostMono = $('bar-cost-mono');
    els.cmpNote = $('cmp-note');
    els.exportTags = $('export-tags');
    els.btnDownloadPy = $('btn-download-py');
    els.btnCopyPy = $('btn-copy-py');
    els.btnToggleCode = $('btn-toggle-code');
    els.codePreviewWrap = $('code-preview-wrap');
    els.codePreview = $('code-preview');

    buildDagSvg();
    initNodeRuntime();
    updateDagVisuals();
    updateControlsUI();
    updateTelemetryUI();
    updateExportUI();
    renderInspector();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
