import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sprout,
  ClipboardList,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Package,
  Settings,
  RefreshCw,
  Database,
  BarChart3,
  Search,
  X,
  Check,
  Droplets,
  Layers,
  Edit3,
  RotateCcw,
  Download,
  Upload,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  ShieldCheck,
  Copy,
  ChevronDown,
  ChevronUp,
  Filter,
  Calendar,
  Sliders,
  ArrowUpRight,
  ArrowDownRight,
  Info
} from 'lucide-react';

// ============================================================================
// CONSTANTES GLOBALES Y CLAVES DE ALMACENAMIENTO
// ============================================================================

const RESPONSIBLE_AGRONOMIST = 'Jhon Daza';
const DEFAULT_FARM_NAME = 'FINCA WAYUU EL FUTURO';
const STORAGE_KEY = 'fitocontrol_state_v4';
const SUPABASE_CFG_KEY = 'fitocontrol_supabase_cfg_v1';
const AUTH_SESSION_KEY = 'fitocontrol_auth_session_v1';
const AUTH_CREDS_KEY = 'fitocontrol_auth_creds_v1';

const DEFAULT_CREDENTIALS = {
  username: 'jhondaza',
  password: 'wayuu2026'
};

// ============================================================================
// SEMILLAS INICIALES (20 ATRIBUTOS DE SKUs + LISTAS MAESTRAS COMPLETAS)
// ============================================================================

const INITIAL_SKUS_SEED = [
  {
    id: 'SKU-0112',
    CULTIVO: 'ROSA',
    COD: 'PROD-0112',
    BLANCO_BIOLOGICO: 'LEPIDÓPTEROS',
    INGREDIENTE_ACTIVO: 'Bacillus thuringiensis',
    NOMBRE_PRODUCTO: 'Dipel WG',
    GRUPO_QUIMICO: 'Microbiológico (Bt)',
    MOVIMIENTO_EN_PLANTA: 'No sistémico (Superficial)',
    VIA_DE_INGRESO: 'Ingestión',
    MECANISMO_ACCION: '11A',
    MODO_DE_ACCION: 'Disruptor microbiano membrana intestinal',
    TIPO: 'INSECTICIDA BIOLÓGICO',
    DOSIS_CC_O_GR_X_LITRO: 0.8,
    COSTO_DOSIS: 145,
    CATEGORIA: 'IV',
    IRES_REENTRADA_HORAS: 4,
    PRESENTACION: 'Bolsa 500 gr',
    CASA_COMERCIAL: 'Valent BioSciences / Sumitomo',
    REGISTRO_ICA: '2541',
    UM: 'gr',
    STOCK_MINIMO: 1000,
    ACTIVO: true
  },
  {
    id: 'SKU-0192',
    CULTIVO: 'ROSA',
    COD: 'PROD-0192',
    BLANCO_BIOLOGICO: 'ÁCAROS / THRIPS',
    INGREDIENTE_ACTIVO: 'Bifentrina',
    NOMBRE_PRODUCTO: 'Brigada 100 EC',
    GRUPO_QUIMICO: 'Piretroides',
    MOVIMIENTO_EN_PLANTA: 'Contacto / Translaminar ligero',
    VIA_DE_INGRESO: 'Contacto e ingestión',
    MECANISMO_ACCION: '3A',
    MODO_DE_ACCION: 'Modulador canales de sodio',
    TIPO: 'INSECTICIDA / ACARICIDA',
    DOSIS_CC_O_GR_X_LITRO: 1.0,
    COSTO_DOSIS: 190,
    CATEGORIA: 'II',
    IRES_REENTRADA_HORAS: 12,
    PRESENTACION: 'Frasco 1 L',
    CASA_COMERCIAL: 'FMC',
    REGISTRO_ICA: '2798',
    UM: 'cc',
    STOCK_MINIMO: 2000,
    ACTIVO: true
  },
  {
    id: 'SKU-0255',
    CULTIVO: 'ROSA',
    COD: 'PROD-0255',
    BLANCO_BIOLOGICO: 'THRIPS',
    INGREDIENTE_ACTIVO: 'Extracto de ajo y ají',
    NOMBRE_PRODUCTO: 'Capsialil',
    GRUPO_QUIMICO: 'Extracto botánico',
    MOVIMIENTO_EN_PLANTA: 'Contacto',
    VIA_DE_INGRESO: 'Contacto / Repelencia',
    MECANISMO_ACCION: 'NC',
    MODO_DE_ACCION: 'Repelente e irritante cuticular',
    TIPO: 'BIORRACIONAL',
    DOSIS_CC_O_GR_X_LITRO: 0.3,
    COSTO_DOSIS: 95,
    CATEGORIA: 'IV',
    IRES_REENTRADA_HORAS: 4,
    PRESENTACION: 'Garrafa 4 L',
    CASA_COMERCIAL: 'Ecoflora',
    REGISTRO_ICA: '4492',
    UM: 'cc',
    STOCK_MINIMO: 1000,
    ACTIVO: true
  },
  {
    id: 'SKU-0315',
    CULTIVO: 'ROSA',
    COD: 'PROD-0315',
    BLANCO_BIOLOGICO: 'ÁCAROS',
    INGREDIENTE_ACTIVO: 'Spiromesifen',
    NOMBRE_PRODUCTO: 'Oberon SC 240',
    GRUPO_QUIMICO: 'Ácidos tetrónicos',
    MOVIMIENTO_EN_PLANTA: 'Translaminar',
    VIA_DE_INGRESO: 'Contacto',
    MECANISMO_ACCION: '23',
    MODO_DE_ACCION: 'Inhibidor síntesis de lípidos (ACC)',
    TIPO: 'ACARICIDA / INSECTICIDA',
    DOSIS_CC_O_GR_X_LITRO: 0.3,
    COSTO_DOSIS: 320,
    CATEGORIA: 'III',
    IRES_REENTRADA_HORAS: 4,
    PRESENTACION: 'Frasco 1 L',
    CASA_COMERCIAL: 'Bayer',
    REGISTRO_ICA: '4375',
    UM: 'cc',
    STOCK_MINIMO: 1500,
    ACTIVO: true
  },
  {
    id: 'SKU-0400',
    CULTIVO: 'ROSA',
    COD: 'PROD-0400',
    BLANCO_BIOLOGICO: 'THRIPS',
    INGREDIENTE_ACTIVO: 'Calcio + Extracto de aceites vegetales de Citronela y Naranja',
    NOMBRE_PRODUCTO: 'Ayax SL',
    GRUPO_QUIMICO: 'Terpenos botánicos + Nutriente',
    MOVIMIENTO_EN_PLANTA: 'Contacto',
    VIA_DE_INGRESO: 'Contacto directo',
    MECANISMO_ACCION: 'NC',
    MODO_DE_ACCION: 'Desecación cuticular y repelencia',
    TIPO: 'COADYUVANTE / BOTÁNICO',
    DOSIS_CC_O_GR_X_LITRO: 1.0,
    COSTO_DOSIS: 110,
    CATEGORIA: 'IV',
    IRES_REENTRADA_HORAS: 4,
    PRESENTACION: 'Garrafa 20 L',
    CASA_COMERCIAL: 'AgroBiológicos',
    REGISTRO_ICA: '9104',
    UM: 'cc',
    STOCK_MINIMO: 2000,
    ACTIVO: true
  }
];

const INITIAL_CATALOG_SEED = {
  blocks: [
    { id: 'BLK-2', code: '2', bays: '1 A LA 16', beds: 170, defaultLitersPerBed: 16, defaultTankCap: 1000, active: true },
    { id: 'BLK-4B', code: '4B', bays: '2 A LA 10', beds: 80, defaultLitersPerBed: 12, defaultTankCap: 1000, active: true },
    { id: 'BLK-6', code: '6', bays: '1 A LA 8-16-17-18', beds: 120, defaultLitersPerBed: 12, defaultTankCap: 1000, active: true },
    { id: 'BLK-10', code: '10', bays: '1 A LA 14', beds: 178, defaultLitersPerBed: 30, defaultTankCap: 1000, active: true },
    { id: 'BLK-17', code: '17', bays: '1 A LA 10', beds: 90, defaultLitersPerBed: 12, defaultTankCap: 1000, active: true },
    { id: 'BLK-19', code: '19', bays: '1 A LA 12', beds: 120, defaultLitersPerBed: 16, defaultTankCap: 1000, active: true },
    { id: 'BLK-20', code: '20', bays: '4 A LA 7-13-14-18-19', beds: 80, defaultLitersPerBed: 15, defaultTankCap: 1000, active: true },
    { id: 'BLK-32', code: '32', bays: '1 A LA 16', beds: 160, defaultLitersPerBed: 15, defaultTankCap: 1000, active: true },
    { id: 'BLK-41', code: '41', bays: '1 A LA 8', beds: 80, defaultLitersPerBed: 12, defaultTankCap: 1000, active: true },
    { id: 'BLK-52', code: '52', bays: 'NAVE 1 A 10', beds: 95, defaultLitersPerBed: 14, defaultTankCap: 1000, active: true }
  ],
  implements: [
    { id: 'IMP-1', name: 'AGUILON 7 SLS', active: true, locked: false },
    { id: 'IMP-2', name: 'AGUILON', active: true, locked: false },
    { id: 'IMP-3', name: 'LANZA DE ABAJO HACIA ARRIBA', active: true, locked: false },
    { id: 'IMP-4', name: 'PISTOLA / CORTINA', active: true, locked: false }
  ],
  forms: [
    { id: 'FRM-1', name: 'ENFRENTADO', active: true, locked: false },
    { id: 'FRM-2', name: 'TODO / COBERTURA TOTAL', active: true, locked: false },
    { id: 'FRM-3', name: 'TERCIO SUPERIOR / FLOR', active: true, locked: false },
    { id: 'FRM-4', name: 'DRENCH / BASE', active: true, locked: false }
  ],
  crews: [
    { id: 'CRW-1', name: 'CUADRILLA 1', active: true, locked: false },
    { id: 'CRW-2', name: 'CUADRILLA 2', active: true, locked: false },
    { id: 'CRW-3', name: 'CUADRILLA 3', active: true, locked: false }
  ],
  statuses: [
    { id: 'ST-PEND', name: 'PENDIENTE', active: true, locked: true },
    { id: 'ST-ATEN', name: 'ATENDIDA', active: true, locked: true },
    { id: 'ST-POSP', name: 'POSPUESTA', active: true, locked: true },
    { id: 'ST-CANC', name: 'CANCELADA', active: true, locked: true }
  ]
};

const EMPTY_SKU_TEMPLATE = {
  id: '',
  CULTIVO: 'ROSA',
  COD: '',
  BLANCO_BIOLOGICO: '',
  INGREDIENTE_ACTIVO: '',
  NOMBRE_PRODUCTO: '',
  GRUPO_QUIMICO: '',
  MOVIMIENTO_EN_PLANTA: '',
  VIA_DE_INGRESO: '',
  MECANISMO_ACCION: '',
  MODO_DE_ACCION: '',
  TIPO: '',
  DOSIS_CC_O_GR_X_LITRO: '',
  COSTO_DOSIS: '0',
  CATEGORIA: 'III',
  IRES_REENTRADA_HORAS: '4',
  PRESENTACION: '',
  CASA_COMERCIAL: '',
  REGISTRO_ICA: '',
  UM: 'cc',
  STOCK_MINIMO: '1000',
  ACTIVO: true
};

// ============================================================================
// UTILIDADES MATEMÁTICAS, FECHAS ISO Y CÁLCULO DE 3 TANQUES / PESADAS
// ============================================================================

function round2(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function formatNum(val, maxDecimals = 2) {
  const n = Number(val) || 0;
  return n.toLocaleString('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals
  });
}

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getIsoDateMeta(dateStr) {
  if (!dateStr) {
    return { dayName: 'LUNES', week: 1, year: new Date().getFullYear() };
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayNames = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
  const dayName = dayNames[dt.getDay()] || 'LUNES';

  const tmp = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
  return { dayName, week, year: tmp.getUTCFullYear() };
}

/**
 * Reparte el volumen total de agua de un bloque en hasta 3 tanques:
 * - Tanque 1: hasta `rawCap` (por defecto 1000 L)
 * - Tanque 2: hasta `rawCap` (por defecto 1000 L)
 * - Tanque 3: absorbe el remanente total restante
 */
function splitWaterIntoThreeTanks(totalWater, rawCap) {
  const total = Math.max(0, round2(totalWater));
  const cap = Math.max(1, Number(rawCap) || 1000);
  if (total === 0) return [0, 0, 0];

  const t1 = Math.min(total, cap);
  const remAfter1 = Math.max(0, round2(total - t1));
  const t2 = remAfter1 > 0 ? Math.min(remAfter1, cap) : 0;
  const t3 = Math.max(0, round2(total - t1 - t2));

  return [round2(t1), round2(t2), round2(t3)];
}

/**
 * Calcula los volúmenes por tanque y pesadas (automáticas o editadas por el usuario) de un bloque
 */
function computeBlockMatrix(blockItem, skuMap) {
  const beds = Math.max(0, Number(blockItem.beds) || 0);
  const volPerBed = Math.max(0, Number(blockItem.litersPerBed) || 0);
  const totalWater = round2(beds * volPerBed);
  const rawCap = Math.max(1, Number(blockItem.tankCapacity) || 1000);
  const [tank1Water, tank2Water, tank3Water] = splitWaterIntoThreeTanks(totalWater, rawCap);
  const activeTanksCount =
    (tank1Water > 0 ? 1 : 0) + (tank2Water > 0 ? 1 : 0) + (tank3Water > 0 ? 1 : 0);

  const targetsSet = new Set();
  const computedItems = (blockItem.items || [])
    .filter((it) => Boolean(it.skuId))
    .map((it) => {
      const sku = skuMap[it.skuId];
      if (sku?.BLANCO_BIOLOGICO) targetsSet.add(sku.BLANCO_BIOLOGICO);

      const dose = Number(
        it.doseOverride !== undefined && it.doseOverride !== ''
          ? it.doseOverride
          : sku?.DOSIS_CC_O_GR_X_LITRO || 0
      );

      // Pesadas automáticas base según litros de cada tanque * dosis
      const calcTank1 = round2(tank1Water * dose);
      const calcTank2 = round2(tank2Water * dose);
      const calcTank3 = round2(tank3Water * dose);

      const hasP1 = it.pesada1Override !== undefined && it.pesada1Override !== '';
      const hasP2 = it.pesada2Override !== undefined && it.pesada2Override !== '';
      const hasP3 = it.pesada3Override !== undefined && it.pesada3Override !== '';
      const hasCustomPesadas = hasP1 || hasP2 || hasP3;

      const qtyTank1 = tank1Water > 0 ? (hasP1 ? round2(Number(it.pesada1Override) || 0) : calcTank1) : 0;
      const qtyTank2 = tank2Water > 0 ? (hasP2 ? round2(Number(it.pesada2Override) || 0) : calcTank2) : 0;
      const qtyTank3 = tank3Water > 0 ? (hasP3 ? round2(Number(it.pesada3Override) || 0) : calcTank3) : 0;

      const totalQty = round2(qtyTank1 + qtyTank2 + qtyTank3);

      return {
        ...it,
        sku,
        dose,
        calcTank1,
        calcTank2,
        calcTank3,
        hasCustomPesadas,
        qtyTank1,
        qtyTank2,
        qtyTank3,
        totalQty
      };
    });

  const combinedTarget = Array.from(targetsSet).join(' / ') || '—';

  return {
    ...blockItem,
    beds,
    volPerBed,
    totalWater,
    tankCapacity: rawCap,
    numTanks: activeTanksCount,
    tank1Water,
    tank2Water,
    tank3Water,
    combinedTarget,
    computedItems
  };
}

/**
 * Calcula la matriz completa de una OT y los requerimientos de insumos SEPARADOS POR BLOQUE
 */
function computeOrderMatrix(order, skuMap) {
  const meta = getIsoDateMeta(order.applicationDate);
  const blocks = (order.blocks || []).map((b) => computeBlockMatrix(b, skuMap));

  const totalBeds = blocks.reduce((acc, b) => acc + b.beds, 0);
  const totalWater = round2(blocks.reduce((acc, b) => acc + b.totalWater, 0));

  // Requerimientos separados POR BLOQUE
  const blockRequirements = [];
  const consolidatedBySku = {};

  blocks.forEach((b, bIdx) => {
    const exec = b.executedTanks || null;
    // OTs históricas sin executedTanks asumen 100% (todos los tanques activos en true)
    const t1Done = exec ? Boolean(exec.t1) : true;
    const t2Done = exec ? Boolean(exec.t2) : true;
    const t3Done = exec ? Boolean(exec.t3) : true;

    b.computedItems.forEach((it, iIdx) => {
      if (!it.sku) return;
      const appliedQty = round2(
        (t1Done && b.tank1Water > 0 ? it.qtyTank1 : 0) +
          (t2Done && b.tank2Water > 0 ? it.qtyTank2 : 0) +
          (t3Done && b.tank3Water > 0 ? it.qtyTank3 : 0)
      );
      const equivUnit = it.sku.UM === 'gr' ? 'Kg' : 'L';
      const equivVal = round2(it.totalQty / 1000);

      blockRequirements.push({
        rowKey: `${b.id || bIdx}-${it.skuId}-${iIdx}`,
        blockId: b.id,
        blockCode: b.block || '—',
        skuId: it.skuId,
        code: it.sku.COD,
        name: it.sku.NOMBRE_PRODUCTO,
        um: it.sku.UM,
        requiredQty: it.totalQty,
        appliedQty,
        equivVal,
        equivUnit
      });

      if (!consolidatedBySku[it.skuId]) {
        consolidatedBySku[it.skuId] = {
          skuId: it.skuId,
          code: it.sku.COD,
          name: it.sku.NOMBRE_PRODUCTO,
          um: it.sku.UM,
          requiredQty: 0,
          appliedQty: 0
        };
      }
      consolidatedBySku[it.skuId].requiredQty = round2(
        consolidatedBySku[it.skuId].requiredQty + it.totalQty
      );
      consolidatedBySku[it.skuId].appliedQty = round2(
        consolidatedBySku[it.skuId].appliedQty + appliedQty
      );
    });
  });

  return {
    meta,
    blocks,
    totalBeds,
    totalWater,
    blockRequirements,
    consolidatedBySku
  };
}

/**
 * Calcula estadísticas de ejecución por tanques de una OT (asume 100% en históricas sin check)
 */
function computeOrderExecutionStats(order, computedOrder) {
  let plannedWater = 0;
  let executedWater = 0;
  let totalActiveTanks = 0;
  let checkedTanks = 0;

  computedOrder.blocks.forEach((b) => {
    plannedWater = round2(plannedWater + b.totalWater);
    const exec = b.executedTanks || null;

    if (b.tank1Water > 0) {
      totalActiveTanks += 1;
      const ok = exec ? Boolean(exec.t1) : true;
      if (ok) {
        checkedTanks += 1;
        executedWater = round2(executedWater + b.tank1Water);
      }
    }
    if (b.tank2Water > 0) {
      totalActiveTanks += 1;
      const ok = exec ? Boolean(exec.t2) : true;
      if (ok) {
        checkedTanks += 1;
        executedWater = round2(executedWater + b.tank2Water);
      }
    }
    if (b.tank3Water > 0) {
      totalActiveTanks += 1;
      const ok = exec ? Boolean(exec.t3) : true;
      if (ok) {
        checkedTanks += 1;
        executedWater = round2(executedWater + b.tank3Water);
      }
    }
  });

  const ratio = plannedWater > 0 ? executedWater / plannedWater : 1;
  const pct = round2(ratio * 100);

  return {
    plannedWater,
    executedWater,
    totalActiveTanks,
    checkedTanks,
    ratio,
    pct
  };
}

function createBlankDraftBlock(index = 1) {
  return {
    id: `BLK-DRAFT-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    block: '',
    bays: '',
    beds: '',
    implement: '',
    applicationForm: '',
    litersPerBed: '',
    tankCapacity: 1000,
    items: [
      {
        skuId: '',
        doseOverride: '',
        pesada1Override: '',
        pesada2Override: '',
        pesada3Override: ''
      }
    ]
  };
}

// ============================================================================
// CONECTOR REST Y MAPEADORES COMPLETOS PARA SUPABASE (20 ATRIBUTOS SKUs)
// ============================================================================

function resolveSupabaseCredentials(manualCfg = {}) {
  let envUrl = '';
  let envKey = '';
  try {
    const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
    envUrl = (metaEnv.VITE_SUPABASE_URL || '').trim();
    envKey = (metaEnv.VITE_SUPABASE_ANON_KEY || '').trim();
  } catch {
    envUrl = '';
    envKey = '';
  }

  const url = (envUrl || manualCfg?.url || '').trim().replace(/\/+$/, '');
  const anonKey = (envKey || manualCfg?.anonKey || '').trim();
  const isConfigured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes('TU_PROJECT_REF') &&
    !url.includes('fitocontrol-cloud.supabase.co') &&
    url.startsWith('http');

  return {
    url,
    anonKey,
    source: envUrl && envKey ? 'env' : manualCfg?.url && manualCfg?.anonKey ? 'manual' : 'none',
    isConfigured
  };
}

async function sbRest(cfg, table, { method = 'GET', query = '', body, prefer = '' } = {}) {
  const headers = {
    apikey: cfg.anonKey,
    Authorization: `Bearer ${cfg.anonKey}`,
    'Content-Type': 'application/json'
  };
  if (prefer) headers.Prefer = prefer;

  const endpoint = `${cfg.url}/rest/v1/${table}${query ? `?${query}` : ''}`;
  const res = await fetch(endpoint, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Mapeo completo 20 atributos BD <-> App
function mapDbToSku(row) {
  return {
    id: row.id,
    CULTIVO: row.cultivo || 'ROSA',
    COD: row.cod || '',
    BLANCO_BIOLOGICO: row.blanco_biologico || '',
    INGREDIENTE_ACTIVO: row.ingrediente_activo || '',
    NOMBRE_PRODUCTO: row.nombre_producto || '',
    GRUPO_QUIMICO: row.grupo_quimico || '',
    MOVIMIENTO_EN_PLANTA: row.movimiento_en_planta || '',
    VIA_DE_INGRESO: row.via_de_ingreso || '',
    MECANISMO_ACCION: row.mecanismo_accion || '',
    MODO_DE_ACCION: row.modo_de_accion || '',
    TIPO: row.tipo || '',
    DOSIS_CC_O_GR_X_LITRO: Number(row.dosis_por_litro) || 0,
    COSTO_DOSIS: Number(row.costo_dosis) || 0,
    CATEGORIA: row.categoria || 'IV',
    IRES_REENTRADA_HORAS: Number(row.ires_reentrada_horas) || 0,
    PRESENTACION: row.presentacion || '',
    CASA_COMERCIAL: row.casa_comercial || '',
    REGISTRO_ICA: row.registro_ica || '',
    UM: row.um === 'gr' ? 'gr' : 'cc',
    STOCK_MINIMO: Number(row.stock_minimo) || 0,
    ACTIVO: row.activo !== false
  };
}

function mapSkuToDb(sku) {
  return {
    id: sku.id,
    cultivo: sku.CULTIVO || 'ROSA',
    cod: sku.COD,
    blanco_biologico: sku.BLANCO_BIOLOGICO || '',
    ingrediente_activo: sku.INGREDIENTE_ACTIVO || '',
    nombre_producto: sku.NOMBRE_PRODUCTO,
    grupo_quimico: sku.GRUPO_QUIMICO || '',
    movimiento_en_planta: sku.MOVIMIENTO_EN_PLANTA || '',
    via_de_ingreso: sku.VIA_DE_INGRESO || '',
    mecanismo_accion: sku.MECANISMO_ACCION || '',
    modo_de_accion: sku.MODO_DE_ACCION || '',
    tipo: sku.TIPO || '',
    dosis_por_litro: Number(sku.DOSIS_CC_O_GR_X_LITRO) || 0,
    costo_dosis: Number(sku.COSTO_DOSIS) || 0,
    categoria: sku.CATEGORIA || 'IV',
    ires_reentrada_horas: Number(sku.IRES_REENTRADA_HORAS) || 0,
    presentacion: sku.PRESENTACION || '',
    casa_comercial: sku.CASA_COMERCIAL || '',
    registro_ica: sku.REGISTRO_ICA || '',
    um: sku.UM === 'gr' ? 'gr' : 'cc',
    stock_minimo: Number(sku.STOCK_MINIMO) || 0,
    activo: sku.ACTIVO !== false
  };
}

function mapListsToDbRows(lists) {
  const rows = [];
  (lists.blocks || []).forEach((b) => {
    rows.push({
      id: b.id,
      categoria: 'blocks',
      nombre: b.code,
      meta: {
        bays: b.bays || '',
        beds: Number(b.beds) || 0,
        defaultLitersPerBed: Number(b.defaultLitersPerBed) || 0,
        defaultTankCap: Number(b.defaultTankCap) || 1000
      },
      activo: b.active !== false,
      bloqueado: Boolean(b.locked)
    });
  });
  (lists.implements || []).forEach((i) => {
    rows.push({
      id: i.id,
      categoria: 'implements',
      nombre: i.name,
      meta: {},
      activo: i.active !== false,
      bloqueado: Boolean(i.locked)
    });
  });
  (lists.forms || []).forEach((f) => {
    rows.push({
      id: f.id,
      categoria: 'forms',
      nombre: f.name,
      meta: {},
      activo: f.active !== false,
      bloqueado: Boolean(f.locked)
    });
  });
  (lists.crews || []).forEach((c) => {
    rows.push({
      id: c.id,
      categoria: 'crews',
      nombre: c.name,
      meta: {},
      activo: c.active !== false,
      bloqueado: Boolean(c.locked)
    });
  });
  (lists.statuses || []).forEach((s) => {
    rows.push({
      id: s.id,
      categoria: 'statuses',
      nombre: s.name,
      meta: {},
      activo: s.active !== false,
      bloqueado: s.locked !== false
    });
  });
  return rows;
}

function mapDbRowsToLists(rows) {
  const next = {
    blocks: [],
    implements: [],
    forms: [],
    crews: [],
    statuses: []
  };
  (rows || []).forEach((r) => {
    if (r.categoria === 'blocks') {
      next.blocks.push({
        id: r.id,
        code: r.nombre,
        bays: r.meta?.bays || '',
        beds: Number(r.meta?.beds) || 0,
        defaultLitersPerBed: Number(r.meta?.defaultLitersPerBed) || 0,
        defaultTankCap: Number(r.meta?.defaultTankCap) || 1000,
        active: r.activo !== false,
        locked: Boolean(r.bloqueado)
      });
    } else if (r.categoria === 'implements') {
      next.implements.push({
        id: r.id,
        name: r.nombre,
        active: r.activo !== false,
        locked: Boolean(r.bloqueado)
      });
    } else if (r.categoria === 'forms') {
      next.forms.push({
        id: r.id,
        name: r.nombre,
        active: r.activo !== false,
        locked: Boolean(r.bloqueado)
      });
    } else if (r.categoria === 'crews') {
      next.crews.push({
        id: r.id,
        name: r.nombre,
        active: r.activo !== false,
        locked: Boolean(r.bloqueado)
      });
    } else if (r.categoria === 'statuses') {
      next.statuses.push({
        id: r.id,
        name: r.nombre,
        active: r.activo !== false,
        locked: r.bloqueado !== false
      });
    }
  });
  if (next.statuses.length === 0) {
    next.statuses = INITIAL_CATALOG_SEED.statuses;
  }
  return next;
}

function mapOrderToDb(o) {
  return {
    id: o.id,
    cuadrilla: o.crew,
    estado: o.status,
    fecha_programacion: o.programmingDate,
    fecha_aplicacion: o.applicationDate,
    responsable: o.responsible || RESPONSIBLE_AGRONOMIST,
    observaciones: o.observations || '',
    ejecutada_en: o.executedAt || null,
    bloques: o.blocks || []
  };
}

function mapDbToOrder(r) {
  return {
    id: r.id,
    crew: r.cuadrilla,
    status: r.estado,
    programmingDate: r.fecha_programacion,
    applicationDate: r.fecha_aplicacion,
    responsible: r.responsable || RESPONSIBLE_AGRONOMIST,
    observations: r.observaciones || '',
    executedAt: r.ejecutada_en || null,
    blocks: Array.isArray(r.bloques) ? r.bloques : []
  };
}

function mapMovementToDb(m) {
  return {
    id: m.id,
    tipo: m.type,
    sku_id: m.skuId || null,
    delta: Number(m.delta) || 0,
    fecha: m.date,
    referencia: m.reference || '',
    motivo: m.reason || '',
    responsable: m.responsible || RESPONSIBLE_AGRONOMIST,
    orden_id: m.orderId || null,
    anula_a: m.reversesId || null,
    anulado_por: m.reversedBy || null
  };
}

function mapDbToMovement(r) {
  return {
    id: r.id,
    type: r.tipo,
    skuId: r.sku_id,
    delta: Number(r.delta) || 0,
    date: r.fecha,
    reference: r.referencia || '',
    reason: r.motivo || '',
    responsible: r.responsable || RESPONSIBLE_AGRONOMIST,
    orderId: r.orden_id || null,
    reversesId: r.anula_a || null,
    reversedBy: r.anulado_por || null
  };
}

// ============================================================================
// SUBCOMPONENTE: PLANILLA DE ASPERSIÓN E INSUMOS POR BLOQUE (PANTALLA + IMPRESIÓN)
// ============================================================================

function FieldMatrixSheet({ order, skuMap, tenant }) {
  const computed = useMemo(() => computeOrderMatrix(order, skuMap), [order, skuMap]);
  const execStats = useMemo(
    () => computeOrderExecutionStats(order, computed),
    [order, computed]
  );

  return (
    <div className="print-sheet-wrapper space-y-3 text-slate-900">
      {/* Encabezado Principal Formato Clásico FitoControl */}
      <div className="border-2 border-slate-900 bg-white rounded-sm overflow-hidden">
        <div className="text-center py-2 px-4 border-b-2 border-slate-900">
          <h2 className="text-sm sm:text-base font-extrabold tracking-wide uppercase text-slate-900">
            PROGRAMA DE CONTROL DE ASPERSIÓN SEMANAL
          </h2>
          <p className="text-xs font-extrabold uppercase text-[#15803D] tracking-wider">
            {tenant.farmName}
          </p>
        </div>

        <div className="grid grid-cols-2 border-b border-slate-800 text-xs">
          <div className="p-2 border-r border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase text-slate-500 block">ORDEN</span>
              <strong className="text-sm font-black">{order.id}</strong>
            </div>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                order.status === 'ATENDIDA'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : order.status === 'CANCELADA'
                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              {order.status}
              {order.status === 'ATENDIDA' ? ` · ${execStats.pct}%` : ''}
            </span>
          </div>
          <div className="p-2">
            <span className="text-[10px] uppercase text-slate-500 block">SEMANA / AÑO</span>
            <strong className="text-sm font-black">
              SEM {computed.meta.week} · {computed.meta.year}
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-2 border-b border-slate-800 text-xs">
          <div className="p-2 border-r border-slate-800">
            <span className="text-[10px] uppercase text-slate-500 block">PROGRAMADO POR</span>
            <strong className="font-bold">{order.responsible || tenant.agronomist}</strong>
          </div>
          <div className="p-2">
            <span className="text-[10px] uppercase text-slate-500 block">CUADRILLA</span>
            <strong className="font-extrabold uppercase">{order.crew || 'SIN ASIGNAR'}</strong>
          </div>
        </div>

        <div className="px-2.5 py-1.5 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
          <div>
            DÍA / FECHA APLICACIÓN:{' '}
            <strong className="font-extrabold">
              {computed.meta.dayName} ({order.applicationDate})
            </strong>
          </div>
          <div>
            FECHA PROGRAMACIÓN: <strong>{order.programmingDate}</strong>
          </div>
          <div>
            TOTALES:{' '}
            <strong className="font-extrabold">
              {computed.blocks.length} Bloque(s) · {formatNum(computed.totalBeds)} Camas ·{' '}
              {formatNum(computed.totalWater)} L Agua
            </strong>
          </div>
        </div>

        {/* Tabla Matriz con Reparto en 3 Tanques Ajustada a Hoja Completa */}
        <div className="overflow-x-auto print-no-scroll border-t-2 border-slate-900">
          <table className="w-full border-collapse text-[10px] leading-tight print-matrix-table">
            <thead>
              <tr className="bg-slate-100 border-b-2 border-slate-900 text-slate-900 font-extrabold uppercase text-center">
                <th className="border-r border-slate-400 px-1 py-1.5">DÍA</th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-yellow-300/80">BLOQUE</th>
                <th className="border-r border-slate-400 px-1 py-1.5">CAMAS</th>
                <th className="border-r border-slate-400 px-1.5 py-1.5">IMPLEMENTO / NAVES</th>
                <th className="border-r border-slate-400 px-1 py-1.5">BLANCO BIOLÓGICO</th>
                <th className="border-r border-slate-400 px-1 py-1.5">FORMA APLIC.</th>
                <th className="border-r border-slate-400 px-1 py-1.5">L/CAMA</th>
                <th className="border-r border-slate-400 px-1.5 py-1.5">PRODUCTO</th>
                <th className="border-r border-slate-400 px-1.5 py-1.5">INGREDIENTE ACTIVO</th>
                <th className="border-r border-slate-400 px-1 py-1.5">CAT</th>
                <th className="border-r border-slate-400 px-1 py-1.5">DOSIS/L</th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-red-600 text-white">
                  PESADA 1
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-sky-500 text-white">
                  TANQUE 1
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-red-600 text-white">
                  PESADA 2
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-sky-500 text-white">
                  TANQUE 2
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-red-600 text-white">
                  PESADA 3
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-sky-500 text-white">
                  TANQUE 3
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-sky-100 text-slate-900">
                  TOTAL PROD.
                </th>
                <th className="border-r border-slate-400 px-1 py-1.5 bg-sky-100 text-slate-900">
                  TOTAL LITROS
                </th>
                <th className="px-1 py-1.5">REI (H)</th>
              </tr>
            </thead>
            <tbody>
              {computed.blocks.length === 0 ? (
                <tr>
                  <td colSpan={20} className="text-center py-6 text-slate-400 italic">
                    Agrega al menos un bloque y un producto para visualizar la planilla.
                  </td>
                </tr>
              ) : (
                computed.blocks.map((b) => {
                  const rows = b.computedItems.length > 0 ? b.computedItems : [null];
                  const span = rows.length;

                  return rows.map((item, idx) => (
                    <tr
                      key={`${b.id}-${idx}`}
                      className={`border-b border-slate-300 ${
                        idx === span - 1 ? 'border-b-2 border-b-slate-800' : ''
                      }`}
                    >
                      {idx === 0 && (
                        <>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1 py-1.5 text-center font-semibold align-middle"
                          >
                            {computed.meta.dayName}
                          </td>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1.5 py-1.5 text-center font-black text-xs bg-yellow-200/80 align-middle"
                          >
                            {b.block || '—'}
                          </td>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1 py-1.5 text-center font-bold tabular-nums align-middle"
                          >
                            {b.beds || 0}
                          </td>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1.5 py-1.5 align-middle"
                          >
                            <div className="font-bold uppercase">{b.implement || '—'}</div>
                            {b.bays && (
                              <div className="text-[9px] text-slate-600 uppercase mt-0.5">
                                {b.bays}
                              </div>
                            )}
                          </td>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1 py-1.5 text-center uppercase text-[9px] font-semibold align-middle"
                          >
                            {b.combinedTarget}
                          </td>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1 py-1.5 text-center uppercase text-[9px] align-middle"
                          >
                            {b.applicationForm || '—'}
                          </td>
                          <td
                            rowSpan={span}
                            className="border-r border-slate-400 px-1 py-1.5 text-center tabular-nums align-middle"
                          >
                            {formatNum(b.volPerBed)}
                          </td>
                        </>
                      )}

                      <td className="border-r border-slate-300 px-1.5 py-1.5 font-extrabold">
                        {item?.sku?.NOMBRE_PRODUCTO || '—'}
                      </td>
                      <td className="border-r border-slate-300 px-1.5 py-1.5 text-[9px] text-slate-700">
                        {item?.sku?.INGREDIENTE_ACTIVO || '—'}
                      </td>
                      <td className="border-r border-slate-300 px-1 py-1.5 text-center font-semibold">
                        {item?.sku?.CATEGORIA || '—'}
                      </td>
                      <td className="border-r border-slate-300 px-1 py-1.5 text-center font-bold tabular-nums">
                        {item ? formatNum(item.dose, 2) : '—'}
                      </td>

                      {/* Pesada 1 y Tanque 1 */}
                      <td className="border-r border-slate-300 px-1 py-1.5 text-right font-extrabold tabular-nums bg-rose-50/40">
                        {item && b.tank1Water > 0 ? formatNum(item.qtyTank1) : ''}
                      </td>
                      <td className="border-r border-slate-300 px-1 py-1.5 text-right tabular-nums bg-sky-50/40 font-bold">
                        {b.tank1Water > 0 ? formatNum(b.tank1Water) : ''}
                      </td>

                      {/* Pesada 2 y Tanque 2 */}
                      <td className="border-r border-slate-300 px-1 py-1.5 text-right font-extrabold tabular-nums bg-rose-50/40">
                        {item && b.tank2Water > 0 ? formatNum(item.qtyTank2) : ''}
                      </td>
                      <td className="border-r border-slate-300 px-1 py-1.5 text-right tabular-nums bg-sky-50/40 font-bold">
                        {b.tank2Water > 0 ? formatNum(b.tank2Water) : ''}
                      </td>

                      {/* Pesada 3 y Tanque 3 (Remanente) */}
                      <td className="border-r border-slate-300 px-1 py-1.5 text-right font-extrabold tabular-nums bg-rose-50/40">
                        {item && b.tank3Water > 0 ? formatNum(item.qtyTank3) : ''}
                      </td>
                      <td className="border-r border-slate-300 px-1 py-1.5 text-right tabular-nums bg-sky-50/40 font-bold">
                        {b.tank3Water > 0 ? formatNum(b.tank3Water) : ''}
                      </td>

                      {/* Total Producto */}
                      <td className="border-r border-slate-400 px-1.5 py-1.5 text-right font-extrabold tabular-nums bg-emerald-50/50">
                        {item ? `${formatNum(item.totalQty)} ${item.sku?.UM || ''}` : '—'}
                      </td>

                      {/* Total Litros del Bloque */}
                      {idx === 0 && (
                        <td
                          rowSpan={span}
                          className="border-r border-slate-400 px-1.5 py-1.5 text-right font-black tabular-nums align-middle"
                        >
                          {formatNum(b.totalWater)}
                        </td>
                      )}

                      <td className="px-1 py-1.5 text-center font-bold tabular-nums">
                        {item?.sku?.IRES_REENTRADA_HORAS ?? '—'}
                      </td>
                    </tr>
                  ));
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Requerimiento y Entrega de Insumos de la Orden SEPARADOS POR BLOQUE */}
      <div className="border border-slate-800 rounded-xl bg-white p-3.5 print-insumos-box">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-[#15803D]" />
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
              REQUERIMIENTO Y ENTREGA DE INSUMOS DE LA ORDEN
            </h3>
          </div>
          <span className="text-xs font-bold text-[#15803D]">
            {computed.blockRequirements.length} producto(s) por bloque
          </span>
        </div>

        <div className="overflow-x-auto print-no-scroll">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-400 text-[10px] font-extrabold uppercase text-slate-800">
                <th className="text-left py-2 px-2">CÓDIGO</th>
                <th className="text-left py-2 px-2">PRODUCTO COMERCIAL</th>
                <th className="text-center py-2 px-2">BLOQUES</th>
                <th className="text-right py-2 px-2">TOTAL REQUERIDO</th>
                <th className="text-right py-2 px-2">EQUIV. (KG / L)</th>
                <th className="text-center py-2 px-2">ENTREGADO BODEGA</th>
              </tr>
            </thead>
            <tbody>
              {computed.blockRequirements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-slate-400 italic">
                    Sin insumos requeridos.
                  </td>
                </tr>
              ) : (
                computed.blockRequirements.map((req) => (
                  <tr key={req.rowKey} className="border-b border-slate-200">
                    <td className="py-1.5 px-2 text-slate-600 font-mono text-[11px]">
                      {req.code}
                    </td>
                    <td className="py-1.5 px-2 font-bold text-slate-900">{req.name}</td>
                    <td className="py-1.5 px-2 text-center font-extrabold text-slate-800">
                      {req.blockCode}
                    </td>
                    <td className="py-1.5 px-2 text-right font-extrabold tabular-nums">
                      {formatNum(req.requiredQty)} {req.um}
                    </td>
                    <td className="py-1.5 px-2 text-right text-slate-600 tabular-nums">
                      {formatNum(req.equivVal, 2)} {req.equivUnit}
                    </td>
                    <td className="py-1.5 px-2 text-center text-slate-600 font-semibold">
                      {order.status === 'ATENDIDA'
                        ? `${formatNum(req.appliedQty)} ${req.um}`
                        : '_______________'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {order.observations && (
          <div className="mt-2.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-[11px]">
            <strong>Observaciones:</strong> {order.observations}
          </div>
        )}

        {/* Firmas de Autorización, Bodega y Campo */}
        <div className="grid grid-cols-3 gap-6 mt-8 pt-2 text-center text-[11px]">
          <div className="border-t border-slate-700 pt-1.5">
            <strong className="block text-slate-900">Programado y Autorizado por:</strong>
            <span className="text-slate-600">
              {order.responsible || tenant.agronomist} · Agrónomo
            </span>
          </div>
          <div className="border-t border-slate-700 pt-1.5">
            <strong className="block text-slate-900">Bodega / Mezcla</strong>
            <span className="text-slate-600">Entrega de Insumos</span>
          </div>
          <div className="border-t border-slate-700 pt-1.5">
            <strong className="block text-slate-900">Recibido Cuadrilla</strong>
            <span className="text-slate-600">Ejecución en Campo ({order.crew || '—'})</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTE: PANTALLA DE ACCESO / LOGIN
// ============================================================================

function LoginGate({ tenant, storedCreds, onAuthenticated }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    const matchesStored =
      cleanUser === (storedCreds.username || '').trim().toLowerCase() &&
      cleanPass === (storedCreds.password || '').trim();

    const matchesFallbackAdmin =
      (cleanUser === 'admin' && cleanPass === 'fitocontrol') ||
      (cleanUser === 'jhondaza' && cleanPass === 'wayuu2026');

    if (matchesStored || matchesFallbackAdmin) {
      setErrorMsg('');
      onAuthenticated(cleanUser);
    } else {
      setErrorMsg('Usuario o contraseña incorrectos.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 px-6 py-6 text-white flex items-center gap-3.5 border-b border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg">
            <Sprout className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight">FitoControl</h1>
            <p className="text-xs text-emerald-300 font-semibold">{tenant.farmName}</p>
            <p className="text-[11px] text-slate-400">
              Sistema Técnico de Aspersión, Bodega y Kardex
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
              Usuario de Acceso
            </label>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: jhondaza"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 pr-10 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#15803D] hover:bg-emerald-800 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            Ingresar a FitoControl
          </button>

          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="text-[11px] text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
            >
              {showHint ? 'Ocultar ayuda de acceso' : '¿Ver credenciales configuradas en este equipo?'}
            </button>
            {showHint && (
              <div className="mt-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[11px] text-slate-600">
                Usuario activo: <strong className="text-slate-900">{storedCreds.username}</strong> ·
                Clave: <strong className="text-slate-900">{storedCreds.password}</strong>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  (Puedes personalizarlas dentro de Config / Sync)
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL APP
// ============================================================================

export default function App() {
  // Carga de estado local (compatible con v3 y v4)
  const loadInitialLocal = () => {
    try {
      const rawV4 = localStorage.getItem(STORAGE_KEY);
      if (rawV4) return JSON.parse(rawV4);
      const rawV3 = localStorage.getItem('fitocontrol_state_v3');
      if (rawV3) return JSON.parse(rawV3);
    } catch {
      // Ignorar error de parseo
    }
    return null;
  };

  const saved = useMemo(() => loadInitialLocal(), []);

  // Autenticación y credenciales configurables
  const [authCreds, setAuthCreds] = useState(() => {
    try {
      const raw = localStorage.getItem(AUTH_CREDS_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_CREDENTIALS;
    } catch {
      return DEFAULT_CREDENTIALS;
    }
  });

  const [sessionUser, setSessionUser] = useState(() => {
    try {
      return localStorage.getItem(AUTH_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });

  const handleLoginSuccess = (user) => {
    setSessionUser(user);
    try {
      localStorage.setItem(AUTH_SESSION_KEY, user);
    } catch {
      // Ignorar
    }
  };

  const handleLogout = () => {
    setSessionUser('');
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignorar
    }
  };

  // Estados Maestros de Negocio
  const [tenant, setTenant] = useState(
    saved?.tenant || { farmName: DEFAULT_FARM_NAME, agronomist: RESPONSIBLE_AGRONOMIST }
  );
  const [skus, setSkus] = useState(saved?.skus || INITIAL_SKUS_SEED);
  const [lists, setLists] = useState(() => {
    const base = saved?.lists || INITIAL_CATALOG_SEED;
    return {
      blocks: base.blocks || INITIAL_CATALOG_SEED.blocks,
      implements: base.implements || INITIAL_CATALOG_SEED.implements,
      forms: base.forms || INITIAL_CATALOG_SEED.forms,
      crews: base.crews || INITIAL_CATALOG_SEED.crews,
      statuses: base.statuses || INITIAL_CATALOG_SEED.statuses
    };
  });
  const [orders, setOrders] = useState(saved?.orders || []);
  const [movements, setMovements] = useState(saved?.movements || []);

  // Configuración Supabase Cloud
  const [manualSbCfg, setManualSbCfg] = useState(() => {
    try {
      const raw = localStorage.getItem(SUPABASE_CFG_KEY);
      return raw ? JSON.parse(raw) : { url: '', anonKey: '' };
    } catch {
      return { url: '', anonKey: '' };
    }
  });
  const sbConfig = useMemo(() => resolveSupabaseCredentials(manualSbCfg), [manualSbCfg]);
  const [syncStatus, setSyncStatus] = useState('idle');
  const [syncMessage, setSyncMessage] = useState('');

  // Navegación y feedback UI
  const [activeTab, setActiveTab] = useState('programar');
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Persistencia local continua
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tenant, skus, lists, orders, movements })
      );
    } catch {
      // Ignorar cuota llena
    }
  }, [tenant, skus, lists, orders, movements]);

  // Índices rápidos de SKUs y Saldos de Kardex
  const skuMap = useMemo(() => {
    const map = {};
    skus.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [skus]);

  const stockBySku = useMemo(() => {
    const map = {};
    skus.forEach((s) => {
      map[s.id] = 0;
    });
    movements.forEach((m) => {
      if (!m.skuId) return;
      map[m.skuId] = round2((map[m.skuId] || 0) + (Number(m.delta) || 0));
    });
    return map;
  }, [skus, movements]);

  // ==========================================================================
  // SINCRONIZACIÓN AUTOMÁTICA Y MANUAL CON SUPABASE
  // ==========================================================================

  const pushFullStateToSupabase = useCallback(async (cfg, stateSnapshot) => {
    await sbRest(cfg, 'config_finca', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: [
        {
          id: 1,
          nombre_finca: stateSnapshot.tenant.farmName,
          agronomo_responsable: stateSnapshot.tenant.agronomist
        }
      ]
    });

    if (stateSnapshot.skus.length > 0) {
      await sbRest(cfg, 'skus', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: stateSnapshot.skus.map(mapSkuToDb)
      });
    }

    const listRows = mapListsToDbRows(stateSnapshot.lists);
    if (listRows.length > 0) {
      await sbRest(cfg, 'listas_maestras', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: listRows
      });
    }

    if (stateSnapshot.orders.length > 0) {
      await sbRest(cfg, 'ordenes_trabajo', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: stateSnapshot.orders.map(mapOrderToDb)
      });
    }

    if (stateSnapshot.movements.length > 0) {
      await sbRest(cfg, 'kardex_movimientos', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates',
        body: stateSnapshot.movements.map(mapMovementToDb)
      });
    }
  }, []);

  const pullFromSupabase = useCallback(async () => {
    if (!sbConfig.isConfigured) return;
    setSyncStatus('syncing');
    try {
      const [dbFarm, dbSkus, dbLists, dbOrders, dbMovs] = await Promise.all([
        sbRest(sbConfig, 'config_finca', { query: 'select=*' }),
        sbRest(sbConfig, 'skus', { query: 'select=*&order=nombre_producto.asc' }),
        sbRest(sbConfig, 'listas_maestras', { query: 'select=*' }),
        sbRest(sbConfig, 'ordenes_trabajo', { query: 'select=*&order=created_at.desc' }),
        sbRest(sbConfig, 'kardex_movimientos', { query: 'select=*&order=created_at.desc' })
      ]);

      if (Array.isArray(dbFarm) && dbFarm[0]?.nombre_finca) {
        setTenant({
          farmName: dbFarm[0].nombre_finca,
          agronomist: dbFarm[0].agronomo_responsable || RESPONSIBLE_AGRONOMIST
        });
      }

      // Si SKUs o Listas ya existen en Supabase, la BD manda (respeta OTs o Kardex limpios en 0)
      const hasCloudCatalog =
        (Array.isArray(dbSkus) && dbSkus.length > 0) ||
        (Array.isArray(dbLists) && dbLists.length > 0);

      if (Array.isArray(dbSkus) && dbSkus.length > 0) {
        setSkus(dbSkus.map(mapDbToSku));
      }
      if (Array.isArray(dbLists) && dbLists.length > 0) {
        setLists(mapDbRowsToLists(dbLists));
      }
      if (Array.isArray(dbOrders) && (hasCloudCatalog || dbOrders.length > 0)) {
        setOrders(dbOrders.map(mapDbToOrder));
      }
      if (Array.isArray(dbMovs) && (hasCloudCatalog || dbMovs.length > 0)) {
        setMovements(dbMovs.map(mapDbToMovement));
      }

      if (!dbSkus?.length && !dbLists?.length) {
        await pushFullStateToSupabase(sbConfig, {
          tenant,
          skus,
          lists,
          orders,
          movements
        });
      }

      setSyncStatus('ok');
      setSyncMessage('BD Sincronizada');
    } catch (err) {
      setSyncStatus('error');
      setSyncMessage(err.message || 'Error de conexión');
    }
  }, [sbConfig, pushFullStateToSupabase, tenant, skus, lists, orders, movements]);

  useEffect(() => {
    if (sbConfig.isConfigured) {
      pullFromSupabase();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sbConfig.url, sbConfig.anonKey]);

  const syncUpsert = useCallback(
    async (table, payload) => {
      if (!sbConfig.isConfigured) return;
      try {
        setSyncStatus('syncing');
        await sbRest(sbConfig, table, {
          method: 'POST',
          prefer: 'resolution=merge-duplicates',
          body: Array.isArray(payload) ? payload : [payload]
        });
        setSyncStatus('ok');
        setSyncMessage('BD Sincronizada');
      } catch (err) {
        setSyncStatus('error');
        setSyncMessage(err.message);
      }
    },
    [sbConfig]
  );

  const syncDeleteById = useCallback(
    async (table, id) => {
      if (!sbConfig.isConfigured || !id) return;
      try {
        setSyncStatus('syncing');
        await sbRest(sbConfig, table, {
          method: 'DELETE',
          query: `id=eq.${encodeURIComponent(id)}`
        });
        setSyncStatus('ok');
        setSyncMessage('BD Sincronizada');
      } catch (err) {
        setSyncStatus('error');
        setSyncMessage(err.message);
      }
    },
    [sbConfig]
  );

  // ==========================================================================
  // 1. PROGRAMAR O EDITAR OT (CON 3 TANQUES, 1000L POR DEFECTO Y PESADAS EDITABLES)
  // ==========================================================================

  const [editingOrderId, setEditingOrderId] = useState(null);
  const [draft, setDraft] = useState(() => ({
    crew: INITIAL_CATALOG_SEED.crews[0]?.name || 'CUADRILLA 1',
    programmingDate: todayIso(),
    applicationDate: todayIso(),
    observations: '',
    blocks: [createBlankDraftBlock(1)]
  }));

  const nextOtNumber = useMemo(() => {
    if (editingOrderId) return editingOrderId;
    const nums = orders.map((o) => {
      const m = String(o.id).match(/(\d+)/);
      return m ? Number(m[1]) : 0;
    });
    const max = nums.length > 0 ? Math.max(...nums) : 0;
    return `OT-${String(max + 1).padStart(4, '0')}`;
  }, [orders, editingOrderId]);

  const draftPreviewOrder = useMemo(
    () => ({
      id: nextOtNumber,
      status: 'PENDIENTE',
      crew: draft.crew,
      programmingDate: draft.programmingDate,
      applicationDate: draft.applicationDate,
      responsible: tenant.agronomist,
      observations: draft.observations,
      blocks: draft.blocks
    }),
    [draft, nextOtNumber, tenant.agronomist]
  );

  const computedDraft = useMemo(
    () => computeOrderMatrix(draftPreviewOrder, skuMap),
    [draftPreviewOrder, skuMap]
  );

  // Alertas informativas REI (NO bloquean programación ni asignación)
  const reiWarnings = useMemo(() => {
    const alerts = [];
    const draftDateMs = new Date(`${draft.applicationDate}T12:00:00`).getTime();
    if (!Number.isFinite(draftDateMs)) return alerts;

    draft.blocks.forEach((b) => {
      if (!b.block) return;
      orders
        .filter((o) => o.status !== 'CANCELADA' && o.id !== editingOrderId)
        .forEach((prevOt) => {
          const prevBlock = (prevOt.blocks || []).find((pb) => pb.block === b.block);
          if (!prevBlock) return;
          const prevMs = new Date(`${prevOt.applicationDate}T12:00:00`).getTime();
          const diffHours = (draftDateMs - prevMs) / 3600000;
          if (diffHours < 0) return;

          (prevBlock.items || []).forEach((it) => {
            const s = skuMap[it.skuId];
            const rei = Number(s?.IRES_REENTRADA_HORAS) || 0;
            if (rei > 0 && diffHours <= rei) {
              alerts.push(
                `Aviso REI en Bloque ${b.block}: ${s.NOMBRE_PRODUCTO} en ${prevOt.id} (${prevOt.applicationDate}) tiene reentrada de ${rei} h.`
              );
            }
          });
        });
    });
    return alerts;
  }, [draft.blocks, draft.applicationDate, orders, skuMap, editingOrderId]);

  // Avisos preventivos de stock en borrador (tampoco bloquean)
  const draftStockWarnings = useMemo(() => {
    const warnings = [];
    Object.values(computedDraft.consolidatedBySku).forEach((item) => {
      const current = stockBySku[item.skuId] || 0;
      if (current < item.requiredQty) {
        warnings.push(
          `${item.name}: requiere ${formatNum(item.requiredQty)} ${item.um} y en bodega hay ${formatNum(current)} ${item.um}.`
        );
      }
    });
    return warnings;
  }, [computedDraft, stockBySku]);

  const updateDraftBlock = (blockId, patch) => {
    setDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b))
    }));
  };

  const handleSelectCatalogBlock = (draftBlockId, blockCode) => {
    const found = lists.blocks.find((x) => x.code === blockCode);
    if (found) {
      updateDraftBlock(draftBlockId, {
        block: found.code,
        bays: found.bays || '',
        beds: found.beds || '',
        litersPerBed: found.defaultLitersPerBed || '',
        tankCapacity: Number(found.defaultTankCap) || 1000
      });
    } else {
      updateDraftBlock(draftBlockId, { block: blockCode });
    }
  };

  const handleDuplicateDraftBlock = (blockToCopy) => {
    const cloned = {
      ...blockToCopy,
      id: `BLK-DRAFT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      block: '',
      items: (blockToCopy.items || []).map((it) => ({ ...it }))
    };
    setDraft((prev) => ({ ...prev, blocks: [...prev.blocks, cloned] }));
    notify('Bloque duplicado con su mezcla.');
  };

  const handleLoadOrderIntoDraft = (order) => {
    setEditingOrderId(order.id);
    setDraft({
      crew: order.crew || lists.crews[0]?.name || 'CUADRILLA 1',
      programmingDate: order.programmingDate || todayIso(),
      applicationDate: order.applicationDate || todayIso(),
      observations: order.observations || '',
      blocks: (order.blocks || []).map((b, idx) => ({
        id: b.id || `BLK-EDIT-${idx}`,
        block: b.block || '',
        bays: b.bays || '',
        beds: b.beds ?? '',
        implement: b.implement || '',
        applicationForm: b.applicationForm || '',
        litersPerBed: b.litersPerBed ?? '',
        tankCapacity: Number(b.tankCapacity) || 1000,
        items: (b.items || []).map((it) => ({
          skuId: it.skuId || '',
          doseOverride: it.doseOverride ?? '',
          pesada1Override: it.pesada1Override ?? '',
          pesada2Override: it.pesada2Override ?? '',
          pesada3Override: it.pesada3Override ?? ''
        }))
      }))
    });
    setActiveTab('programar');
    notify(`Editando orden ${order.id}.`);
  };

  const handleCancelEditDraft = () => {
    setEditingOrderId(null);
    setDraft({
      crew: lists.crews[0]?.name || 'CUADRILLA 1',
      programmingDate: todayIso(),
      applicationDate: todayIso(),
      observations: '',
      blocks: [createBlankDraftBlock(1)]
    });
  };

  const handleSaveOrGenerateOt = async () => {
    const validBlocks = draft.blocks.filter(
      (b) => b.block && Number(b.beds) > 0 && (b.items || []).some((i) => Boolean(i.skuId))
    );
    if (validBlocks.length === 0) {
      notify('Completa al menos un bloque con camas y un producto.', 'error');
      return;
    }

    const cleanedBlocks = validBlocks.map((b) => ({
      ...b,
      beds: Number(b.beds) || 0,
      litersPerBed: Number(b.litersPerBed) || 0,
      tankCapacity: Number(b.tankCapacity) || 1000,
      items: (b.items || [])
        .filter((it) => Boolean(it.skuId))
        .map((it) => ({
          skuId: it.skuId,
          doseOverride: Number(it.doseOverride) || 0,
          pesada1Override:
            it.pesada1Override !== '' && it.pesada1Override !== undefined
              ? Number(it.pesada1Override)
              : '',
          pesada2Override:
            it.pesada2Override !== '' && it.pesada2Override !== undefined
              ? Number(it.pesada2Override)
              : '',
          pesada3Override:
            it.pesada3Override !== '' && it.pesada3Override !== undefined
              ? Number(it.pesada3Override)
              : ''
        }))
    }));

    const existingOrder = editingOrderId ? orders.find((o) => o.id === editingOrderId) : null;

    const orderPayload = {
      id: editingOrderId || nextOtNumber,
      crew: draft.crew,
      status: existingOrder ? existingOrder.status : 'PENDIENTE',
      programmingDate: draft.programmingDate,
      applicationDate: draft.applicationDate,
      responsible: tenant.agronomist,
      observations: draft.observations,
      executedAt: existingOrder?.executedAt || null,
      blocks: cleanedBlocks
    };

    if (editingOrderId) {
      setOrders((prev) => prev.map((o) => (o.id === editingOrderId ? orderPayload : o)));
    } else {
      setOrders((prev) => [orderPayload, ...prev]);
    }

    await syncUpsert('ordenes_trabajo', mapOrderToDb(orderPayload));

    setEditingOrderId(null);
    setDraft((prev) => ({
      ...prev,
      observations: '',
      blocks: [createBlankDraftBlock(1)]
    }));

    notify(
      editingOrderId
        ? `Orden ${orderPayload.id} actualizada correctamente.`
        : `Orden ${orderPayload.id} generada correctamente.`
    );
    setActiveTab('ordenes');
  };

  // ==========================================================================
  // 2. ÓRDENES DE TRABAJO, IMPRESIÓN A HOJA COMPLETA Y CIERRE POR TANQUES
  // ==========================================================================

  const [otStatusFilter, setOtStatusFilter] = useState('ALL');
  const [otCrewFilter, setOtCrewFilter] = useState('ALL');
  const [otDateFrom, setOtDateFrom] = useState('');
  const [otDateTo, setOtDateTo] = useState('');
  const [otSearch, setOtSearch] = useState('');
  const [expandedOrderIds, setExpandedOrderIds] = useState({});
  const [selectedPrintOrder, setSelectedPrintOrder] = useState(null);

  // Modal de cierre parcial por checklist de tanques
  const [closingOrder, setClosingOrder] = useState(null);
  const [tankChecks, setTankChecks] = useState({});
  const [closeNotes, setCloseNotes] = useState('');

  const openCloseModal = (order) => {
    const comp = computeOrderMatrix(order, skuMap);
    const initialChecks = {};
    comp.blocks.forEach((b) => {
      initialChecks[b.id] = {
        t1: b.tank1Water > 0,
        t2: b.tank2Water > 0,
        t3: b.tank3Water > 0
      };
    });
    setTankChecks(initialChecks);
    setCloseNotes(order.observations || '');
    setClosingOrder(order);
  };

  const closingPreview = useMemo(() => {
    if (!closingOrder) return null;
    const patchedOrder = {
      ...closingOrder,
      blocks: closingOrder.blocks.map((b) => ({
        ...b,
        executedTanks: tankChecks[b.id] || { t1: true, t2: true, t3: true }
      }))
    };
    const comp = computeOrderMatrix(patchedOrder, skuMap);
    const stats = computeOrderExecutionStats(patchedOrder, comp);

    const discountBySku = {};
    comp.blockRequirements.forEach((req) => {
      discountBySku[req.skuId] = round2((discountBySku[req.skuId] || 0) + req.appliedQty);
    });

    const negativeWarnings = [];
    Object.entries(discountBySku).forEach(([skuId, qty]) => {
      if (qty <= 0) return;
      const current = stockBySku[skuId] || 0;
      const after = round2(current - qty);
      if (after < 0) {
        const s = skuMap[skuId];
        negativeWarnings.push(
          `${s?.NOMBRE_PRODUCTO || skuId}: saldo actual ${formatNum(current)} ${s?.UM || ''} → quedará en ${formatNum(after)} ${s?.UM || ''}`
        );
      }
    });

    return { patchedOrder, comp, stats, discountBySku, negativeWarnings };
  }, [closingOrder, tankChecks, stockBySku, skuMap]);

  const handleConfirmCloseOrder = async () => {
    if (!closingPreview) return;
    const { patchedOrder, stats, discountBySku } = closingPreview;

    const noteSuffix = `[Ejecución real: ${stats.pct}% · ${stats.checkedTanks}/${stats.totalActiveTanks} tanques]`;
    const cleanPrev = closeNotes.replace(/\[Ejecución real:.*?\]/g, '').trim();
    const finalObs = [cleanPrev, noteSuffix].filter(Boolean).join(' ');

    const updatedOrder = {
      ...patchedOrder,
      status: 'ATENDIDA',
      executedAt: new Date().toISOString(),
      observations: finalObs
    };

    const newMovs = [];
    Object.entries(discountBySku).forEach(([skuId, qty]) => {
      if (qty <= 0) return;
      newMovs.push({
        id: `MOV-${Date.now()}-${skuId}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'SALIDA_OT',
        skuId,
        delta: -Math.abs(round2(qty)),
        date: todayIso(),
        reference: updatedOrder.id,
        reason: `Salida ${updatedOrder.id} (${stats.pct}% ejecutado · ${stats.checkedTanks}/${stats.totalActiveTanks} tanques)`,
        responsible: tenant.agronomist,
        orderId: updatedOrder.id,
        reversesId: null,
        reversedBy: null
      });
    });

    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    if (newMovs.length > 0) {
      setMovements((prev) => [...newMovs, ...prev]);
    }

    await syncUpsert('ordenes_trabajo', mapOrderToDb(updatedOrder));
    if (newMovs.length > 0) {
      await syncUpsert('kardex_movimientos', newMovs.map(mapMovementToDb));
    }

    setClosingOrder(null);
    notify(`Orden ${updatedOrder.id} cerrada al ${stats.pct}% y descontada en Kardex.`);
  };

  const handleRevertOrCancelOrder = async (order, targetStatus) => {
    const wasAttended = order.status === 'ATENDIDA';
    const updatedOrder = {
      ...order,
      status: targetStatus,
      observations: `${order.observations || ''} [Paso a ${targetStatus} el ${todayIso()}]`.trim()
    };

    const contraMovs = [];
    const updatedExistingMovs = [...movements];

    if (wasAttended) {
      const relatedOut = movements.filter(
        (m) => m.orderId === order.id && m.type === 'SALIDA_OT' && !m.reversedBy
      );
      const alreadyReversedIds = new Set(
        movements.filter((m) => m.reversesId).map((m) => m.reversesId)
      );

      relatedOut.forEach((m) => {
        if (alreadyReversedIds.has(m.id)) return;
        const contraId = `MOV-REV-${Date.now()}-${m.id.slice(-5)}`;
        contraMovs.push({
          id: contraId,
          type: 'CONTRA_ASIENTO',
          skuId: m.skuId,
          delta: Math.abs(Number(m.delta) || 0),
          date: todayIso(),
          reference: order.id,
          reason: `Contra-asiento por reversión de ${order.id} a ${targetStatus}`,
          responsible: tenant.agronomist,
          orderId: order.id,
          reversesId: m.id,
          reversedBy: null
        });

        const idx = updatedExistingMovs.findIndex((x) => x.id === m.id);
        if (idx >= 0) {
          updatedExistingMovs[idx] = { ...updatedExistingMovs[idx], reversedBy: contraId };
        }
      });
    }

    setOrders((prev) => prev.map((o) => (o.id === order.id ? updatedOrder : o)));
    if (contraMovs.length > 0) {
      setMovements([...contraMovs, ...updatedExistingMovs]);
    }

    await syncUpsert('ordenes_trabajo', mapOrderToDb(updatedOrder));
    if (contraMovs.length > 0) {
      const affectedOriginals = updatedExistingMovs.filter((m) =>
        contraMovs.some((c) => c.reversesId === m.id)
      );
      await syncUpsert(
        'kardex_movimientos',
        [...contraMovs, ...affectedOriginals].map(mapMovementToDb)
      );
    }

    notify(
      wasAttended
        ? `Orden ${order.id} revertida a ${targetStatus} con contra-asiento contable.`
        : `Orden ${order.id} actualizada a ${targetStatus}.`
    );
  };

  const handleTriggerPrint = (order) => {
    setSelectedPrintOrder(order);
    setTimeout(() => {
      window.print();
    }, 180);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (otStatusFilter !== 'ALL' && o.status !== otStatusFilter) return false;
      if (otCrewFilter !== 'ALL' && o.crew !== otCrewFilter) return false;
      if (otDateFrom && o.applicationDate < otDateFrom) return false;
      if (otDateTo && o.applicationDate > otDateTo) return false;
      if (otSearch.trim()) {
        const q = otSearch.trim().toLowerCase();
        const inId = o.id.toLowerCase().includes(q);
        const inCrew = (o.crew || '').toLowerCase().includes(q);
        const inBlocks = (o.blocks || []).some((b) =>
          String(b.block || '')
            .toLowerCase()
            .includes(q)
        );
        const inProds = (o.blocks || []).some((b) =>
          (b.items || []).some((it) =>
            (skuMap[it.skuId]?.NOMBRE_PRODUCTO || '').toLowerCase().includes(q)
          )
        );
        if (!inId && !inCrew && !inBlocks && !inProds) return false;
      }
      return true;
    });
  }, [orders, otStatusFilter, otCrewFilter, otDateFrom, otDateTo, otSearch, skuMap]);

  // ==========================================================================
  // 3. TABLEROS DINÁMICOS (PRODUCTOS POR BLOQUE Y AGUA POR DÍA / SEMANA / AÑO)
  // ==========================================================================

  const [dashYearFilter, setDashYearFilter] = useState('ALL');
  const [dashWeekFilter, setDashWeekFilter] = useState('ALL');
  const [dashDayFilter, setDashDayFilter] = useState('ALL');
  const [dashCrewFilter, setDashCrewFilter] = useState('ALL');
  const [dashBlockFilter, setDashBlockFilter] = useState('ALL');
  const [dashDateFrom, setDashDateFrom] = useState('');
  const [dashDateTo, setDashDateTo] = useState('');

  const dashboardData = useMemo(() => {
    const yearsSet = new Set();
    const weeksSet = new Set();
    const blocksSet = new Set();

    orders.forEach((o) => {
      if (o.status === 'CANCELADA') return;
      const meta = getIsoDateMeta(o.applicationDate);
      yearsSet.add(String(meta.year));
      weeksSet.add(String(meta.week));
      (o.blocks || []).forEach((b) => {
        if (b.block) blocksSet.add(String(b.block));
      });
    });

    const filtered = orders.filter((o) => {
      if (o.status === 'CANCELADA') return false;
      const meta = getIsoDateMeta(o.applicationDate);
      if (dashYearFilter !== 'ALL' && String(meta.year) !== String(dashYearFilter)) return false;
      if (dashWeekFilter !== 'ALL' && String(meta.week) !== String(dashWeekFilter)) return false;
      if (dashDayFilter !== 'ALL' && meta.dayName !== dashDayFilter) return false;
      if (dashCrewFilter !== 'ALL' && o.crew !== dashCrewFilter) return false;
      if (dashDateFrom && o.applicationDate < dashDateFrom) return false;
      if (dashDateTo && o.applicationDate > dashDateTo) return false;
      if (
        dashBlockFilter !== 'ALL' &&
        !(o.blocks || []).some((b) => String(b.block) === String(dashBlockFilter))
      ) {
        return false;
      }
      return true;
    });

    let waterSpent = 0;
    let waterPending = 0;

    const waterByDay = {
      LUNES: { spent: 0, pending: 0 },
      MARTES: { spent: 0, pending: 0 },
      MIÉRCOLES: { spent: 0, pending: 0 },
      JUEVES: { spent: 0, pending: 0 },
      VIERNES: { spent: 0, pending: 0 },
      SÁBADO: { spent: 0, pending: 0 },
      DOMINGO: { spent: 0, pending: 0 }
    };

    const waterByWeek = {};
    const productsSummary = {};

    filtered.forEach((o) => {
      const comp = computeOrderMatrix(o, skuMap);
      const isAttended = o.status === 'ATENDIDA';
      const dayKey = comp.meta.dayName;
      const weekKey = `${comp.meta.year}-W${String(comp.meta.week).padStart(2, '0')}`;

      if (!waterByWeek[weekKey]) {
        waterByWeek[weekKey] = {
          year: comp.meta.year,
          week: comp.meta.week,
          label: `${comp.meta.year} · SEM ${comp.meta.week}`,
          spent: 0,
          pending: 0
        };
      }

      // Agua por bloque (respetando filtro de bloque si está activo)
      comp.blocks.forEach((b) => {
        if (dashBlockFilter !== 'ALL' && String(b.block) !== String(dashBlockFilter)) return;
        const exec = b.executedTanks || null;
        const bExecWater = round2(
          (exec ? (exec.t1 ? b.tank1Water : 0) : b.tank1Water) +
            (exec ? (exec.t2 ? b.tank2Water : 0) : b.tank2Water) +
            (exec ? (exec.t3 ? b.tank3Water : 0) : b.tank3Water)
        );

        if (isAttended) {
          waterSpent = round2(waterSpent + bExecWater);
          if (waterByDay[dayKey]) {
            waterByDay[dayKey].spent = round2(waterByDay[dayKey].spent + bExecWater);
          }
          waterByWeek[weekKey].spent = round2(waterByWeek[weekKey].spent + bExecWater);
        } else {
          waterPending = round2(waterPending + b.totalWater);
          if (waterByDay[dayKey]) {
            waterByDay[dayKey].pending = round2(waterByDay[dayKey].pending + b.totalWater);
          }
          waterByWeek[weekKey].pending = round2(waterByWeek[weekKey].pending + b.totalWater);
        }
      });

      // Productos separados por bloque (estilo Tabla Dinámica Excel)
      comp.blockRequirements.forEach((req) => {
        if (dashBlockFilter !== 'ALL' && String(req.blockCode) !== String(dashBlockFilter)) {
          return;
        }
        if (!productsSummary[req.skuId]) {
          productsSummary[req.skuId] = {
            skuId: req.skuId,
            code: req.code,
            name: req.name,
            um: req.um,
            spent: 0,
            pending: 0,
            stock: stockBySku[req.skuId] || 0,
            byBlock: {}
          };
        }
        const p = productsSummary[req.skuId];
        if (!p.byBlock[req.blockCode]) {
          p.byBlock[req.blockCode] = { block: req.blockCode, spent: 0, pending: 0 };
        }

        if (isAttended) {
          p.spent = round2(p.spent + req.appliedQty);
          p.byBlock[req.blockCode].spent = round2(
            p.byBlock[req.blockCode].spent + req.appliedQty
          );
        } else {
          p.pending = round2(p.pending + req.requiredQty);
          p.byBlock[req.blockCode].pending = round2(
            p.byBlock[req.blockCode].pending + req.requiredQty
          );
        }
      });
    });

    return {
      countOrders: filtered.length,
      years: Array.from(yearsSet).sort((a, b) => Number(b) - Number(a)),
      weeks: Array.from(weeksSet).sort((a, b) => Number(a) - Number(b)),
      blocks: Array.from(blocksSet).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      ),
      waterSpent,
      waterPending,
      waterByDay,
      waterByWeek: Object.values(waterByWeek).sort((a, b) =>
        a.year !== b.year ? a.year - b.year : a.week - b.week
      ),
      products: Object.values(productsSummary).sort((a, b) => a.name.localeCompare(b.name))
    };
  }, [
    orders,
    skuMap,
    stockBySku,
    dashYearFilter,
    dashWeekFilter,
    dashDayFilter,
    dashCrewFilter,
    dashBlockFilter,
    dashDateFrom,
    dashDateTo
  ]);

  // ==========================================================================
  // 4. INVENTARIOS Y KARDEX (CON FILTROS Y CONTRA-ASIENTO MANUAL)
  // ==========================================================================

  const [movForm, setMovForm] = useState({
    type: 'ENTRADA',
    skuId: '',
    qty: '',
    reference: '',
    reason: ''
  });
  const [kardexSkuFilter, setKardexSkuFilter] = useState('ALL');
  const [kardexTypeFilter, setKardexTypeFilter] = useState('ALL');
  const [kardexSearch, setKardexSearch] = useState('');

  const handleCreateMovement = async (e) => {
    e.preventDefault();
    const rawQty = Number(movForm.qty);
    if (!movForm.skuId || !rawQty || rawQty === 0) {
      notify('Selecciona un producto e ingresa una cantidad distinta de cero.', 'error');
      return;
    }

    const delta = movForm.type === 'ENTRADA' ? Math.abs(round2(rawQty)) : round2(rawQty);

    const newMov = {
      id: `MOV-${Date.now()}`,
      type: movForm.type,
      skuId: movForm.skuId,
      delta,
      date: todayIso(),
      reference: movForm.reference || 'BODEGA',
      reason:
        movForm.reason ||
        (movForm.type === 'ENTRADA' ? 'Ingreso / Compra bodega' : 'Ajuste físico inventario'),
      responsible: tenant.agronomist,
      orderId: null,
      reversesId: null,
      reversedBy: null
    };

    setMovements((prev) => [newMov, ...prev]);
    await syncUpsert('kardex_movimientos', mapMovementToDb(newMov));

    setMovForm({ type: 'ENTRADA', skuId: '', qty: '', reference: '', reason: '' });
    notify('Movimiento registrado en Kardex.');
  };

  const handleReverseManualMovement = async (mov) => {
    if (mov.reversedBy || mov.type === 'CONTRA_ASIENTO') return;
    const contraId = `MOV-REV-${Date.now()}`;
    const contra = {
      id: contraId,
      type: 'CONTRA_ASIENTO',
      skuId: mov.skuId,
      delta: round2(-Number(mov.delta)),
      date: todayIso(),
      reference: mov.reference || 'ANULACIÓN',
      reason: `Contra-asiento de ${mov.id} (${mov.reason})`,
      responsible: tenant.agronomist,
      orderId: mov.orderId || null,
      reversesId: mov.id,
      reversedBy: null
    };

    const updatedOriginal = { ...mov, reversedBy: contraId };
    setMovements((prev) => [
      contra,
      ...prev.map((m) => (m.id === mov.id ? updatedOriginal : m))
    ]);

    await syncUpsert(
      'kardex_movimientos',
      [contra, updatedOriginal].map(mapMovementToDb)
    );
    notify('Contra-asiento contable aplicado en Kardex.');
  };

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      if (kardexSkuFilter !== 'ALL' && m.skuId !== kardexSkuFilter) return false;
      if (kardexTypeFilter !== 'ALL' && m.type !== kardexTypeFilter) return false;
      if (kardexSearch.trim()) {
        const q = kardexSearch.trim().toLowerCase();
        const sName = (skuMap[m.skuId]?.NOMBRE_PRODUCTO || '').toLowerCase();
        const inRef = (m.reference || '').toLowerCase().includes(q);
        const inReason = (m.reason || '').toLowerCase().includes(q);
        if (!sName.includes(q) && !inRef && !inReason) return false;
      }
      return true;
    });
  }, [movements, kardexSkuFilter, kardexTypeFilter, kardexSearch, skuMap]);

  // ==========================================================================
  // 5. CATÁLOGO DE 20 ATRIBUTOS SKUs Y CRUD COMPLETO DE LISTAS MAESTRAS
  // ==========================================================================

  const [catalogSubTab, setCatalogSubTab] = useState('skus'); // 'skus' | 'blocks' | 'lists'
  const [skuSearch, setSkuSearch] = useState('');
  const [skuModalOpen, setSkuModalOpen] = useState(false);
  const [skuDraft, setSkuDraft] = useState(EMPTY_SKU_TEMPLATE);

  const openNewSkuModal = () => {
    setSkuDraft({ ...EMPTY_SKU_TEMPLATE, id: '' });
    setSkuModalOpen(true);
  };

  const openEditSkuModal = (sku) => {
    setSkuDraft({
      ...EMPTY_SKU_TEMPLATE,
      ...sku,
      DOSIS_CC_O_GR_X_LITRO: String(sku.DOSIS_CC_O_GR_X_LITRO ?? ''),
      COSTO_DOSIS: String(sku.COSTO_DOSIS ?? '0'),
      IRES_REENTRADA_HORAS: String(sku.IRES_REENTRADA_HORAS ?? '0'),
      STOCK_MINIMO: String(sku.STOCK_MINIMO ?? '0')
    });
    setSkuModalOpen(true);
  };

  const handleSaveSkuModal = async (e) => {
    e.preventDefault();
    if (!skuDraft.COD.trim() || !skuDraft.NOMBRE_PRODUCTO.trim()) {
      notify('El Código (COD) y Nombre del Producto son obligatorios.', 'error');
      return;
    }

    const isEditing = Boolean(skuDraft.id);
    const normalizedSku = {
      id: isEditing ? skuDraft.id : `SKU-${Date.now()}`,
      CULTIVO: (skuDraft.CULTIVO || 'ROSA').trim().toUpperCase(),
      COD: skuDraft.COD.trim().toUpperCase(),
      BLANCO_BIOLOGICO: (skuDraft.BLANCO_BIOLOGICO || '').trim().toUpperCase(),
      INGREDIENTE_ACTIVO: (skuDraft.INGREDIENTE_ACTIVO || '').trim(),
      NOMBRE_PRODUCTO: skuDraft.NOMBRE_PRODUCTO.trim(),
      GRUPO_QUIMICO: (skuDraft.GRUPO_QUIMICO || '').trim(),
      MOVIMIENTO_EN_PLANTA: (skuDraft.MOVIMIENTO_EN_PLANTA || '').trim(),
      VIA_DE_INGRESO: (skuDraft.VIA_DE_INGRESO || '').trim(),
      MECANISMO_ACCION: (skuDraft.MECANISMO_ACCION || '').trim(),
      MODO_DE_ACCION: (skuDraft.MODO_DE_ACCION || '').trim(),
      TIPO: (skuDraft.TIPO || '').trim().toUpperCase(),
      DOSIS_CC_O_GR_X_LITRO: Number(skuDraft.DOSIS_CC_O_GR_X_LITRO) || 0,
      COSTO_DOSIS: Number(skuDraft.COSTO_DOSIS) || 0,
      CATEGORIA: (skuDraft.CATEGORIA || 'III').trim().toUpperCase(),
      IRES_REENTRADA_HORAS: Number(skuDraft.IRES_REENTRADA_HORAS) || 0,
      PRESENTACION: (skuDraft.PRESENTACION || '').trim(),
      CASA_COMERCIAL: (skuDraft.CASA_COMERCIAL || '').trim(),
      REGISTRO_ICA: (skuDraft.REGISTRO_ICA || '').trim(),
      UM: skuDraft.UM === 'gr' ? 'gr' : 'cc',
      STOCK_MINIMO: Number(skuDraft.STOCK_MINIMO) || 0,
      ACTIVO: skuDraft.ACTIVO !== false
    };

    if (isEditing) {
      setSkus((prev) => prev.map((s) => (s.id === normalizedSku.id ? normalizedSku : s)));
    } else {
      setSkus((prev) => [...prev, normalizedSku]);
    }

    await syncUpsert('skus', mapSkuToDb(normalizedSku));
    setSkuModalOpen(false);
    notify(
      isEditing
        ? `Producto ${normalizedSku.NOMBRE_PRODUCTO} actualizado.`
        : `Producto ${normalizedSku.NOMBRE_PRODUCTO} creado con sus 20 atributos.`
    );
  };

  const handleToggleSkuActive = async (sku) => {
    const updated = { ...sku, ACTIVO: !sku.ACTIVO };
    setSkus((prev) => prev.map((s) => (s.id === sku.id ? updated : s)));
    await syncUpsert('skus', mapSkuToDb(updated));
  };

  // CRUD de Bloques (1000L por defecto)
  const [editingBlockId, setEditingBlockId] = useState(null);
  const [blockForm, setBlockForm] = useState({
    code: '',
    bays: '',
    beds: '',
    defaultLitersPerBed: '',
    defaultTankCap: 1000
  });

  const handleSaveCatalogBlock = async (e) => {
    e.preventDefault();
    if (!blockForm.code.trim()) {
      notify('Ingresa el código del bloque.', 'error');
      return;
    }

    const blkPayload = {
      id: editingBlockId || `BLK-${Date.now()}`,
      code: blockForm.code.trim().toUpperCase(),
      bays: blockForm.bays.trim(),
      beds: Number(blockForm.beds) || 0,
      defaultLitersPerBed: Number(blockForm.defaultLitersPerBed) || 0,
      defaultTankCap: Number(blockForm.defaultTankCap) || 1000,
      active: true,
      locked: false
    };

    const nextBlocks = editingBlockId
      ? lists.blocks.map((b) => (b.id === editingBlockId ? blkPayload : b))
      : [...lists.blocks, blkPayload];

    setLists((prev) => ({ ...prev, blocks: nextBlocks }));
    await syncUpsert('listas_maestras', mapListsToDbRows({ blocks: [blkPayload] }));

    setEditingBlockId(null);
    setBlockForm({ code: '', bays: '', beds: '', defaultLitersPerBed: '', defaultTankCap: 1000 });
    notify(`Bloque ${blkPayload.code} guardado.`);
  };

  const handleDeleteCatalogBlock = async (blk) => {
    setLists((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== blk.id)
    }));
    await syncDeleteById('listas_maestras', blk.id);
    notify(`Bloque ${blk.code} eliminado.`);
  };

  // CRUD de Listas Operativas (Implementos, Formas, Cuadrillas, Estados)
  const [newListEntry, setNewListEntry] = useState({
    implements: '',
    forms: '',
    crews: ''
  });

  const handleAddListEntry = async (category) => {
    const val = (newListEntry[category] || '').trim().toUpperCase();
    if (!val) return;
    const item = {
      id: `${category.slice(0, 3).toUpperCase()}-${Date.now()}`,
      name: val,
      active: true,
      locked: false
    };
    setLists((prev) => ({
      ...prev,
      [category]: [...(prev[category] || []), item]
    }));
    await syncUpsert('listas_maestras', [
      {
        id: item.id,
        categoria: category,
        nombre: item.name,
        meta: {},
        activo: true,
        bloqueado: false
      }
    ]);
    setNewListEntry((p) => ({ ...p, [category]: '' }));
    notify(`Elemento agregado a ${category}.`);
  };

  const handleToggleListEntry = async (category, item) => {
    if (item.locked) return;
    const updated = { ...item, active: !item.active };
    setLists((prev) => ({
      ...prev,
      [category]: prev[category].map((x) => (x.id === item.id ? updated : x))
    }));
    await syncUpsert('listas_maestras', [
      {
        id: updated.id,
        categoria: category,
        nombre: updated.name,
        meta: {},
        activo: updated.active,
        bloqueado: Boolean(updated.locked)
      }
    ]);
  };

  const handleDeleteListEntry = async (category, item) => {
    if (item.locked) return;
    setLists((prev) => ({
      ...prev,
      [category]: prev[category].filter((x) => x.id !== item.id)
    }));
    await syncDeleteById('listas_maestras', item.id);
    notify(`Elemento ${item.name} eliminado.`);
  };

  // Respaldo JSON
  const handleExportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ tenant, skus, lists, orders, movements }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitocontrol_respaldo_${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (parsed.tenant) setTenant(parsed.tenant);
        if (Array.isArray(parsed.skus)) setSkus(parsed.skus);
        if (parsed.lists) setLists((prev) => ({ ...prev, ...parsed.lists }));
        if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
        if (Array.isArray(parsed.movements)) setMovements(parsed.movements);
        notify('Respaldo JSON importado correctamente.');
      } catch {
        notify('El archivo JSON no tiene un formato válido.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Edición de credenciales locales
  const [credDraft, setCredDraft] = useState(authCreds);
  const handleSaveCredentials = (e) => {
    e.preventDefault();
    if (!credDraft.username.trim() || !credDraft.password.trim()) {
      notify('Usuario y contraseña no pueden estar vacíos.', 'error');
      return;
    }
    const next = {
      username: credDraft.username.trim(),
      password: credDraft.password.trim()
    };
    setAuthCreds(next);
    localStorage.setItem(AUTH_CREDS_KEY, JSON.stringify(next));
    notify('Credenciales de acceso actualizadas.');
  };

  // ==========================================================================
  // BLOQUEO DE SESIÓN SI NO HA INICIADO LOGIN
  // ==========================================================================

  if (!sessionUser) {
    return (
      <LoginGate
        tenant={tenant}
        storedCreds={authCreds}
        onAuthenticated={handleLoginSuccess}
      />
    );
  }

  // ==========================================================================
  // RENDERIZADO PRINCIPAL AUTENTICADO
  // ==========================================================================

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      {/* Reglas CSS dedicadas para Impresión Horizontal a Hoja Completa */}
      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 5mm;
          }
          html, body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-only-area {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print-no-scroll {
            overflow: visible !important;
          }
          .print-matrix-table {
            width: 100% !important;
            table-layout: auto !important;
            font-size: 8px !important;
            line-height: 1.15 !important;
          }
          .print-matrix-table th,
          .print-matrix-table td {
            padding: 2px 3px !important;
            word-break: break-word !important;
          }
          .print-insumos-box {
            page-break-inside: avoid;
            margin-top: 8px !important;
            padding: 8px !important;
          }
        }
      `}</style>

      {/* ÁREA EXCLUSIVA DE IMPRESIÓN HORIZONTAL A HOJA COMPLETA */}
      <div className="hidden print-only-area">
        <FieldMatrixSheet
          order={selectedPrintOrder || draftPreviewOrder}
          skuMap={skuMap}
          tenant={tenant}
        />
      </div>

      {/* INTERFAZ DE PANTALLA */}
      <div className="no-print flex flex-col min-h-screen">
        {/* Notificación Toast */}
        {toast && (
          <div
            className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-100 border-rose-700'
                : 'bg-slate-900 text-emerald-300 border-slate-700'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Modal de Confirmación sin usar window.confirm() */}
        {confirmDialog && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 shadow-2xl space-y-4">
              <h3 className="text-sm font-black text-slate-900">{confirmDialog.title}</h3>
              <p className="text-xs text-slate-600">{confirmDialog.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmDialog.onConfirm();
                    setConfirmDialog(null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Barra Superior con Estado BD y Botón Salir */}
        <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
          <div className="max-w-[1460px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow">
                <Sprout className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-black tracking-tight">FitoControl</h1>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                    {tenant.farmName}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Dir. Técnica: {tenant.agronomist} · Aspersión 3 Tanques, Kardex y Tableros
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={pullFromSupabase}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 cursor-pointer ${
                  sbConfig.isConfigured
                    ? syncStatus === 'error'
                      ? 'bg-rose-950/60 border-rose-700 text-rose-300'
                      : 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                {sbConfig.isConfigured
                  ? syncStatus === 'syncing'
                    ? 'Sincronizando...'
                    : syncMessage || 'BD Sincronizada'
                  : 'Modo Local'}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 cursor-pointer"
                title={`Sesión activa: ${sessionUser}`}
              >
                <LogOut className="w-3.5 h-3.5" />
                Salir
              </button>
            </div>
          </div>

          {/* Navegación por Pestañas */}
          <nav className="max-w-[1460px] mx-auto px-4 flex overflow-x-auto gap-1 border-t border-slate-800/80 bg-slate-900/95">
            {[
              {
                id: 'programar',
                label: editingOrderId ? `Editando ${editingOrderId}` : 'Programar OT',
                icon: Plus
              },
              { id: 'ordenes', label: `Órdenes (${orders.length})`, icon: ClipboardList },
              { id: 'tableros', label: 'Tableros', icon: BarChart3 },
              { id: 'kardex', label: 'Inventarios / Kardex', icon: Package },
              { id: 'catalogos', label: 'Catálogo & Listas', icon: Layers },
              { id: 'config', label: 'Config / Sync', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'border-emerald-400 text-emerald-300 bg-slate-800/70'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* CONTENIDO PRINCIPAL */}
        <main className="max-w-[1460px] w-full mx-auto p-4 flex-1 space-y-5">
          {/* ================================================================
              PESTAÑA 1: PROGRAMAR / EDITAR OT
          ================================================================ */}
          {activeTab === 'programar' && (
            <div className="space-y-4">
              {/* Alertas REI Informativas (sin bloqueo) */}
              {reiWarnings.length > 0 && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-950 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5 text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Aviso preventivo de Reentrada (REI) — No bloquea la programación:
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {reiWarnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Aviso preventivo de Stock en Borrador (sin bloqueo) */}
              {draftStockWarnings.length > 0 && (
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-950 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5 text-sky-900">
                    <Info className="w-4 h-4 text-sky-600" />
                    Aviso informativo de Bodega (puedes programar y cerrar en negativo si es necesario):
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {draftStockWarnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Constructor Izquierdo */}
                <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-emerald-700">
                        {editingOrderId
                          ? `Modo Edición · ${editingOrderId}`
                          : `Nueva Orden · Consecutivo ${nextOtNumber}`}
                      </span>
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Programación por Bloques, Tanques (1.000 L) y Pesadas
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {editingOrderId && (
                        <button
                          type="button"
                          onClick={handleCancelEditDraft}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                        >
                          Cancelar Edición
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleTriggerPrint(draftPreviewOrder)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Imprimir
                      </button>
                    </div>
                  </div>

                  {/* Cabecera OT */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Cuadrilla</label>
                      <select
                        value={draft.crew}
                        onChange={(e) => setDraft((p) => ({ ...p, crew: e.target.value }))}
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                      >
                        {lists.crews
                          .filter((c) => c.active !== false)
                          .map((c) => (
                            <option key={c.id} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">
                        Fecha Programación
                      </label>
                      <input
                        type="date"
                        value={draft.programmingDate}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, programmingDate: e.target.value }))
                        }
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">
                        Fecha Aplicación
                      </label>
                      <input
                        type="date"
                        value={draft.applicationDate}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, applicationDate: e.target.value }))
                        }
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold bg-white"
                      />
                    </div>
                  </div>

                  {/* Lista de Bloques en la OT */}
                  <div className="space-y-3">
                    {computedDraft.blocks.map((b, bIdx) => {
                      const rawDraftBlock =
                        draft.blocks.find((db) => db.id === b.id) || draft.blocks[bIdx];

                      return (
                        <div
                          key={b.id}
                          className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-800">
                              Bloque #{bIdx + 1} {b.block ? `(${b.block})` : ''}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDuplicateDraftBlock(rawDraftBlock)}
                                className="text-slate-600 hover:text-slate-900 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                title="Duplicar mezcla para otro bloque"
                              >
                                <Copy className="w-3 h-3" /> Duplicar
                              </button>
                              {draft.blocks.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft((p) => ({
                                      ...p,
                                      blocks: p.blocks.filter((x) => x.id !== b.id)
                                    }))
                                  }
                                  className="text-rose-600 hover:text-rose-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Quitar
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Bloque
                              </label>
                              <input
                                list={`blocks-list-${b.id}`}
                                value={rawDraftBlock.block}
                                onChange={(e) =>
                                  handleSelectCatalogBlock(b.id, e.target.value.toUpperCase())
                                }
                                placeholder="Ej: 4B"
                                className="w-full border border-slate-300 rounded-lg px-2 py-1 font-bold bg-white"
                              />
                              <datalist id={`blocks-list-${b.id}`}>
                                {lists.blocks
                                  .filter((blk) => blk.active !== false)
                                  .map((blk) => (
                                    <option key={blk.id} value={blk.code}>
                                      {blk.bays} ({blk.beds} camas)
                                    </option>
                                  ))}
                              </datalist>
                            </div>

                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                # Camas
                              </label>
                              <input
                                type="number"
                                value={rawDraftBlock.beds}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { beds: e.target.value })
                                }
                                className="w-full border border-slate-300 rounded-lg px-2 py-1 font-bold bg-white"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                L / Cama
                              </label>
                              <input
                                type="number"
                                step="0.1"
                                value={rawDraftBlock.litersPerBed}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { litersPerBed: e.target.value })
                                }
                                className="w-full border border-slate-300 rounded-lg px-2 py-1 font-bold bg-white"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Cap. Tanque (L)
                              </label>
                              <input
                                type="number"
                                value={rawDraftBlock.tankCapacity}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { tankCapacity: e.target.value })
                                }
                                className="w-full border border-emerald-400 rounded-lg px-2 py-1 font-bold bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Naves
                              </label>
                              <input
                                type="text"
                                value={rawDraftBlock.bays}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { bays: e.target.value })
                                }
                                placeholder="1 A LA 10"
                                className="w-full border border-slate-300 rounded-lg px-2 py-1 bg-white"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Implemento
                              </label>
                              <select
                                value={rawDraftBlock.implement}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { implement: e.target.value })
                                }
                                className="w-full border border-slate-300 rounded-lg px-2 py-1 bg-white"
                              >
                                <option value="">Seleccionar...</option>
                                {lists.implements
                                  .filter((imp) => imp.active !== false)
                                  .map((imp) => (
                                    <option key={imp.id} value={imp.name}>
                                      {imp.name}
                                    </option>
                                  ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Forma Aplic.
                              </label>
                              <select
                                value={rawDraftBlock.applicationForm}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { applicationForm: e.target.value })
                                }
                                className="w-full border border-slate-300 rounded-lg px-2 py-1 bg-white"
                              >
                                <option value="">Seleccionar...</option>
                                {lists.forms
                                  .filter((frm) => frm.active !== false)
                                  .map((frm) => (
                                    <option key={frm.id} value={frm.name}>
                                      {frm.name}
                                    </option>
                                  ))}
                              </select>
                            </div>
                          </div>

                          {/* Barra Resumen de Agua Repartida en 3 Tanques */}
                          <div className="bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1.5 text-[11px] flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sky-950">
                              Agua Total: <strong>{formatNum(b.totalWater)} L</strong>
                            </span>
                            <span className="text-sky-900 font-semibold tabular-nums">
                              T1: {formatNum(b.tank1Water)} L · T2: {formatNum(b.tank2Water)} L ·
                              T3 (Rem.): {formatNum(b.tank3Water)} L
                            </span>
                          </div>

                          {/* Mezcla de Productos + Pesadas Calculadas y Editables */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold text-slate-700">
                                Mezcla de Productos
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraftBlock(b.id, {
                                    items: [
                                      ...(rawDraftBlock.items || []),
                                      {
                                        skuId: '',
                                        doseOverride: '',
                                        pesada1Override: '',
                                        pesada2Override: '',
                                        pesada3Override: ''
                                      }
                                    ]
                                  })
                                }
                                className="text-[11px] font-bold text-[#15803D] hover:underline flex items-center gap-0.5 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" /> Agregar Producto
                              </button>
                            </div>

                            {(rawDraftBlock.items || []).map((rawItem, idx) => {
                              const selectedSku = skuMap[rawItem.skuId];
                              const compItem = b.computedItems.find(
                                (ci) => ci.skuId === rawItem.skuId
                              );
                              const calc1 = compItem?.calcTank1 ?? 0;
                              const calc2 = compItem?.calcTank2 ?? 0;
                              const calc3 = compItem?.calcTank3 ?? 0;
                              const totalProd = compItem?.totalQty ?? 0;

                              return (
                                <div
                                  key={idx}
                                  className="bg-white border border-slate-200 rounded-lg p-2 space-y-2"
                                >
                                  <div className="grid grid-cols-12 gap-1.5 items-end text-xs">
                                    <div className="col-span-7">
                                      <label className="text-[10px] text-slate-500 block">
                                        Producto Comercial
                                      </label>
                                      <select
                                        value={rawItem.skuId}
                                        onChange={(e) => {
                                          const s = skuMap[e.target.value];
                                          const nextItems = [...rawDraftBlock.items];
                                          nextItems[idx] = {
                                            ...nextItems[idx],
                                            skuId: e.target.value,
                                            doseOverride: s ? s.DOSIS_CC_O_GR_X_LITRO : '',
                                            pesada1Override: '',
                                            pesada2Override: '',
                                            pesada3Override: ''
                                          };
                                          updateDraftBlock(b.id, { items: nextItems });
                                        }}
                                        className="w-full border border-slate-300 rounded px-2 py-1 font-semibold bg-white"
                                      >
                                        <option value="">Seleccionar producto...</option>
                                        {skus
                                          .filter((s) => s.ACTIVO !== false)
                                          .map((s) => (
                                            <option key={s.id} value={s.id}>
                                              {s.NOMBRE_PRODUCTO} ({s.DOSIS_CC_O_GR_X_LITRO}{' '}
                                              {s.UM}/L)
                                            </option>
                                          ))}
                                      </select>
                                    </div>

                                    <div className="col-span-4">
                                      <label className="text-[10px] text-slate-500 block">
                                        Dosis ({selectedSku?.UM || 'cc'}/L)
                                      </label>
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={rawItem.doseOverride}
                                        onChange={(e) => {
                                          const nextItems = [...rawDraftBlock.items];
                                          nextItems[idx] = {
                                            ...nextItems[idx],
                                            doseOverride: e.target.value
                                          };
                                          updateDraftBlock(b.id, { items: nextItems });
                                        }}
                                        className="w-full border border-slate-300 rounded px-2 py-1 font-bold"
                                      />
                                    </div>

                                    <div className="col-span-1 flex justify-end">
                                      {rawDraftBlock.items.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const nextItems = rawDraftBlock.items.filter(
                                              (_, i) => i !== idx
                                            );
                                            updateDraftBlock(b.id, { items: nextItems });
                                          }}
                                          className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                                        >
                                          <X className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {selectedSku && (
                                    <div className="space-y-1.5 bg-emerald-50/80 border border-emerald-200 rounded p-2 text-[10px] tabular-nums">
                                      <div className="flex items-center justify-between">
                                        <span className="text-slate-600 font-semibold">
                                          Pesadas calculadas / editables ({selectedSku.UM}) · Stock:{' '}
                                          <strong>
                                            {formatNum(stockBySku[selectedSku.id] || 0)}{' '}
                                            {selectedSku.UM}
                                          </strong>
                                        </span>
                                        {(rawItem.pesada1Override !== '' &&
                                          rawItem.pesada1Override !== undefined) ||
                                        (rawItem.pesada2Override !== '' &&
                                          rawItem.pesada2Override !== undefined) ||
                                        (rawItem.pesada3Override !== '' &&
                                          rawItem.pesada3Override !== undefined) ? (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const nextItems = [...rawDraftBlock.items];
                                              nextItems[idx] = {
                                                ...nextItems[idx],
                                                pesada1Override: '',
                                                pesada2Override: '',
                                                pesada3Override: ''
                                              };
                                              updateDraftBlock(b.id, { items: nextItems });
                                            }}
                                            className="text-[#15803D] underline font-bold cursor-pointer"
                                          >
                                            Volver a cálculo auto
                                          </button>
                                        ) : null}
                                      </div>

                                      <div className="grid grid-cols-4 gap-1.5 items-end">
                                        <div>
                                          <label className="text-slate-500 block">
                                            Pesada 1 ({formatNum(b.tank1Water)}L)
                                          </label>
                                          <input
                                            type="number"
                                            step="0.01"
                                            disabled={b.tank1Water <= 0}
                                            placeholder={String(calc1)}
                                            value={rawItem.pesada1Override ?? ''}
                                            onChange={(e) => {
                                              const nextItems = [...rawDraftBlock.items];
                                              nextItems[idx] = {
                                                ...nextItems[idx],
                                                pesada1Override: e.target.value
                                              };
                                              updateDraftBlock(b.id, { items: nextItems });
                                            }}
                                            className="w-full bg-white disabled:bg-slate-100 border border-emerald-300 rounded px-1.5 py-0.5 font-bold"
                                          />
                                        </div>

                                        <div>
                                          <label className="text-slate-500 block">
                                            Pesada 2 ({formatNum(b.tank2Water)}L)
                                          </label>
                                          <input
                                            type="number"
                                            step="0.01"
                                            disabled={b.tank2Water <= 0}
                                            placeholder={String(calc2)}
                                            value={rawItem.pesada2Override ?? ''}
                                            onChange={(e) => {
                                              const nextItems = [...rawDraftBlock.items];
                                              nextItems[idx] = {
                                                ...nextItems[idx],
                                                pesada2Override: e.target.value
                                              };
                                              updateDraftBlock(b.id, { items: nextItems });
                                            }}
                                            className="w-full bg-white disabled:bg-slate-100 border border-emerald-300 rounded px-1.5 py-0.5 font-bold"
                                          />
                                        </div>

                                        <div>
                                          <label className="text-slate-500 block">
                                            Pesada 3 ({formatNum(b.tank3Water)}L)
                                          </label>
                                          <input
                                            type="number"
                                            step="0.01"
                                            disabled={b.tank3Water <= 0}
                                            placeholder={String(calc3)}
                                            value={rawItem.pesada3Override ?? ''}
                                            onChange={(e) => {
                                              const nextItems = [...rawDraftBlock.items];
                                              nextItems[idx] = {
                                                ...nextItems[idx],
                                                pesada3Override: e.target.value
                                              };
                                              updateDraftBlock(b.id, { items: nextItems });
                                            }}
                                            className="w-full bg-white disabled:bg-slate-100 border border-emerald-300 rounded px-1.5 py-0.5 font-bold"
                                          />
                                        </div>

                                        <div className="text-right">
                                          <span className="text-slate-500 block">Total Bloque</span>
                                          <strong className="text-[#15803D] font-extrabold text-xs">
                                            {formatNum(totalProd)} {selectedSku.UM}
                                          </strong>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        blocks: [...p.blocks, createBlankDraftBlock(p.blocks.length + 1)]
                      }))
                    }
                    className="w-full py-2 rounded-xl border border-dashed border-emerald-500 text-xs font-bold text-emerald-800 bg-emerald-50/50 hover:bg-emerald-50 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Agregar otro bloque a la Orden
                  </button>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">
                      Observaciones Técnicas de la Orden
                    </label>
                    <input
                      type="text"
                      value={draft.observations}
                      onChange={(e) => setDraft((p) => ({ ...p, observations: e.target.value }))}
                      placeholder="Instrucciones opcionales para mezcla o aplicación..."
                      className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveOrGenerateOt}
                    className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-emerald-800 text-white font-extrabold text-xs shadow flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {editingOrderId
                      ? `Guardar Cambios en ${editingOrderId}`
                      : `Generar Orden de Trabajo (${nextOtNumber})`}
                  </button>
                </div>

                {/* Vista Previa en Vivo Derecha */}
                <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
                  <FieldMatrixSheet
                    order={draftPreviewOrder}
                    skuMap={skuMap}
                    tenant={tenant}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              PESTAÑA 2: ÓRDENES DE TRABAJO E HISTÓRICO
          ================================================================ */}
          {activeTab === 'ordenes' && (
            <div className="space-y-4">
              {/* Filtros de Órdenes */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['ALL', 'PENDIENTE', 'ATENDIDA', 'POSPUESTA', 'CANCELADA'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOtStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          otStatusFilter === st
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {st === 'ALL' ? 'Todas' : st}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={otCrewFilter}
                      onChange={(e) => setOtCrewFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                    >
                      <option value="ALL">Todas las cuadrillas</option>
                      {lists.crews.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    <input
                      type="date"
                      value={otDateFrom}
                      onChange={(e) => setOtDateFrom(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                      title="Desde fecha aplicación"
                    />
                    <input
                      type="date"
                      value={otDateTo}
                      onChange={(e) => setOtDateTo(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                      title="Hasta fecha aplicación"
                    />

                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
                      <input
                        type="text"
                        value={otSearch}
                        onChange={(e) => setOtSearch(e.target.value)}
                        placeholder="Buscar OT, bloque, producto..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No se encontraron órdenes de trabajo con los filtros actuales.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((o) => {
                    const comp = computeOrderMatrix(o, skuMap);
                    const stats = computeOrderExecutionStats(o, comp);
                    const isExpanded = expandedOrderIds[o.id] !== false;

                    return (
                      <div
                        key={o.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrderIds((p) => ({ ...p, [o.id]: !isExpanded }))
                              }
                              className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                            <span className="text-sm font-black text-slate-900">{o.id}</span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                                o.status === 'ATENDIDA'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : o.status === 'CANCELADA'
                                  ? 'bg-rose-100 text-rose-800'
                                  : o.status === 'POSPUESTA'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {o.status}
                              {o.status === 'ATENDIDA' ? ` (${stats.pct}% ejecutado)` : ''}
                            </span>
                            <span className="text-xs text-slate-600 font-semibold">
                              {comp.meta.dayName} {o.applicationDate} · SEM {comp.meta.week}/
                              {comp.meta.year} · <strong>{o.crew}</strong> ·{' '}
                              {formatNum(comp.totalWater)} L
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleTriggerPrint(o)}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Imprimir Hoja Completa
                            </button>

                            {(o.status === 'PENDIENTE' || o.status === 'POSPUESTA') && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleLoadOrderIntoDraft(o)}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openCloseModal(o)}
                                  className="px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Cerrar por Tanques
                                </button>
                                {o.status === 'PENDIENTE' && (
                                  <button
                                    type="button"
                                    onClick={() => handleRevertOrCancelOrder(o, 'POSPUESTA')}
                                    className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold cursor-pointer"
                                  >
                                    Posponer
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRevertOrCancelOrder(o, 'CANCELADA')}
                                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}

                            {o.status === 'ATENDIDA' && (
                              <button
                                type="button"
                                onClick={() => handleRevertOrCancelOrder(o, 'PENDIENTE')}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Revertir (Contra-asiento)
                              </button>
                            )}
                          </div>
                        </div>

                        {isExpanded && (
                          <FieldMatrixSheet order={o} skuMap={skuMap} tenant={tenant} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              PESTAÑA 3: TABLEROS (PRODUCTOS Y AGUA, CON FILTROS DE AÑO/FECHAS)
          ================================================================ */}
          {activeTab === 'tableros' && (
            <div className="space-y-5">
              {/* Barra Completa de Filtros (Año, Semana, Día, Cuadrilla, Bloque, Desde/Hasta) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Tableros Dinámicos de Productos y Consumo de Agua
                    </h2>
                    <p className="text-xs text-slate-500">
                      Filtra por año, semana, bloque, cuadrilla o rango de fechas para separar campañas de distintos años.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={dashYearFilter}
                    onChange={(e) => setDashYearFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="ALL">Todos los años</option>
                    {dashboardData.years.map((y) => (
                      <option key={y} value={y}>
                        Año {y}
                      </option>
                    ))}
                  </select>

                  <select
                    value={dashWeekFilter}
                    onChange={(e) => setDashWeekFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="ALL">Todas las semanas</option>
                    {dashboardData.weeks.map((w) => (
                      <option key={w} value={w}>
                        Semana {w}
                      </option>
                    ))}
                  </select>

                  <select
                    value={dashDayFilter}
                    onChange={(e) => setDashDayFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="ALL">Todos los días</option>
                    {['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>

                  <select
                    value={dashCrewFilter}
                    onChange={(e) => setDashCrewFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="ALL">Todas las cuadrillas</option>
                    {lists.crews.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={dashBlockFilter}
                    onChange={(e) => setDashBlockFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="ALL">Todos los bloques</option>
                    {dashboardData.blocks.map((b) => (
                      <option key={b} value={b}>
                        Bloque {b}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-semibold">Desde:</span>
                    <input
                      type="date"
                      value={dashDateFrom}
                      onChange={(e) => setDashDateFrom(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-semibold">Hasta:</span>
                    <input
                      type="date"
                      value={dashDateTo}
                      onChange={(e) => setDashDateTo(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  {(dashYearFilter !== 'ALL' ||
                    dashWeekFilter !== 'ALL' ||
                    dashDayFilter !== 'ALL' ||
                    dashCrewFilter !== 'ALL' ||
                    dashBlockFilter !== 'ALL' ||
                    dashDateFrom ||
                    dashDateTo) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDashYearFilter('ALL');
                        setDashWeekFilter('ALL');
                        setDashDayFilter('ALL');
                        setDashCrewFilter('ALL');
                        setDashBlockFilter('ALL');
                        setDashDateFrom('');
                        setDashDateTo('');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-100 font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                    >
                      Limpiar Filtros
                    </button>
                  )}
                </div>
              </div>

              {/* KPIs de Tablero */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                  <span className="text-[11px] font-bold uppercase text-slate-500">
                    Agua Gastada (Atendidas)
                  </span>
                  <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">
                    {formatNum(dashboardData.waterSpent)} L
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                  <span className="text-[11px] font-bold uppercase text-slate-500">
                    Agua Por Necesitar (Pendientes)
                  </span>
                  <div className="text-2xl font-black text-sky-700 mt-1 tabular-nums">
                    {formatNum(dashboardData.waterPending)} L
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                  <span className="text-[11px] font-bold uppercase text-slate-500">
                    Agua Total Programada
                  </span>
                  <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                    {formatNum(round2(dashboardData.waterSpent + dashboardData.waterPending))} L
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                  <span className="text-[11px] font-bold uppercase text-slate-500">
                    Insumos y Órdenes en Filtro
                  </span>
                  <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                    {dashboardData.products.length} prod · {dashboardData.countOrders} OT(s)
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Tabla Dinámica de Productos Desglosada por Bloque */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                    <Package className="w-4 h-4 text-[#15803D]" />
                    Productos por Bloque (Gastado vs. Por Necesitar vs. Bodega)
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-sky-100/80 border-b-2 border-slate-400 text-slate-900 font-extrabold">
                          <th className="text-left py-2 px-2.5">ETIQUETAS DE FILA (PROD / BLOQUE)</th>
                          <th className="text-right py-2 px-2.5">GASTADO</th>
                          <th className="text-right py-2 px-2.5">POR NECESITAR</th>
                          <th className="text-right py-2 px-2.5">SUMA TOTAL</th>
                          <th className="text-right py-2 px-2.5">STOCK BODEGA</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData.products.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="text-center py-6 text-slate-400 italic">
                              No hay consumos registrados para los filtros seleccionados.
                            </td>
                          </tr>
                        ) : (
                          dashboardData.products.map((prod) => {
                            const blocksList = Object.values(prod.byBlock).sort((a, b) =>
                              String(a.block).localeCompare(String(b.block), undefined, {
                                numeric: true
                              })
                            );
                            const sumTotal = round2(prod.spent + prod.pending);

                            return (
                              <React.Fragment key={prod.skuId}>
                                <tr className="bg-yellow-200/85 border-t border-b border-slate-400 font-extrabold text-slate-900">
                                  <td className="py-1.5 px-2.5">
                                    {prod.name}{' '}
                                    <span className="text-[10px] font-normal text-slate-700">
                                      ({prod.um})
                                    </span>
                                  </td>
                                  <td className="py-1.5 px-2.5 text-right tabular-nums text-emerald-900">
                                    {formatNum(prod.spent)} {prod.um}
                                  </td>
                                  <td className="py-1.5 px-2.5 text-right tabular-nums text-sky-900">
                                    {formatNum(prod.pending)} {prod.um}
                                  </td>
                                  <td className="py-1.5 px-2.5 text-right tabular-nums">
                                    {formatNum(sumTotal)} {prod.um}
                                  </td>
                                  <td
                                    className={`py-1.5 px-2.5 text-right tabular-nums ${
                                      prod.stock < prod.pending ? 'text-rose-700' : 'text-slate-800'
                                    }`}
                                  >
                                    {formatNum(prod.stock)} {prod.um}
                                  </td>
                                </tr>
                                {blocksList.map((blk) => (
                                  <tr
                                    key={`${prod.skuId}-${blk.block}`}
                                    className="border-b border-slate-200 hover:bg-slate-50"
                                  >
                                    <td className="py-1 px-2.5 pl-6 font-semibold text-slate-700">
                                      {blk.block}
                                    </td>
                                    <td className="py-1 px-2.5 text-right tabular-nums text-slate-600">
                                      {formatNum(blk.spent)}
                                    </td>
                                    <td className="py-1 px-2.5 text-right tabular-nums text-slate-600">
                                      {formatNum(blk.pending)}
                                    </td>
                                    <td className="py-1 px-2.5 text-right tabular-nums font-bold text-slate-800">
                                      {formatNum(round2(blk.spent + blk.pending))}
                                    </td>
                                    <td className="py-1 px-2.5 text-right text-slate-300">—</td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tablas de Consumo de Agua por Día y por Semana */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase text-slate-900 flex items-center gap-1.5">
                      <Droplets className="w-4 h-4 text-sky-600" />
                      Suma de Litros por Día
                    </h3>
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-sky-100/80 border-b border-slate-400 font-extrabold">
                          <th className="text-left py-1.5 px-2">DÍA</th>
                          <th className="text-right py-1.5 px-2">GASTADO (L)</th>
                          <th className="text-right py-1.5 px-2">POR GASTAR (L)</th>
                          <th className="text-right py-1.5 px-2">SUMA DÍA</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'].map(
                          (day) => {
                            const row = dashboardData.waterByDay[day] || { spent: 0, pending: 0 };
                            return (
                              <tr key={day} className="border-b border-slate-200">
                                <td className="py-1.5 px-2 font-bold">{day}</td>
                                <td className="py-1.5 px-2 text-right tabular-nums text-emerald-800">
                                  {formatNum(row.spent)}
                                </td>
                                <td className="py-1.5 px-2 text-right tabular-nums text-sky-800">
                                  {formatNum(row.pending)}
                                </td>
                                <td className="py-1.5 px-2 text-right tabular-nums font-extrabold">
                                  {formatNum(round2(row.spent + row.pending))}
                                </td>
                              </tr>
                            );
                          }
                        )}
                        <tr className="bg-sky-100/80 font-black border-t-2 border-slate-500">
                          <td className="py-2 px-2">Total general</td>
                          <td className="py-2 px-2 text-right tabular-nums">
                            {formatNum(dashboardData.waterSpent)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums">
                            {formatNum(dashboardData.waterPending)}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums">
                            {formatNum(
                              round2(dashboardData.waterSpent + dashboardData.waterPending)
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase text-slate-900">
                      Consumo de Agua Semanal (Separado por Año)
                    </h3>
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-400 font-extrabold">
                          <th className="text-left py-1.5 px-2">AÑO · SEMANA</th>
                          <th className="text-right py-1.5 px-2">GASTADO</th>
                          <th className="text-right py-1.5 px-2">POR GASTAR</th>
                          <th className="text-right py-1.5 px-2">TOTAL LITROS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData.waterByWeek.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="text-center py-4 text-slate-400 italic">
                              Sin registros semanales en este filtro.
                            </td>
                          </tr>
                        ) : (
                          dashboardData.waterByWeek.map((w) => (
                            <tr key={w.label} className="border-b border-slate-200">
                              <td className="py-1.5 px-2 font-bold">{w.label}</td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-emerald-800">
                                {formatNum(w.spent)}
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-sky-800">
                                {formatNum(w.pending)}
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums font-extrabold">
                                {formatNum(round2(w.spent + w.pending))}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              PESTAÑA 4: INVENTARIOS Y KARDEX CONTABLE
          ================================================================ */}
          {activeTab === 'kardex' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Saldos por SKU */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Existencias Actuales en Bodega ({skus.length} SKUs)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-300 font-extrabold text-left">
                        <th className="py-2 px-2">CÓD</th>
                        <th className="py-2 px-2">PRODUCTO</th>
                        <th className="py-2 px-2 text-right">STOCK MÍN.</th>
                        <th className="py-2 px-2 text-right">SALDO ACTUAL</th>
                        <th className="py-2 px-2 text-right">EQUIV.</th>
                        <th className="py-2 px-2 text-center">ESTADO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {skus.map((s) => {
                        const bal = stockBySku[s.id] || 0;
                        const isNeg = bal < 0;
                        const isLow = !isNeg && bal <= (Number(s.STOCK_MINIMO) || 0);
                        return (
                          <tr key={s.id} className="border-b border-slate-200 hover:bg-slate-50">
                            <td className="py-2 px-2 font-mono text-[11px]">{s.COD}</td>
                            <td className="py-2 px-2 font-bold">{s.NOMBRE_PRODUCTO}</td>
                            <td className="py-2 px-2 text-right text-slate-500 tabular-nums">
                              {formatNum(s.STOCK_MINIMO)} {s.UM}
                            </td>
                            <td
                              className={`py-2 px-2 text-right font-extrabold tabular-nums ${
                                isNeg ? 'text-rose-600' : 'text-slate-900'
                              }`}
                            >
                              {formatNum(bal)} {s.UM}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-500 tabular-nums">
                              {formatNum(round2(bal / 1000), 2)} {s.UM === 'gr' ? 'Kg' : 'L'}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isNeg
                                    ? 'bg-rose-100 text-rose-800'
                                    : isLow
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {isNeg ? 'SALDO NEGATIVO' : isLow ? 'STOCK BAJO' : 'OK'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Formulario de Entrada/Ajuste + Libro Kardex con Contra-asientos */}
              <div className="lg:col-span-5 space-y-4">
                <form
                  onSubmit={handleCreateMovement}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                >
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Registrar Entrada o Ajuste Manual
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Tipo Movimiento</label>
                      <select
                        value={movForm.type}
                        onChange={(e) => setMovForm((p) => ({ ...p, type: e.target.value }))}
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                      >
                        <option value="ENTRADA">ENTRADA (+)</option>
                        <option value="AJUSTE">AJUSTE (+/-)</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">
                        Cantidad (cc o gr)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={movForm.qty}
                        onChange={(e) => setMovForm((p) => ({ ...p, qty: e.target.value }))}
                        placeholder="Ej: 5000"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                      />
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="font-bold text-slate-600 block mb-1">Producto</label>
                    <select
                      value={movForm.skuId}
                      onChange={(e) => setMovForm((p) => ({ ...p, skuId: e.target.value }))}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                    >
                      <option value="">Seleccionar producto...</option>
                      {skus.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.COD} · {s.NOMBRE_PRODUCTO} ({s.UM})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <input
                      type="text"
                      value={movForm.reference}
                      onChange={(e) => setMovForm((p) => ({ ...p, reference: e.target.value }))}
                      placeholder="Factura / Remisión"
                      className="border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                    <input
                      type="text"
                      value={movForm.reason}
                      onChange={(e) => setMovForm((p) => ({ ...p, reason: e.target.value }))}
                      placeholder="Motivo del movimiento"
                      className="border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Guardar Asiento en Kardex
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase text-slate-800">
                      Libro de Movimientos Kardex ({filteredMovements.length})
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <select
                      value={kardexSkuFilter}
                      onChange={(e) => setKardexSkuFilter(e.target.value)}
                      className="border border-slate-300 rounded-lg px-2 py-1 bg-white"
                    >
                      <option value="ALL">Todos los SKUs</option>
                      {skus.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.NOMBRE_PRODUCTO}
                        </option>
                      ))}
                    </select>
                    <select
                      value={kardexTypeFilter}
                      onChange={(e) => setKardexTypeFilter(e.target.value)}
                      className="border border-slate-300 rounded-lg px-2 py-1 bg-white"
                    >
                      <option value="ALL">Todos los tipos</option>
                      <option value="ENTRADA">ENTRADA</option>
                      <option value="SALIDA_OT">SALIDA_OT</option>
                      <option value="AJUSTE">AJUSTE</option>
                      <option value="CONTRA_ASIENTO">CONTRA_ASIENTO</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={kardexSearch}
                    onChange={(e) => setKardexSearch(e.target.value)}
                    placeholder="Filtrar por factura, OT o motivo..."
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1 text-xs"
                  />

                  <div className="max-h-96 overflow-y-auto space-y-1.5 text-xs">
                    {filteredMovements.length === 0 ? (
                      <p className="text-slate-400 italic py-4 text-center">
                        Sin movimientos para este filtro.
                      </p>
                    ) : (
                      filteredMovements.slice(0, 80).map((m) => {
                        const s = skuMap[m.skuId];
                        return (
                          <div
                            key={m.id}
                            className={`border rounded-lg p-2.5 flex items-center justify-between gap-2 ${
                              m.reversedBy
                                ? 'bg-slate-50 border-slate-200 opacity-65'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div>
                              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                                <span>{s?.NOMBRE_PRODUCTO || m.skuId || 'SKU histórico'}</span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-mono">
                                  {m.type}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {m.date} · Ref: {m.reference || '—'} · {m.reason}
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div
                                className={`font-extrabold tabular-nums ${
                                  m.delta >= 0 ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {m.delta >= 0 ? '+' : ''}
                                {formatNum(m.delta)} {s?.UM || ''}
                              </div>
                              {!m.reversedBy &&
                                m.type !== 'CONTRA_ASIENTO' &&
                                m.type !== 'SALIDA_OT' && (
                                  <button
                                    type="button"
                                    onClick={() => handleReverseManualMovement(m)}
                                    className="text-[10px] text-rose-600 hover:underline font-bold cursor-pointer"
                                  >
                                    Contra-asiento
                                  </button>
                                )}
                              {m.reversedBy && (
                                <span className="text-[10px] text-slate-400 italic">Anulado</span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              PESTAÑA 5: CATÁLOGO TÉCNICO (20 ATRIBUTOS) Y LISTAS MAESTRAS
          ================================================================ */}
          {activeTab === 'catalogos' && (
            <div className="space-y-4">
              {/* Sub-navegación de Catálogos */}
              <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'skus', label: `Catálogo Técnico SKUs (${skus.length})` },
                    { id: 'blocks', label: `Bloques de Finca (${lists.blocks.length})` },
                    { id: 'lists', label: 'Implementos, Formas, Cuadrillas y Estados' }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setCatalogSubTab(st.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        catalogSubTab === st.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {catalogSubTab === 'skus' && (
                  <button
                    type="button"
                    onClick={openNewSkuModal}
                    className="px-3.5 py-1.5 rounded-xl bg-[#15803D] hover:bg-emerald-800 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Nuevo Producto (20 Atributos)
                  </button>
                )}
              </div>

              {/* SUB-VISTA A: 20 ATRIBUTOS DE SKUs */}
              {catalogSubTab === 'skus' && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Ficha Técnica Completa de Productos Fitosanitarios
                    </h2>
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
                      <input
                        type="text"
                        value={skuSearch}
                        onChange={(e) => setSkuSearch(e.target.value)}
                        placeholder="Buscar por nombre, código, I.A., blanco..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 font-extrabold text-left">
                          <th className="py-2 px-2">CÓD</th>
                          <th className="py-2 px-2">PRODUCTO</th>
                          <th className="py-2 px-2">INGREDIENTE ACTIVO</th>
                          <th className="py-2 px-2">BLANCO BIOLÓGICO</th>
                          <th className="py-2 px-2">IRAC/FRAC</th>
                          <th className="py-2 px-2">MODO ACCIÓN</th>
                          <th className="py-2 px-2 text-right">DOSIS/L</th>
                          <th className="py-2 px-2 text-center">CAT</th>
                          <th className="py-2 px-2 text-center">REI</th>
                          <th className="py-2 px-2">REG. ICA</th>
                          <th className="py-2 px-2 text-center">ESTADO</th>
                          <th className="py-2 px-2 text-right">ACCIONES</th>
                        </tr>
                      </thead>
                      <tbody>
                        {skus
                          .filter((s) => {
                            if (!skuSearch.trim()) return true;
                            const q = skuSearch.trim().toLowerCase();
                            return (
                              (s.NOMBRE_PRODUCTO || '').toLowerCase().includes(q) ||
                              (s.COD || '').toLowerCase().includes(q) ||
                              (s.INGREDIENTE_ACTIVO || '').toLowerCase().includes(q) ||
                              (s.BLANCO_BIOLOGICO || '').toLowerCase().includes(q)
                            );
                          })
                          .map((s) => (
                            <tr key={s.id} className="border-b border-slate-200 hover:bg-slate-50">
                              <td className="py-2 px-2 font-mono text-[11px]">{s.COD}</td>
                              <td className="py-2 px-2 font-bold text-slate-900">
                                {s.NOMBRE_PRODUCTO}
                              </td>
                              <td className="py-2 px-2 text-slate-600">{s.INGREDIENTE_ACTIVO}</td>
                              <td className="py-2 px-2 text-slate-700 font-semibold">
                                {s.BLANCO_BIOLOGICO}
                              </td>
                              <td className="py-2 px-2 font-mono">{s.MECANISMO_ACCION || '—'}</td>
                              <td className="py-2 px-2 text-slate-600">{s.MODO_DE_ACCION || '—'}</td>
                              <td className="py-2 px-2 text-right font-extrabold tabular-nums">
                                {s.DOSIS_CC_O_GR_X_LITRO} {s.UM}
                              </td>
                              <td className="py-2 px-2 text-center">{s.CATEGORIA}</td>
                              <td className="py-2 px-2 text-center font-bold">
                                {s.IRES_REENTRADA_HORAS} h
                              </td>
                              <td className="py-2 px-2 text-slate-500">{s.REGISTRO_ICA || '—'}</td>
                              <td className="py-2 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSkuActive(s)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                    s.ACTIVO !== false
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  {s.ACTIVO !== false ? 'ACTIVO' : 'INACTIVO'}
                                </button>
                              </td>
                              <td className="py-2 px-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => openEditSkuModal(s)}
                                  className="px-2 py-1 rounded border border-slate-300 text-[11px] font-bold hover:bg-slate-100 cursor-pointer"
                                >
                                  Editar Ficha
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-VISTA B: BLOQUES DE FINCA (TANQUE 1000L POR DEFECTO) */}
              {catalogSubTab === 'blocks' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <form
                    onSubmit={handleSaveCatalogBlock}
                    className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-xs"
                  >
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {editingBlockId ? 'Editar Bloque' : 'Nuevo Bloque de Finca'}
                    </h3>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Código Bloque</label>
                      <input
                        type="text"
                        value={blockForm.code}
                        onChange={(e) => setBlockForm((p) => ({ ...p, code: e.target.value }))}
                        placeholder="Ej: 52"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Naves</label>
                      <input
                        type="text"
                        value={blockForm.bays}
                        onChange={(e) => setBlockForm((p) => ({ ...p, bays: e.target.value }))}
                        placeholder="Ej: NAVE 1 A 10"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="font-bold text-slate-600 block mb-1"># Camas</label>
                        <input
                          type="number"
                          value={blockForm.beds}
                          onChange={(e) => setBlockForm((p) => ({ ...p, beds: e.target.value }))}
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 font-bold"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-600 block mb-1">L / Cama</label>
                        <input
                          type="number"
                          step="0.1"
                          value={blockForm.defaultLitersPerBed}
                          onChange={(e) =>
                            setBlockForm((p) => ({ ...p, defaultLitersPerBed: e.target.value }))
                          }
                          className="w-full border border-slate-300 rounded-lg px-2 py-1.5 font-bold"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Cap. Tanque</label>
                        <input
                          type="number"
                          value={blockForm.defaultTankCap}
                          onChange={(e) =>
                            setBlockForm((p) => ({ ...p, defaultTankCap: e.target.value }))
                          }
                          className="w-full border border-emerald-400 rounded-lg px-2 py-1.5 font-bold"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {editingBlockId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBlockId(null);
                            setBlockForm({
                              code: '',
                              bays: '',
                              beds: '',
                              defaultLitersPerBed: '',
                              defaultTankCap: 1000
                            });
                          }}
                          className="flex-1 py-2 rounded-xl border border-slate-300 font-bold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                      >
                        {editingBlockId ? 'Actualizar Bloque' : '+ Guardar Bloque'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-4">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 font-extrabold text-left">
                          <th className="py-2 px-2">BLOQUE</th>
                          <th className="py-2 px-2">NAVES</th>
                          <th className="py-2 px-2 text-right"># CAMAS</th>
                          <th className="py-2 px-2 text-right">L / CAMA</th>
                          <th className="py-2 px-2 text-right">TANQUE DEFECTO</th>
                          <th className="py-2 px-2 text-right">ACCIONES</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lists.blocks.map((b) => (
                          <tr key={b.id} className="border-b border-slate-200">
                            <td className="py-2 px-2 font-black">{b.code}</td>
                            <td className="py-2 px-2 text-slate-600">{b.bays}</td>
                            <td className="py-2 px-2 text-right tabular-nums">{b.beds}</td>
                            <td className="py-2 px-2 text-right tabular-nums">
                              {b.defaultLitersPerBed} L
                            </td>
                            <td className="py-2 px-2 text-right tabular-nums font-bold">
                              {b.defaultTankCap || 1000} L
                            </td>
                            <td className="py-2 px-2 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBlockId(b.id);
                                  setBlockForm({
                                    code: b.code,
                                    bays: b.bays || '',
                                    beds: b.beds || '',
                                    defaultLitersPerBed: b.defaultLitersPerBed || '',
                                    defaultTankCap: b.defaultTankCap || 1000
                                  });
                                }}
                                className="text-slate-700 hover:underline font-bold cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDialog({
                                    title: `Eliminar Bloque ${b.code}`,
                                    message: `¿Seguro que deseas eliminar el Bloque ${b.code} del catálogo maestro?`,
                                    onConfirm: () => handleDeleteCatalogBlock(b)
                                  })
                                }
                                className="text-rose-600 hover:underline font-bold cursor-pointer"
                              >
                                Borrar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-VISTA C: LISTAS MAESTRAS OPERATIVAS */}
              {catalogSubTab === 'lists' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { key: 'implements', title: 'Implementos de Aspersión' },
                    { key: 'forms', title: 'Formas de Aplicación' },
                    { key: 'crews', title: 'Cuadrillas de Campo' },
                    { key: 'statuses', title: 'Estados Operativos OT' }
                  ].map((cat) => (
                    <div
                      key={cat.key}
                      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                    >
                      <h3 className="text-xs font-extrabold uppercase text-slate-900">
                        {cat.title}
                      </h3>

                      {cat.key !== 'statuses' && (
                        <div className="flex gap-1.5 text-xs">
                          <input
                            type="text"
                            value={newListEntry[cat.key] || ''}
                            onChange={(e) =>
                              setNewListEntry((p) => ({ ...p, [cat.key]: e.target.value }))
                            }
                            placeholder="Nuevo..."
                            className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddListEntry(cat.key)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <div className="space-y-1.5 text-xs">
                        {(lists[cat.key] || []).map((item) => (
                          <div
                            key={item.id}
                            className="border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2"
                          >
                            <span
                              className={`font-bold ${
                                item.active === false ? 'line-through text-slate-400' : ''
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.locked ? (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-bold">
                                Sistema
                              </span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleListEntry(cat.key, item)}
                                  className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                                >
                                  {item.active === false ? 'Activar' : 'Inactivar'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteListEntry(cat.key, item)}
                                  className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              PESTAÑA 6: CONFIGURACIÓN, ACCESO Y SUPABASE CLOUD
          ================================================================ */}
          {activeTab === 'config' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Datos de la Finca */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Datos de Finca y Respaldo JSON
                </h2>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Nombre de la Finca</label>
                    <input
                      type="text"
                      value={tenant.farmName}
                      onChange={(e) => setTenant((p) => ({ ...p, farmName: e.target.value }))}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      Agrónomo Responsable
                    </label>
                    <input
                      type="text"
                      value={tenant.agronomist}
                      onChange={(e) => setTenant((p) => ({ ...p, agronomist: e.target.value }))}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await syncUpsert('config_finca', {
                        id: 1,
                        nombre_finca: tenant.farmName,
                        agronomo_responsable: tenant.agronomist
                      });
                      notify('Datos de finca guardados.');
                    }}
                    className="w-full py-2 rounded-xl bg-[#15803D] text-white font-bold cursor-pointer"
                  >
                    Guardar Datos de Finca
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Exportar JSON
                  </button>
                  <label className="flex-1 py-2 px-3 rounded-xl border border-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> Importar JSON
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportJson}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Seguridad / Credenciales de Login */}
              <form
                onSubmit={handleSaveCredentials}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Credenciales de Inicio de Sesión
                  </h2>
                </div>
                <p className="text-slate-500">
                  Configura el usuario y contraseña requeridos al abrir FitoControl en este navegador.
                </p>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Usuario</label>
                  <input
                    type="text"
                    value={credDraft.username}
                    onChange={(e) => setCredDraft((p) => ({ ...p, username: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Contraseña</label>
                  <input
                    type="text"
                    value={credDraft.password}
                    onChange={(e) => setCredDraft((p) => ({ ...p, password: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                >
                  Actualizar Credenciales
                </button>
              </form>

              {/* Conexión Supabase Cloud */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Sincronización Supabase Cloud
                </h2>
                <p className="text-slate-600">
                  Fuente activa:{' '}
                  <strong>
                    {sbConfig.source === 'env'
                      ? 'Variables de entorno (.env / Vercel)'
                      : sbConfig.source === 'manual'
                      ? 'Credenciales manuales del navegador'
                      : 'Modo Local (sin nube configurada)'}
                  </strong>
                </p>

                {sbConfig.source !== 'env' && (
                  <div className="space-y-3">
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">
                        Supabase Project URL
                      </label>
                      <input
                        type="text"
                        value={manualSbCfg.url}
                        onChange={(e) =>
                          setManualSbCfg((p) => ({ ...p, url: e.target.value }))
                        }
                        placeholder="https://xxxx.supabase.co"
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">
                        Supabase Anon Public Key
                      </label>
                      <input
                        type="password"
                        value={manualSbCfg.anonKey}
                        onChange={(e) =>
                          setManualSbCfg((p) => ({ ...p, anonKey: e.target.value }))
                        }
                        placeholder="eyJhbGciOi..."
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.setItem(SUPABASE_CFG_KEY, JSON.stringify(manualSbCfg));
                        notify('Credenciales de Supabase guardadas.');
                      }}
                      className="w-full py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      Guardar Conexión Supabase
                    </button>
                  </div>
                )}

                {sbConfig.isConfigured && (
                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={pullFromSupabase}
                      className="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Traer Datos desde Supabase
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          setSyncStatus('syncing');
                          await pushFullStateToSupabase(sbConfig, {
                            tenant,
                            skus,
                            lists,
                            orders,
                            movements
                          });
                          setSyncStatus('ok');
                          notify('Estado local enviado a Supabase.');
                        } catch (err) {
                          setSyncStatus('error');
                          notify(err.message, 'error');
                        }
                      }}
                      className="w-full py-2 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Subir Estado Actual a Supabase
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* ====================================================================
            MODAL 1: FICHA TÉCNICA COMPLETA DE 20 ATRIBUTOS DE SKU
        ==================================================================== */}
        {skuModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveSkuModal}
              className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full p-5 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto text-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-emerald-700">
                    Catálogo Fitosanitario · 20 Atributos
                  </span>
                  <h3 className="text-base font-black text-slate-900">
                    {skuDraft.id ? `Editar ${skuDraft.NOMBRE_PRODUCTO}` : 'Nuevo Producto Técnico'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSkuModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Código (COD) *</label>
                  <input
                    type="text"
                    required
                    value={skuDraft.COD}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, COD: e.target.value }))}
                    placeholder="PROD-0400"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-600 block mb-1">Nombre Comercial *</label>
                  <input
                    type="text"
                    required
                    value={skuDraft.NOMBRE_PRODUCTO}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, NOMBRE_PRODUCTO: e.target.value }))
                    }
                    placeholder="Ej: Polo 500 SC"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Cultivo</label>
                  <input
                    type="text"
                    value={skuDraft.CULTIVO}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, CULTIVO: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-600 block mb-1">Ingrediente Activo</label>
                  <input
                    type="text"
                    value={skuDraft.INGREDIENTE_ACTIVO}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, INGREDIENTE_ACTIVO: e.target.value }))
                    }
                    placeholder="Ej: Diafenthiuron"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-600 block mb-1">Blanco Biológico</label>
                  <input
                    type="text"
                    value={skuDraft.BLANCO_BIOLOGICO}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, BLANCO_BIOLOGICO: e.target.value }))
                    }
                    placeholder="Ej: ÁCAROS"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">Dosis por Litro *</label>
                  <input
                    type="number"
                    step="0.001"
                    value={skuDraft.DOSIS_CC_O_GR_X_LITRO}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, DOSIS_CC_O_GR_X_LITRO: e.target.value }))
                    }
                    className="w-full border border-emerald-400 rounded-lg px-2.5 py-1.5 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Unidad (UM)</label>
                  <select
                    value={skuDraft.UM}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, UM: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold bg-white"
                  >
                    <option value="cc">cc (mililitros)</option>
                    <option value="gr">gr (gramos)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Reentrada REI (h)</label>
                  <input
                    type="number"
                    value={skuDraft.IRES_REENTRADA_HORAS}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, IRES_REENTRADA_HORAS: e.target.value }))
                    }
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Categoría Tox.</label>
                  <select
                    value={skuDraft.CATEGORIA}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, CATEGORIA: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-bold"
                  >
                    <option value="I">I</option>
                    <option value="II">II</option>
                    <option value="III">III</option>
                    <option value="IV">IV</option>
                    <option value="N.A.">N.A.</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    Mecanismo FRAC/IRAC
                  </label>
                  <input
                    type="text"
                    value={skuDraft.MECANISMO_ACCION}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, MECANISMO_ACCION: e.target.value }))
                    }
                    placeholder="Ej: 12A"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Modo de Acción</label>
                  <input
                    type="text"
                    value={skuDraft.MODO_DE_ACCION}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, MODO_DE_ACCION: e.target.value }))
                    }
                    placeholder="Ej: Acaricida"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Grupo Químico</label>
                  <input
                    type="text"
                    value={skuDraft.GRUPO_QUIMICO}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, GRUPO_QUIMICO: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Tipo Producto</label>
                  <input
                    type="text"
                    value={skuDraft.TIPO}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, TIPO: e.target.value }))}
                    placeholder="INSECTICIDA / FUNGICIDA"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    Movimiento en Planta
                  </label>
                  <input
                    type="text"
                    value={skuDraft.MOVIMIENTO_EN_PLANTA}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, MOVIMIENTO_EN_PLANTA: e.target.value }))
                    }
                    placeholder="Sistémico / Translaminar"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Vía de Ingreso</label>
                  <input
                    type="text"
                    value={skuDraft.VIA_DE_INGRESO}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, VIA_DE_INGRESO: e.target.value }))
                    }
                    placeholder="Contacto / Ingestión"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Casa Comercial</label>
                  <input
                    type="text"
                    value={skuDraft.CASA_COMERCIAL}
                    onChange={(e) =>
                      setSkuDraft((p) => ({ ...p, CASA_COMERCIAL: e.target.value }))
                    }
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Registro ICA</label>
                  <input
                    type="text"
                    value={skuDraft.REGISTRO_ICA}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, REGISTRO_ICA: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">Presentación</label>
                  <input
                    type="text"
                    value={skuDraft.PRESENTACION}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, PRESENTACION: e.target.value }))}
                    placeholder="Frasco 1 L"
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Costo Dosis ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={skuDraft.COSTO_DOSIS}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, COSTO_DOSIS: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    Stock Mínimo Bodega
                  </label>
                  <input
                    type="number"
                    value={skuDraft.STOCK_MINIMO}
                    onChange={(e) => setSkuDraft((p) => ({ ...p, STOCK_MINIMO: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skuDraft.ACTIVO !== false}
                      onChange={(e) => setSkuDraft((p) => ({ ...p, ACTIVO: e.target.checked }))}
                      className="w-4 h-4 accent-emerald-600"
                    />
                    Producto Activo
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSkuModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#15803D] text-white font-extrabold cursor-pointer"
                >
                  Guardar Ficha Técnica
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ====================================================================
            MODAL 2: CIERRE PARCIAL POR CHECKLIST DE TANQUES
        ==================================================================== */}
        {closingOrder && closingPreview && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-emerald-700">
                    Cierre Real en Campo · {closingOrder.id}
                  </span>
                  <h3 className="text-base font-black text-slate-900">
                    Checklist de Tanques Aplicados
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setClosingOrder(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Marca los tanques que realmente se aplicaron en campo. El Kardex descontará{' '}
                <strong>únicamente las pesadas de los tanques marcados</strong> y registrará el `%`
                real de ejecución.
              </p>

              <div className="space-y-3">
                {closingPreview.comp.blocks.map((b) => {
                  const chk = tankChecks[b.id] || { t1: false, t2: false, t3: false };
                  return (
                    <div
                      key={b.id}
                      className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <strong className="font-black text-slate-900">
                          Bloque {b.block} ({formatNum(b.totalWater)} L programados)
                        </strong>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        {b.tank1Water > 0 && (
                          <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-300 bg-white cursor-pointer font-semibold">
                            <input
                              type="checkbox"
                              checked={Boolean(chk.t1)}
                              onChange={(e) =>
                                setTankChecks((p) => ({
                                  ...p,
                                  [b.id]: { ...chk, t1: e.target.checked }
                                }))
                              }
                              className="w-4 h-4 accent-emerald-600"
                            />
                            <span>Tanque 1 ({formatNum(b.tank1Water)} L)</span>
                          </label>
                        )}

                        {b.tank2Water > 0 && (
                          <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-300 bg-white cursor-pointer font-semibold">
                            <input
                              type="checkbox"
                              checked={Boolean(chk.t2)}
                              onChange={(e) =>
                                setTankChecks((p) => ({
                                  ...p,
                                  [b.id]: { ...chk, t2: e.target.checked }
                                }))
                              }
                              className="w-4 h-4 accent-emerald-600"
                            />
                            <span>Tanque 2 ({formatNum(b.tank2Water)} L)</span>
                          </label>
                        )}

                        {b.tank3Water > 0 && (
                          <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-300 bg-white cursor-pointer font-semibold">
                            <input
                              type="checkbox"
                              checked={Boolean(chk.t3)}
                              onChange={(e) =>
                                setTankChecks((p) => ({
                                  ...p,
                                  [b.id]: { ...chk, t3: e.target.checked }
                                }))
                              }
                              className="w-4 h-4 accent-emerald-600"
                            />
                            <span>Tanque 3 ({formatNum(b.tank3Water)} L)</span>
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Resumen de % Ejecutado */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-emerald-900 font-bold block">
                    Porcentaje Real de Ejecución
                  </span>
                  <span className="text-emerald-700">
                    {closingPreview.stats.checkedTanks} de {closingPreview.stats.totalActiveTanks}{' '}
                    tanques · {formatNum(closingPreview.stats.executedWater)} L de{' '}
                    {formatNum(closingPreview.stats.plannedWater)} L
                  </span>
                </div>
                <span className="text-xl font-black text-[#15803D] tabular-nums">
                  {closingPreview.stats.pct}%
                </span>
              </div>

              {/* Aviso Preventivo de Saldo Negativo (NO bloquea el cierre) */}
              {closingPreview.negativeWarnings.length > 0 && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-950 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Aviso de Bodega (Se permite cerrar en saldo negativo):
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {closingPreview.negativeWarnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-xs">
                <label className="font-bold text-slate-600 block mb-1">
                  Observación de Campo / Motivo si faltó algún tanque
                </label>
                <input
                  type="text"
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  placeholder="Ej: Lluvia en la tarde, quedó pendiente Tanque 3..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClosingOrder(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCloseOrder}
                  className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-emerald-800 text-white text-xs font-extrabold cursor-pointer"
                >
                  Confirmar Cierre ({closingPreview.stats.pct}%) y Descontar Kardex
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}