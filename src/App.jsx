import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  FlaskConical,
  Calendar,
  ClipboardList,
  Package,
  ShieldCheck,
  BarChart3,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Printer,
  Wifi,
  WifiOff,
  Download,
  Upload,
  Database,
  Search,
  AlertTriangle,
  ArrowRight,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Copy,
  Eye,
  LayoutGrid,
  Table,
  Clock,
  CheckCircle2,
  Lock,
  LogOut,
  EyeOff,
  Building2,
  User
} from 'lucide-react';

// ============================================================================
// CONECTOR INTEGRADO SUPABASE (COMPATIBLE CON VITE, VERCEL Y PREVIEW)
// ============================================================================

function resolveSupabaseConfig(overrideCfg = {}) {
  let env = {};
  try {
    env = (import.meta && import.meta.env) || {};
  } catch {
    env = {};
  }

  const envUrl = typeof env.VITE_SUPABASE_URL === 'string' ? env.VITE_SUPABASE_URL.trim() : '';
  const envKey = typeof env.VITE_SUPABASE_ANON_KEY === 'string' ? env.VITE_SUPABASE_ANON_KEY.trim() : '';

  const url = (envUrl || overrideCfg?.url?.trim() || '').replace(/\/+$/, '');
  const anonKey = envKey || overrideCfg?.anonKey?.trim() || '';

  const isConfigured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes('fitocontrol-cloud.supabase.co') &&
    !url.includes('TU_PROJECT_REF');

  return {
    url,
    anonKey,
    source: envUrl && envKey ? 'env' : overrideCfg?.url && overrideCfg?.anonKey ? 'manual' : 'none',
    isConfigured
  };
}

async function fcFetchAll(config,path){const all=[];for(let offset=0;;offset+=500){const data=await supabaseRest(config,path+'&limit=500&offset='+offset);if(!Array.isArray(data))throw new Error('Respuesta inesperada de Supabase');all.push(...data);if(data.length<500)return all;}}
async function supabaseRest(config, path, options = {}) {
  const { url, anonKey } = config;
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method: options.method || 'GET',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const errJson = await response.json();
      detail = errJson?.message || errJson?.error || errJson?.hint || detail;
    } catch {
      // Ignorar si no viene JSON
    }
    throw new Error(detail || `Error HTTP ${response.status}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ============================================================================
// MAPEADORES BIDIRECCIONALES ENTRE FITOCONTROL Y TABLAS DE SUPABASE
// ============================================================================

function mapSkuToDb(s) {
  return {
    id: s.id,
    cultivo: s.CULTIVO || 'ROSA',
    cod: s.COD,
    blanco_biologico: s.BLANCO_BIOLOGICO || '',
    ingrediente_activo: s.INGREDIENTE_ACTIVO || '',
    nombre_producto: s.NOMBRE_PRODUCTO,
    grupo_quimico: s.GRUPO_QUIMICO || '',
    movimiento_en_planta: s.MOVIMIENTO_EN_PLANTA || '',
    via_de_ingreso: s.VIA_DE_INGRESO || '',
    mecanismo_accion: s.MECANISMO_ACCION || '',
    modo_de_accion: s.MODO_DE_ACCION || '',
    grupo_resistencia: s.GRUPO_RESISTENCIA || '',
    tipo: s.TIPO || '',
    dosis_por_litro: Number(s.DOSIS_CC_O_GR_X_LITRO) || 0,
    costo_dosis: Number(s.COSTO_DOSIS) || 0,
    categoria: s.CATEGORIA || 'NA',
    ires_reentrada_horas: Number(s.IRES_REENTRADA) || 0,
    presentacion: s.PRESENTACION || '',
    casa_comercial: s.CASA_COMERCIAL || '',
    registro_ica: s.REGISTRO_ICA || '',
    um: s.UM === 'gr' ? 'gr' : 'cc',
    stock_minimo: Number(s.STOCK_MINIMO) || 0,
    activo: Boolean(s.ACTIVO)
  };
}

function mapDbToSku(r) {
  return {
    id: r.id,
    CULTIVO: r.cultivo || 'ROSA',
    COD: r.cod || '',
    BLANCO_BIOLOGICO: r.blanco_biologico || '',
    INGREDIENTE_ACTIVO: r.ingrediente_activo || '',
    NOMBRE_PRODUCTO: r.nombre_producto || '',
    GRUPO_QUIMICO: r.grupo_quimico || '',
    MOVIMIENTO_EN_PLANTA: r.movimiento_en_planta || '',
    VIA_DE_INGRESO: r.via_de_ingreso || '',
    MECANISMO_ACCION: r.mecanismo_accion || '',
    MODO_DE_ACCION: r.modo_de_accion || '',
    GRUPO_RESISTENCIA: r.grupo_resistencia || '',
    TIPO: r.tipo || '',
    DOSIS_CC_O_GR_X_LITRO: Number(r.dosis_por_litro) || 0,
    COSTO_DOSIS: Number(r.costo_dosis) || 0,
    CATEGORIA: r.categoria || 'NA',
    IRES_REENTRADA: Number(r.ires_reentrada_horas) || 0,
    PRESENTACION: r.presentacion || '',
    CASA_COMERCIAL: r.casa_comercial || '',
    REGISTRO_ICA: r.registro_ica || '',
    UM: r.um === 'gr' ? 'gr' : 'cc',
    STOCK_MINIMO: Number(r.stock_minimo) || 0,
    ACTIVO: r.activo !== false
  };
}

function mapListsToDbRows(listsObj) {
  const rows = [];
  ['statuses', 'implements', 'forms', 'crews'].forEach((cat) => {
    (listsObj?.[cat] || []).forEach((item) => {
      rows.push({
        id: item.id,
        categoria: cat,
        nombre: item.name,
        meta: {},
        activo: item.active !== false,
        bloqueado: Boolean(item.locked)
      });
    });
  });

  (listsObj?.blocks || []).forEach((blk) => {
    rows.push({
      id: blk.id,
      categoria: 'blocks',
      nombre: blk.code,
      meta: {
        bays: blk.bays || '',
        beds: Number(blk.beds) || 0,
        defaultLitersPerBed: Number(blk.defaultLitersPerBed) || 15,
        defaultTankCap: Number(blk.defaultTankCap) || 600
      },
      activo: blk.active !== false,
      bloqueado: Boolean(blk.locked)
    });
  });

  return rows;
}

function mapDbRowsToLists(rows) {
  const grouped = {
    statuses: [],
    implements: [],
    forms: [],
    crews: [],
    blocks: []
  };

  (rows || []).forEach((r) => {
    if (r.categoria === 'blocks') {
      grouped.blocks.push({
        id: r.id,
        code: r.nombre,
        bays: r.meta?.bays || '',
        beds: Number(r.meta?.beds) || 0,
        defaultLitersPerBed: Number(r.meta?.defaultLitersPerBed) || 15,
        defaultTankCap: Number(r.meta?.defaultTankCap) || 600,
        active: r.activo !== false,
        locked: Boolean(r.bloqueado)
      });
    } else if (grouped[r.categoria]) {
      grouped[r.categoria].push({
        id: r.id,
        name: r.nombre,
        active: r.activo !== false,
        locked: Boolean(r.bloqueado)
      });
    }
  });

  return {
    statuses: grouped.statuses.length > 0 ? grouped.statuses : INITIAL_LISTS.statuses,
    implements: grouped.implements.length > 0 ? grouped.implements : INITIAL_LISTS.implements,
    forms: grouped.forms.length > 0 ? grouped.forms : INITIAL_LISTS.forms,
    crews: grouped.crews.length > 0 ? grouped.crews : INITIAL_LISTS.crews,
    blocks: grouped.blocks.length > 0 ? grouped.blocks : INITIAL_LISTS.blocks
  };
}

function mapOrderToDb(o) {
  return {
    id: o.id,
    cuadrilla: o.crew || 'CUADRILLA 1',
    estado: o.status || 'PENDIENTE',
    fecha_programacion: o.planningDate || TODAY_ISO_DATE,
    fecha_aplicacion: o.applicationDate || TODAY_ISO_DATE,
    responsable: o.responsible || RESPONSIBLE_AGRONOMIST,
    observaciones: o.observations || '',
    ejecutada_en: o.executedAt || null,
    bloques: Array.isArray(o.blocks) ? o.blocks : [],
    fc_revision: o.revision || 1,
    fc_versiones: o.versions || [],
    fc_ejecucion: {checks: o.tanksExecutedByBlock || {}, percent: o.executionPercent ?? 100}
  };
}

function mapDbToOrder(r) {
  return {
    id: r.id,
    crew: r.cuadrilla || 'CUADRILLA 1',
    status: r.estado || 'PENDIENTE',
    planningDate: r.fecha_programacion || TODAY_ISO_DATE,
    applicationDate: r.fecha_aplicacion || TODAY_ISO_DATE,
    responsible: r.responsable || RESPONSIBLE_AGRONOMIST,
    observations: r.observaciones || '',
    executedAt: r.ejecutada_en || null,
    blocks: Array.isArray(r.bloques) ? r.bloques : [],
    revision: r.fc_revision || 1, versions: r.fc_versiones || [],
    tanksExecutedByBlock: r.fc_ejecucion?.checks || {}, executionPercent: r.fc_ejecucion?.percent ?? 100
  };
}

function mapMovementToDb(m, validSkuIds, validOrderIds) {
  return {
    id: m.id,
    tipo: m.type,
    sku_id: validSkuIds.has(m.skuId) ? m.skuId : null,
    delta: Number(m.delta) || 0,
    fecha: m.date || TODAY_ISO_DATE,
    referencia: m.ref || '',
    motivo: m.reason || 'Movimiento de bodega',
    responsable: m.responsible || RESPONSIBLE_AGRONOMIST,
    orden_id: m.orderId && validOrderIds.has(m.orderId) ? m.orderId : null,
    anula_a: m.reversalOf || null,
    anulado_por: m.reversedBy || null
  };
}

function mapDbToMovement(r) {
  return {
    id: r.id,
    type: r.tipo,
    skuId: r.sku_id,
    delta: Number(r.delta) || 0,
    date: r.fecha || TODAY_ISO_DATE,
    ref: r.referencia || '',
    reason: r.motivo || '',
    responsible: r.responsable || RESPONSIBLE_AGRONOMIST,
    orderId: r.orden_id || null,
    reversalOf: r.anula_a || null,
    reversedBy: r.anulado_por || null
  };
}

// ============================================================================
// CONSTANTES BASE, CATÁLOGOS INICIALES Y DATOS SEMILLA DE ROSAS
// ============================================================================

const STORAGE_KEY = 'fitocontrol_pwa_v6_prod';
const AUTH_SESSION_KEY = 'fitocontrol_auth_session_v1';
const VALID_USERNAME = 'JDAZA';
const VALID_PASSWORD = 'JDAZA2027*';
const DEFAULT_FARM_NAME = 'FINCA WAYUU EL FUTURO';
const TODAY_ISO_DATE = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const RESPONSIBLE_AGRONOMIST = 'Jhon Daza';

const INITIAL_LISTS = {
  statuses: [
    { id: 'ST-1', name: 'PENDIENTE', active: true, locked: true },
    { id: 'ST-2', name: 'POSPUESTA', active: true, locked: true },
    { id: 'ST-3', name: 'ATENDIDA', active: true, locked: true },
    { id: 'ST-4', name: 'CANCELADA', active: true, locked: true }
  ],
  implements: [
    { id: 'IMP-1', name: 'AGUILON 7 SLS ENFRENTADO', active: true },
    { id: 'IMP-2', name: 'AGUILON 7 SLS', active: true },
    { id: 'IMP-3', name: 'LANZA EN DUCHA ENCIMA DE FLOR', active: true },
    { id: 'IMP-4', name: 'FLAUTA DE LAVADO', active: true },
    { id: 'IMP-5', name: 'DRENCH A SUELO', active: true },
    { id: 'IMP-6', name: 'HIDROLAVADORA', active: true }
  ],
  forms: [
    { id: 'FRM-1', name: 'EN DUCHA', active: true },
    { id: 'FRM-2', name: 'ENFRENTADO', active: true },
    { id: 'FRM-3', name: 'ENCIMA DE FLOR', active: true },
    { id: 'FRM-4', name: 'PLANTA COMPLETA', active: true },
    { id: 'FRM-5', name: 'DIRIGIDO A LA CORONA', active: true },
    { id: 'FRM-6', name: 'PLANTA COMPLETA ENFRENTADO', active: true }
  ],
  crews: [
    { id: 'CRW-1', name: 'CUADRILLA 1', active: true },
    { id: 'CRW-2', name: 'CUADRILLA 2', active: true },
    { id: 'CRW-3', name: 'CUADRILLA 3', active: true }
  ],
  blocks: [
    { id: 'BLK-4B', code: '4B', bays: '2 A LA 10', beds: 80, defaultLitersPerBed: 12, defaultTankCap: 480, active: true },
    { id: 'BLK-6', code: '6', bays: '1 A LA 8-16-17-18', beds: 120, defaultLitersPerBed: 12, defaultTankCap: 720, active: true },
    { id: 'BLK-10', code: '10', bays: '1 A LA 14', beds: 178, defaultLitersPerBed: 30, defaultTankCap: 1780, active: true },
    { id: 'BLK-20', code: '20', bays: '4 A LA 7-13-14-18-19', beds: 80, defaultLitersPerBed: 15, defaultTankCap: 600, active: true },
    { id: 'BLK-21', code: '21', bays: '17 A LA 11', beds: 80, defaultLitersPerBed: 30, defaultTankCap: 800, active: true },
    { id: 'BLK-23', code: '23', bays: '1 A LA 10', beds: 80, defaultLitersPerBed: 7, defaultTankCap: 560, active: true },
    { id: 'BLK-24', code: '24', bays: '1 A LA 6', beds: 48, defaultLitersPerBed: 16, defaultTankCap: 768, active: true },
    { id: 'BLK-32', code: '32', bays: '1 A LA 16', beds: 160, defaultLitersPerBed: 15, defaultTankCap: 800, active: true }
  ]
};

const INITIAL_SKUS = [
  {
    id: 'SKU-NEM',
    CULTIVO: 'ROSA',
    COD: 'PROD-0397',
    BLANCO_BIOLOGICO: 'TRIPS',
    INGREDIENTE_ACTIVO: 'Nematodo Entomopatógeno (Steinernema sp.)',
    NOMBRE_PRODUCTO: 'Nemaguard',
    GRUPO_QUIMICO: 'Biológico',
    MOVIMIENTO_EN_PLANTA: 'Contacto / Suelo',
    VIA_DE_INGRESO: 'Oral / Cuticular',
    MECANISMO_ACCION: 'Parasitismo entomopatógeno',
    MODO_DE_ACCION: 'Biocontrolador',
    TIPO: 'Bioinsecticida',
    DOSIS_CC_O_GR_X_LITRO: 1.5,
    COSTO_DOSIS: 1.2,
    CATEGORIA: 'NA',
    IRES_REENTRADA: 4,
    PRESENTACION: 'Bandeja 250M',
    CASA_COMERCIAL: 'Koppert',
    REGISTRO_ICA: 'NA',
    UM: 'gr',
    STOCK_MINIMO: 3000,
    ACTIVO: true
  },
  {
    id: 'SKU-DIP',
    CULTIVO: 'ROSA',
    COD: 'PROD-0112',
    BLANCO_BIOLOGICO: 'FUNGUSNAT',
    INGREDIENTE_ACTIVO: 'Bacillus thuringiensis var. kurstaki',
    NOMBRE_PRODUCTO: 'Dipel WG',
    GRUPO_QUIMICO: 'IRAC 11A',
    MOVIMIENTO_EN_PLANTA: 'Contacto',
    VIA_DE_INGRESO: 'Ingestión',
    MECANISMO_ACCION: 'Disrupción membrana intestinal',
    MODO_DE_ACCION: 'Biológico',
    TIPO: 'Insecticida',
    DOSIS_CC_O_GR_X_LITRO: 0.8,
    COSTO_DOSIS: 0.14,
    CATEGORIA: 'IV',
    IRES_REENTRADA: 4,
    PRESENTACION: 'Bolsa 500 g',
    CASA_COMERCIAL: 'Valent BioSciences',
    REGISTRO_ICA: 'ICA-2810',
    UM: 'gr',
    STOCK_MINIMO: 2500,
    ACTIVO: true
  },
  {
    id: 'SKU-MAI',
    CULTIVO: 'ROSA',
    COD: 'PROD-0204',
    BLANCO_BIOLOGICO: 'TRIPS',
    INGREDIENTE_ACTIVO: 'Pymetrozine + Cyantraniliprole',
    NOMBRE_PRODUCTO: 'Mainspring Flora WG',
    GRUPO_QUIMICO: 'IRAC 9B + 28',
    MOVIMIENTO_EN_PLANTA: 'Translaminar',
    VIA_DE_INGRESO: 'Ingestión / Contacto',
    MECANISMO_ACCION: 'Modulador cordotonal / Rianodina',
    MODO_DE_ACCION: 'Sistémico local',
    TIPO: 'Insecticida',
    DOSIS_CC_O_GR_X_LITRO: 0.5,
    COSTO_DOSIS: 0.42,
    CATEGORIA: 'III',
    IRES_REENTRADA: 12,
    PRESENTACION: 'Frasco 250 g',
    CASA_COMERCIAL: 'Syngenta',
    REGISTRO_ICA: 'ICA-5519',
    UM: 'gr',
    STOCK_MINIMO: 2000,
    ACTIVO: true
  },
  {
    id: 'SKU-MIS',
    CULTIVO: 'ROSA',
    COD: 'PROD-0289',
    BLANCO_BIOLOGICO: 'FOL-TRIPS',
    INGREDIENTE_ACTIVO: 'Potasio + Silicio',
    NOMBRE_PRODUCTO: 'Misil K',
    GRUPO_QUIMICO: 'Silicato',
    MOVIMIENTO_EN_PLANTA: 'Foliar',
    VIA_DE_INGRESO: 'Cuticular',
    MECANISMO_ACCION: 'Refuerzo pared celular',
    MODO_DE_ACCION: 'Nutrición / Coadyuvante',
    TIPO: 'Fertilizante',
    DOSIS_CC_O_GR_X_LITRO: 0.35,
    COSTO_DOSIS: 0.06,
    CATEGORIA: 'NA',
    IRES_REENTRADA: 0,
    PRESENTACION: 'Garrafa 4 L',
    CASA_COMERCIAL: 'Cosmoagro',
    REGISTRO_ICA: 'ICA-7102',
    UM: 'cc',
    STOCK_MINIMO: 4000,
    ACTIVO: true
  },
  {
    id: 'SKU-OBE',
    CULTIVO: 'ROSA',
    COD: 'PROD-0315',
    BLANCO_BIOLOGICO: 'AC',
    INGREDIENTE_ACTIVO: 'Spiromesifen',
    NOMBRE_PRODUCTO: 'Oberon SC 240',
    GRUPO_QUIMICO: 'IRAC 23',
    MOVIMIENTO_EN_PLANTA: 'Translaminar',
    VIA_DE_INGRESO: 'Contacto / Ingestión',
    MECANISMO_ACCION: 'Inhibidor síntesis lípidos',
    MODO_DE_ACCION: 'Acaricida',
    TIPO: 'Acaricida',
    DOSIS_CC_O_GR_X_LITRO: 0.3,
    COSTO_DOSIS: 0.25,
    CATEGORIA: 'III',
    IRES_REENTRADA: 12,
    PRESENTACION: 'Envase 1000 cc',
    CASA_COMERCIAL: 'Bayer',
    REGISTRO_ICA: 'ICA-3104',
    UM: 'cc',
    STOCK_MINIMO: 2500,
    ACTIVO: true
  },
  {
    id: 'SKU-MFR',
    CULTIVO: 'ROSA',
    COD: 'PROD-0041',
    BLANCO_BIOLOGICO: 'FOL',
    INGREDIENTE_ACTIVO: 'Alquil alcohol poli glicol éter + Ácido Cítrico',
    NOMBRE_PRODUCTO: 'MF Redux',
    GRUPO_QUIMICO: 'Surfactante',
    MOVIMIENTO_EN_PLANTA: 'Adherente',
    VIA_DE_INGRESO: 'Superficial',
    MECANISMO_ACCION: 'Reducción tensión superficial y pH',
    MODO_DE_ACCION: 'Coadyuvante',
    TIPO: 'Regulador pH',
    DOSIS_CC_O_GR_X_LITRO: 0.5,
    COSTO_DOSIS: 0.04,
    CATEGORIA: 'NC',
    IRES_REENTRADA: 0,
    PRESENTACION: 'Caneca 20 L',
    CASA_COMERCIAL: 'Agroquímicos Local',
    REGISTRO_ICA: 'ICA-4821',
    UM: 'cc',
    STOCK_MINIMO: 6000,
    ACTIVO: true
  },
  {
    id: 'SKU-SER',
    CULTIVO: 'ROSA',
    COD: 'PROD-0148',
    BLANCO_BIOLOGICO: 'MV',
    INGREDIENTE_ACTIVO: 'Bacillus subtilis cepa QST 713',
    NOMBRE_PRODUCTO: 'Serenade 1.34 SC',
    GRUPO_QUIMICO: 'FRAC BM02',
    MOVIMIENTO_EN_PLANTA: 'Protectante',
    VIA_DE_INGRESO: 'Contacto foliar',
    MECANISMO_ACCION: 'Lipopéptidos antifúngicos',
    MODO_DE_ACCION: 'Biofungicida',
    TIPO: 'Fungicida',
    DOSIS_CC_O_GR_X_LITRO: 1.0,
    COSTO_DOSIS: 0.18,
    CATEGORIA: 'NC',
    IRES_REENTRADA: 4,
    PRESENTACION: 'Garrafa 4 L',
    CASA_COMERCIAL: 'Bayer',
    REGISTRO_ICA: 'ICA-4410',
    UM: 'cc',
    STOCK_MINIMO: 5000,
    ACTIVO: true
  },
  {
    id: 'SKU-BRI',
    CULTIVO: 'ROSA',
    COD: 'PROD-0192',
    BLANCO_BIOLOGICO: 'AC-TR',
    INGREDIENTE_ACTIVO: 'Bifentrina',
    NOMBRE_PRODUCTO: 'Brigada 100 EC',
    GRUPO_QUIMICO: 'IRAC 3A (Piretroide)',
    MOVIMIENTO_EN_PLANTA: 'Contacto',
    VIA_DE_INGRESO: 'Contacto / Ingestión',
    MECANISMO_ACCION: 'Modulador canales de sodio',
    MODO_DE_ACCION: 'Choque nervioso',
    TIPO: 'Insecticida / Acaricida',
    DOSIS_CC_O_GR_X_LITRO: 1.0,
    COSTO_DOSIS: 0.22,
    CATEGORIA: 'II',
    IRES_REENTRADA: 24,
    PRESENTACION: 'Litro 1000 cc',
    CASA_COMERCIAL: 'FMC',
    REGISTRO_ICA: 'ICA-2998',
    UM: 'cc',
    STOCK_MINIMO: 3000,
    ACTIVO: true
  },
  {
    id: 'SKU-CAP',
    CULTIVO: 'ROSA',
    COD: 'PROD-0255',
    BLANCO_BIOLOGICO: 'AC-TR',
    INGREDIENTE_ACTIVO: 'Extracto de Ajo - Ají',
    NOMBRE_PRODUCTO: 'Capsialil',
    GRUPO_QUIMICO: 'Botánico',
    MOVIMIENTO_EN_PLANTA: 'Repelente / Contacto',
    VIA_DE_INGRESO: 'Cuticular / Espiráculos',
    MECANISMO_ACCION: 'Irritación y repelencia',
    MODO_DE_ACCION: 'Botánico',
    TIPO: 'Biorracional',
    DOSIS_CC_O_GR_X_LITRO: 0.3,
    COSTO_DOSIS: 0.09,
    CATEGORIA: 'NA',
    IRES_REENTRADA: 4,
    PRESENTACION: 'Litro 1000 cc',
    CASA_COMERCIAL: 'Ecoflora',
    REGISTRO_ICA: 'ICA-3911',
    UM: 'cc',
    STOCK_MINIMO: 2000,
    ACTIVO: true
  }
];

const INITIAL_ORDERS = [
  {
    id: 'OT-0001',
    crew: 'CUADRILLA 1',
    status: 'ATENDIDA',
    planningDate: '2026-12-18',
    applicationDate: '2026-12-21',
    responsible: RESPONSIBLE_AGRONOMIST,
    observations: 'Aplicación matutina en bloques 4B y 6 según programa semanal.',
    executedAt: '2026-12-22T09:00:00-05:00',
    executionPercent: 100,
    tanksExecutedByBlock: {},
    blocks: [
      {
        id: 'B-101',
        block: '4B',
        bays: '2 A LA 10',
        beds: 80,
        implement: 'AGUILON 7 SLS',
        applicationForm: 'PLANTA COMPLETA',
        litersPerBed: 12,
        tankCapacity: 480,
        items: [
          { skuId: 'SKU-MFR', doseOverride: 0.5 },
          { skuId: 'SKU-SER', doseOverride: 1.0 },
          { skuId: 'SKU-BRI', doseOverride: 1.0 },
          { skuId: 'SKU-CAP', doseOverride: 0.3 }
        ]
      },
      {
        id: 'B-102',
        block: '6',
        bays: '1 A LA 8-16-17-18',
        beds: 120,
        implement: 'AGUILON 7 SLS',
        applicationForm: 'PLANTA COMPLETA',
        litersPerBed: 12,
        tankCapacity: 720,
        items: [
          { skuId: 'SKU-MFR', doseOverride: 0.5 },
          { skuId: 'SKU-SER', doseOverride: 1.0 },
          { skuId: 'SKU-BRI', doseOverride: 1.0 },
          { skuId: 'SKU-CAP', doseOverride: 0.3 }
        ]
      }
    ]
  },
  {
    id: 'OT-0002',
    crew: 'CUADRILLA 2',
    status: 'ATENDIDA',
    planningDate: '2026-12-18',
    applicationDate: '2026-12-22',
    responsible: RESPONSIBLE_AGRONOMIST,
    observations: 'Foco de ácaros controlado sin novedad.',
    executedAt: '2026-12-22T14:30:00-05:00',
    executionPercent: 100,
    tanksExecutedByBlock: {},
    blocks: [
      {
        id: 'B-201',
        block: '20',
        bays: '4 A LA 7-13-14-18-19',
        beds: 80,
        implement: 'AGUILON 7 SLS',
        applicationForm: 'PLANTA COMPLETA',
        litersPerBed: 15,
        tankCapacity: 600,
        items: [
          { skuId: 'SKU-MFR', doseOverride: 0.5 },
          { skuId: 'SKU-OBE', doseOverride: 0.3 }
        ]
      }
    ]
  },
  {
    id: 'OT-0003',
    crew: 'CUADRILLA 1',
    status: 'PENDIENTE',
    planningDate: '2026-12-18',
    applicationDate: '2026-12-23',
    responsible: RESPONSIBLE_AGRONOMIST,
    observations: 'Verificar presión en boquillas enfrentadas.',
    executedAt: null,
    executionPercent: 100,
    tanksExecutedByBlock: {},
    blocks: [
      {
        id: 'B-301',
        block: '32',
        bays: '1 A LA 16',
        beds: 160,
        implement: 'AGUILON 7 SLS ENFRENTADO',
        applicationForm: 'ENFRENTADO',
        litersPerBed: 15,
        tankCapacity: 800,
        items: [
          { skuId: 'SKU-MFR', doseOverride: 0.5 },
          { skuId: 'SKU-MAI', doseOverride: 0.5 },
          { skuId: 'SKU-MIS', doseOverride: 0.35 }
        ]
      }
    ]
  },
  {
    id: 'OT-0004',
    crew: 'CUADRILLA 3',
    status: 'POSPUESTA',
    planningDate: '2026-12-18',
    applicationDate: '2026-12-24',
    responsible: RESPONSIBLE_AGRONOMIST,
    observations: 'Pospuesta del martes al jueves por cosecha pico.',
    executedAt: null,
    executionPercent: 100,
    tanksExecutedByBlock: {},
    blocks: [
      {
        id: 'B-401',
        block: '23',
        bays: '1 A LA 10',
        beds: 80,
        implement: 'LANZA EN DUCHA ENCIMA DE FLOR',
        applicationForm: 'ENCIMA DE FLOR',
        litersPerBed: 7,
        tankCapacity: 560,
        items: [
          { skuId: 'SKU-MFR', doseOverride: 0.5 },
          { skuId: 'SKU-DIP', doseOverride: 0.8 },
          { skuId: 'SKU-CAP', doseOverride: 0.3 }
        ]
      }
    ]
  }
];

const INITIAL_MOVEMENTS = [
  { id: 'MOV-0001', type: 'ENTRADA', skuId: 'SKU-MFR', delta: 20000, date: '2026-12-15', ref: 'FAC-8810', reason: 'Compra inicial caneca 20L', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0002', type: 'ENTRADA', skuId: 'SKU-SER', delta: 12000, date: '2026-12-15', ref: 'FAC-8810', reason: 'Ingreso garrafas Serenade', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0003', type: 'ENTRADA', skuId: 'SKU-BRI', delta: 8000, date: '2026-12-15', ref: 'FAC-8811', reason: 'Compra Brigada 100 EC', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0004', type: 'ENTRADA', skuId: 'SKU-CAP', delta: 6000, date: '2026-12-15', ref: 'FAC-8811', reason: 'Compra Capsialil', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0005', type: 'ENTRADA', skuId: 'SKU-OBE', delta: 6000, date: '2026-12-16', ref: 'FAC-8825', reason: 'Ingreso Oberon SC 240', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0006', type: 'ENTRADA', skuId: 'SKU-MAI', delta: 4500, date: '2026-12-16', ref: 'FAC-8829', reason: 'Ingreso Mainspring Flora WG', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0007', type: 'ENTRADA', skuId: 'SKU-MIS', delta: 12000, date: '2026-12-16', ref: 'FAC-8830', reason: 'Ingreso Misil K', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0008', type: 'ENTRADA', skuId: 'SKU-DIP', delta: 5000, date: '2026-12-17', ref: 'FAC-8835', reason: 'Ingreso Dipel WG', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0009', type: 'ENTRADA', skuId: 'SKU-NEM', delta: 6000, date: '2026-12-17', ref: 'FAC-8840', reason: 'Ingreso Nemaguard', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null },
  { id: 'MOV-0010', type: 'SALIDA_OT', skuId: 'SKU-MFR', delta: -1200, date: '2026-12-22', ref: 'OT-0001', reason: 'Salida confirmada OT-0001 (100%)', responsible: RESPONSIBLE_AGRONOMIST, orderId: 'OT-0001', reversalOf: null, reversedBy: null },
  { id: 'MOV-0011', type: 'SALIDA_OT', skuId: 'SKU-SER', delta: -2400, date: '2026-12-22', ref: 'OT-0001', reason: 'Salida confirmada OT-0001 (100%)', responsible: RESPONSIBLE_AGRONOMIST, orderId: 'OT-0001', reversalOf: null, reversedBy: null },
  { id: 'MOV-0012', type: 'SALIDA_OT', skuId: 'SKU-BRI', delta: -2400, date: '2026-12-22', ref: 'OT-0001', reason: 'Salida confirmada OT-0001 (100%)', responsible: RESPONSIBLE_AGRONOMIST, orderId: 'OT-0001', reversalOf: null, reversedBy: null },
  { id: 'MOV-0013', type: 'SALIDA_OT', skuId: 'SKU-CAP', delta: -720, date: '2026-12-22', ref: 'OT-0001', reason: 'Salida confirmada OT-0001 (100%)', responsible: RESPONSIBLE_AGRONOMIST, orderId: 'OT-0001', reversalOf: null, reversedBy: null },
  { id: 'MOV-0014', type: 'SALIDA_OT', skuId: 'SKU-MFR', delta: -600, date: '2026-12-22', ref: 'OT-0002', reason: 'Salida confirmada OT-0002 (100%)', responsible: RESPONSIBLE_AGRONOMIST, orderId: 'OT-0002', reversalOf: null, reversedBy: null },
  { id: 'MOV-0015', type: 'SALIDA_OT', skuId: 'SKU-OBE', delta: -360, date: '2026-12-22', ref: 'OT-0002', reason: 'Salida confirmada OT-0002 (100%)', responsible: RESPONSIBLE_AGRONOMIST, orderId: 'OT-0002', reversalOf: null, reversedBy: null },
  { id: 'MOV-0016', type: 'AJUSTE', skuId: 'SKU-MFR', delta: -150, date: '2026-12-22', ref: 'CONTEO-52', reason: 'Merma por purga de manguera', responsible: RESPONSIBLE_AGRONOMIST, orderId: null, reversalOf: null, reversedBy: null }
];

const SUPABASE_SQL_SCHEMA = `-- Esquema PostgreSQL / Supabase - FitoControl
create table if not exists skus (
  id text primary key,
  cultivo text default 'ROSA',
  cod text unique not null,
  blanco_biologico text,
  ingrediente_activo text,
  nombre_producto text not null,
  grupo_quimico text,
  movimiento_en_planta text,
  via_de_ingreso text,
  mecanismo_accion text,
  modo_de_accion text,
  tipo text,
  dosis_por_litro numeric not null default 0,
  costo_dosis numeric default 0,
  categoria text,
  ires_reentrada_horas numeric default 0,
  presentacion text,
  casa_comercial text,
  registro_ica text,
  um text check (um in ('cc', 'gr')) default 'cc',
  stock_minimo numeric default 0,
  activo boolean default true
);

create table if not exists ordenes_trabajo (
  id text primary key,
  cuadrilla text not null,
  estado text not null default 'PENDIENTE',
  fecha_programacion date not null,
  fecha_aplicacion date not null,
  responsable text not null default 'Jhon Daza',
  observaciones text,
  ejecutada_en timestamptz,
  bloques jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists kardex_movimientos (
  id text primary key,
  tipo text check (tipo in ('ENTRADA', 'SALIDA_OT', 'AJUSTE', 'CONTRA_ASIENTO')) not null,
  sku_id text references skus(id),
  delta numeric not null,
  fecha date not null,
  referencia text,
  motivo text not null,
  responsable text not null default 'Jhon Daza',
  orden_id text references ordenes_trabajo(id),
  anula_a text,
  anulado_por text,
  created_at timestamptz default now()
);`;

// ============================================================================
// FUNCIONES DE CÁLCULO AGRONÓMICO, 3 TANQUES (REMANENTE EN T3) Y CONSOLIDACIÓN
// ============================================================================

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function getIsoDateMeta(dateStr) {
  if (!dateStr) return { year: '—', week: '—', dayName: '—' };
  const parts = dateStr.split('-').map(Number);
  const y = parts[0] || 2026;
  const m = parts[1] || 1;
  const d = parts[2] || 1;
  const utc = new Date(Date.UTC(y, m - 1, d));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  const days = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
  const local = new Date(y, m - 1, d);
  return {
    year: utc.getUTCFullYear(),
    week,
    dayName: days[local.getDay()] || 'LUNES'
  };
}

function getNextOtCode(orders) {
  const max = orders.reduce((acc, o) => {
    const m = String(o.id || '').match(/(\d+)$/);
    return Math.max(acc, m ? Number(m[1]) : 0);
  }, 0);
  return `OT-${String(max + 1).padStart(4, '0')}`;
}

function getNextMovCode(movements, offset = 1) {
  const max = movements.reduce((acc, m) => {
    const match = String(m.id || '').match(/(\d+)$/);
    return Math.max(acc, match ? Number(match[1]) : 0);
  }, 0);
  return `MOV-${String(max + offset).padStart(4, '0')}`;
}

/**
 * Reparte el volumen total de agua en 3 tanques fijos:
 * - Tanque 1: hasta rawCap
 * - Tanque 2: hasta rawCap (si queda agua)
 * - Tanque 3: absorbe el remanente restante (incluso si supera rawCap)
 */
function splitWaterIntoThreeTanks(totalWater, rawCap) {
  const total = Math.max(0, round2(totalWater));
  const cap = Math.max(1, Number(rawCap) || 600);
  if (total === 0) return [0, 0, 0];

  const t1 = Math.min(total, cap);
  const remAfter1 = Math.max(0, round2(total - t1));
  const t2 = remAfter1 > 0 ? Math.min(remAfter1, cap) : 0;
  const t3 = Math.max(0, round2(total - t1 - t2));

  return [round2(t1), round2(t2), round2(t3)];
}

function computeBlockMatrix(blockItem, skuMap) {
  const beds = Math.max(0, Number(blockItem.beds) || 0);
  const volPerBed = Math.max(0, Number(blockItem.litersPerBed) || 0);
  const totalWater = round2(beds * volPerBed);
  const rawCap = Math.max(1, Number(blockItem.tankCapacity) || 600);
  const [tank1Water, tank2Water, tank3Water] = splitWaterIntoThreeTanks(totalWater, rawCap);
  const activeTanksCount = (tank1Water > 0 ? 1 : 0) + (tank2Water > 0 ? 1 : 0) + (tank3Water > 0 ? 1 : 0);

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
      // Si existe una pesada manual guardada, se respeta; de lo contrario se calcula por defecto.
      const qtyTank1 = it.qtyTank1Manual !== undefined && it.qtyTank1Manual !== null && it.qtyTank1Manual !== ''
        ? Math.max(0, Number(it.qtyTank1Manual) || 0)
        : round2(tank1Water * dose);
      const qtyTank2 = it.qtyTank2Manual !== undefined && it.qtyTank2Manual !== null && it.qtyTank2Manual !== ''
        ? Math.max(0, Number(it.qtyTank2Manual) || 0)
        : round2(tank2Water * dose);
      const qtyTank3 = it.qtyTank3Manual !== undefined && it.qtyTank3Manual !== null && it.qtyTank3Manual !== ''
        ? Math.max(0, Number(it.qtyTank3Manual) || 0)
        : round2(tank3Water * dose);
      const totalQty = round2(qtyTank1 + qtyTank2 + qtyTank3);
      return {
        ...it,
        sku,
        dose,
        qtyTank1,
        qtyTank2,
        qtyTank3,
        totalQty
      };
    });

  const combinedTarget = Array.from(targetsSet).join('-') || '—';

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

function computeOrderMatrix(order, skuMap) {
  const meta = getIsoDateMeta(order.applicationDate);
  const blocks = (order.blocks || []).map((b) => computeBlockMatrix(b, skuMap));
  const totalWaterAllBlocks = round2(blocks.reduce((acc, b) => acc + b.totalWater, 0));
  const totalBedsAllBlocks = blocks.reduce((acc, b) => acc + b.beds, 0);

  // Requerimientos separados por bloque (sin agrupar bloques en una sola fila)
  const requirementsByBlock = [];
  blocks.forEach((b) => {
    b.computedItems.forEach((it, idx) => {
      if (!it.skuId) return;
      requirementsByBlock.push({
        key: `${b.id}::${it.skuId}::${idx}`,
        blockId: b.id,
        blockCode: b.block || '—',
        skuId: it.skuId,
        sku: it.sku,
        totalQty: it.totalQty
      });
    });
  });

  // Consolidado por SKU (útil para inventario / tableros)
  const reqMap = {};
  requirementsByBlock.forEach((r) => {
    if (!reqMap[r.skuId]) {
      reqMap[r.skuId] = {
        skuId: r.skuId,
        sku: r.sku,
        totalQty: 0,
        blocksUsed: []
      };
    }
    reqMap[r.skuId].totalQty = round2(reqMap[r.skuId].totalQty + r.totalQty);
    if (!reqMap[r.skuId].blocksUsed.includes(r.blockCode)) {
      reqMap[r.skuId].blocksUsed.push(r.blockCode);
    }
  });

  return {
    meta,
    blocks,
    totalWaterAllBlocks,
    totalBedsAllBlocks,
    requirementsByBlock,
    requirements: Object.values(reqMap)
  };
}

/**
 * Calcula la fracción real ejecutada (0 a 1) a partir del checklist de tanques por bloque.
 * Si la OT es histórica o no tiene checks marcados, asume 100% (1).
 */
function computeOrderExecutionRatio(order, computedMatrix) {
  const checksMap = order?.tanksExecutedByBlock || {};
  const keys = Object.keys(checksMap);
  if (keys.length === 0) {
    const savedPct = Number(order?.executionPercent);
    if (Number.isFinite(savedPct) && savedPct >= 0 && savedPct <= 100) {
      return round2(savedPct / 100);
    }
    return 1;
  }

  let totalWater = 0;
  let executedWater = 0;

  (computedMatrix?.blocks || []).forEach((b) => {
    const blockChecks = checksMap[b.id] || [true, true, true];
    const tankWaters = [b.tank1Water, b.tank2Water, b.tank3Water];
    tankWaters.forEach((w, idx) => {
      if (w > 0) {
        totalWater = round2(totalWater + w);
        if (blockChecks[idx] !== false) {
          executedWater = round2(executedWater + w);
        }
      }
    });
  });

  if (totalWater <= 0) return 1;
  return round2(executedWater / totalWater);
}

function createBlankDraftBlock(index = 1) {
  return {
    id: `BLK-DRAFT-${Date.now()}-${index}`,
    block: '',
    bays: '',
    beds: '',
    implement: '',
    applicationForm: '',
    litersPerBed: '',
    tankCapacity: 600,
    items: [{ skuId: '', doseOverride: '' }]
  };
}

function createBlankDraftOrder() {
  return {
    planningDate: TODAY_ISO_DATE,
    applicationDate: '',
    crewPreview: '',
    responsible: RESPONSIBLE_AGRONOMIST,
    observations: '',
    blocks: [createBlankDraftBlock(1)]
  };
}

function emptySkuTemplate() {
  return {
    id: `SKU-${Date.now().toString().slice(-5)}`,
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
    GRUPO_RESISTENCIA: '',
    TIPO: '',
    DOSIS_CC_O_GR_X_LITRO: 0.5,
    COSTO_DOSIS: 0,
    CATEGORIA: 'III',
    IRES_REENTRADA: 4,
    PRESENTACION: '',
    CASA_COMERCIAL: '',
    REGISTRO_ICA: '',
    UM: 'cc',
    STOCK_MINIMO: 2000,
    ACTIVO: true
  };
}

// ============================================================================
// SUBCOMPONENTES REUTILIZABLES: INSUMOS POR BLOQUE Y PLANILLA DE 3 TANQUES
// ============================================================================

const fcFmt = n => (Number(n)||0).toLocaleString('es-CO');
const fcSearch = (v) => String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const fcStockState = (saldo,min) => saldo<0?'Negativo':saldo===0?'Agotado':saldo<=Number(min||0)?'Stock bajo':'Disponible';
const fcColor = state => state==='Disponible'?'text-emerald-700':state==='Stock bajo'?'text-amber-700':'text-rose-700';
const fcReserved = o => o && !['ATENDIDA','CANCELADA'].includes(o.status);
const fcNet = (moves,id) => {
  const net={};
  moves.filter(m=>m.orderId===id).forEach(m=>{if(m.skuId)net[m.skuId]=round2((net[m.skuId]||0)+Number(m.delta||0));});
  return net;
};
function fcDesired(order,skuMap){
  const result={};
  if(order.status!=='ATENDIDA')return result;
  const comp=computeOrderMatrix(order,skuMap);
  // Preserve legacy proportional calculation when no checklist exists; otherwise use actual weighed quantities per checked water tank.
  const checks=order.tanksExecutedByBlock||{};
  if(!Object.keys(checks).length){
    const ratio=computeOrderExecutionRatio(order,comp);
    comp.requirements.forEach(r=>{result[r.skuId]=-round2(r.totalQty*ratio);});
  }else comp.blocks.forEach(b=>b.computedItems.forEach(it=>{
    const c=checks[b.id]||[true,true,true];
    const qty=[it.qtyTank1,it.qtyTank2,it.qtyTank3].reduce((sum,q,i)=>sum+(c[i]!==false?q:0),0);
    result[it.skuId]=round2((result[it.skuId]||0)-qty);
  }));
  return result;
}
function fcSnapshot(order,skuMap,farm){
  const {versions, ...plain}=order;
  return {revision:order.revision||1, savedAt:new Date().toISOString(), order:plain, computed:computeOrderMatrix(plain,skuMap), farm};
}
function fcProjection(inventory, original, proposed, skuMap, movements){
  const out={};
  const oldReq=Object.fromEntries((original&&fcReserved(original)?computeOrderMatrix(original,skuMap).requirements:[]).map(r=>[r.skuId,r.totalQty]));
  const oldNet=original?fcNet(movements,original.id):{};
  const newNet=fcDesired(proposed,skuMap);
  Object.entries(inventory).forEach(([id,row])=>{
    // Undo only this OT's existing reservation or posted debit before applying the edited requirement.
    const base=round2(row.availableBalance+(oldReq[id]||0)-(oldNet[id]||0));
    out[id]={...row,availableBalance:base, requiredNet:newNet[id]||0};
  });
  return out;
}
function FcTotals({rows, inventory, title='Requerimientos totales de la OT', pendingOnly=false}){
  return <div className="bg-white border border-emerald-300 rounded-xl p-3 space-y-2">
    <h3 className="font-bold text-sm">{title}</h3>
    <div style={{maxHeight:440,overflow:'auto'}}><table className="w-full text-xs text-center"><thead className="sticky top-0 bg-slate-100 z-10"><tr>{['Código','Producto','Requerido','Disponible','Saldo proyectado','Estado'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>
    {rows.map(r=>{const inv=inventory[r.skuId];const base=inv?.availableBalance??0;const saldo=round2(base-(pendingOnly?(r.pending||0):r.totalQty));const state=fcStockState(saldo,r.sku?.STOCK_MINIMO);
      return <tr key={r.skuId} className="border-t" style={{height:40}}><td>{r.sku?.COD||r.skuId}</td><td>{r.sku?.NOMBRE_PRODUCTO||r.skuId}</td><td>{fcFmt(r.totalQty)} {r.sku?.UM}</td><td>{fcFmt(base)}</td><td className={fcColor(state)}>{fcFmt(saldo)}</td><td className={fcColor(state)}>{state==='Negativo'?'Aviso: insuficiente':state}</td></tr>})}
    </tbody></table></div>
    {!rows.length&&<p className="text-xs text-slate-500">Sin productos para mostrar.</p>}
    {rows.some(r=>fcStockState(round2((inventory[r.skuId]?.availableBalance||0)-(pendingOnly?(r.pending||0):r.totalQty)),r.sku?.STOCK_MINIMO)!=='Disponible')&&<p role="alert" className="text-xs bg-amber-100 text-amber-900 p-2 rounded">Revisar inventario: hay productos con saldo bajo, agotado o insuficiente. El aviso no bloquea la operación.</p>}
  </div>
}
function FcDashboard({orders,skuMap,inventory,byOrder=false}){
 const [from,setFrom]=useState(''),[to,setTo]=useState(''),[status,setStatus]=useState('ALL'),[q,setQ]=useState('');
 const quick=(type)=>{const now=new Date(TODAY_ISO_DATE+'T12:00:00');const start=new Date(now),end=new Date(now);if(type==='week'){start.setDate(now.getDate()-((now.getDay()+6)%7));end.setDate(start.getDate()+6);}if(type==='month'){start.setDate(1);end.setMonth(now.getMonth()+1,0);}const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');setFrom(type==='all'?'':fmt(start));setTo(type==='all'?'':fmt(end));};
 const selected=orders.filter(o=>o.status!=='CANCELADA'&&(status==='ALL'||o.status===status)&&(!from||o.applicationDate>=from)&&(!to||o.applicationDate<=to));
 const searchReq=r=>fcSearch([r.skuId,r.sku?.COD,r.sku?.NOMBRE_PRODUCTO,r.sku?.INGREDIENTE_ACTIVO].join(' ')).includes(fcSearch(q));
 const totals={};selected.forEach(o=>computeOrderMatrix(o,skuMap).requirements.forEach(r=>{if(!totals[r.skuId])totals[r.skuId]={...r,totalQty:0,pending:0,orderIds:[]};totals[r.skuId].orderIds.push(o.id);totals[r.skuId].totalQty=round2(totals[r.skuId].totalQty+r.totalQty);if(fcReserved(o))totals[r.skuId].pending=round2(totals[r.skuId].pending+r.totalQty);}));
 // Available balance already includes all pending reservations. Add back only reservations selected in this table.
 const baseline=Object.fromEntries(Object.entries(inventory).map(([id,row])=>[id,{...row,availableBalance:round2(row.availableBalance+(totals[id]?.pending||0))}]));
 return <div className="bg-white border rounded-xl p-4 space-y-3"><h2 className="font-bold">{byOrder?'Requerimientos por orden de trabajo':'Requerimientos por producto'}</h2>
 <div className="flex flex-wrap gap-2 text-xs items-end"><label>Desde<input className="block border rounded p-2" type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Hasta<input className="block border rounded p-2" type="date" value={to} onChange={e=>setTo(e.target.value)}/></label><label>Estado<select className="block border rounded p-2" value={status} onChange={e=>setStatus(e.target.value)}>{['ALL',...new Set(orders.filter(o=>o.status!=='CANCELADA').map(o=>o.status))].map(x=><option key={x} value={x}>{x==='ALL'?'Todas vigentes':x}</option>)}</select></label><input className="border rounded p-2" placeholder="Buscar producto u OT" value={q} onChange={e=>setQ(e.target.value)}/>{[['today','Hoy'],['week','Semana'],['month','Mes'],['all','Todas']].map(([k,l])=><button className="border rounded p-2" key={k} onClick={()=>quick(k)}>{l}</button>)}</div>
 {byOrder?<div style={{maxHeight:440,overflow:'auto'}}><table className="w-full text-xs"><thead className="sticky top-0 bg-slate-100"><tr>{['OT','Aplicación','Estado','Detalle'].map(k=><th key={k} className="p-2">{k}</th>)}</tr></thead><tbody>{selected.map(o=>{const rs=computeOrderMatrix(o,skuMap).requirements.filter(r=>fcSearch(o.id+' '+o.crew).includes(fcSearch(q))||searchReq(r));return rs.length?<tr key={o.id} className="border-t" style={{minHeight:40}}><td className="p-2">{o.id}</td><td>{o.applicationDate}</td><td>{o.status}</td><td><details><summary className="cursor-pointer">{rs.length} productos</summary>{rs.map(r=><div key={r.skuId} className="p-1">{r.sku?.COD} · {r.sku?.NOMBRE_PRODUCTO||r.skuId}: {fcFmt(r.totalQty)} {r.sku?.UM} {fcReserved(o)&&inventory[r.skuId]?.availableBalance<0&&<b className="text-rose-700"> · Aviso de faltante</b>}</div>)}</details></td></tr>:null})}</tbody></table></div>:<FcTotals rows={Object.values(totals).filter(r=>searchReq(r)||fcSearch(r.orderIds.join(' ')).includes(fcSearch(q)))} inventory={baseline} pendingOnly title="Consolidado · saldo considera solo compromisos pendientes"/>}
 <p className="text-xs text-slate-500">Fecha de aplicación · {selected.length} OT vigentes · solo consulta.</p></div>
}
function OrderRequirementsCard({
  requirementsByBlock,
  inventoryBySku,
  forPrint = false,
  agronomistName = RESPONSIBLE_AGRONOMIST, onPrint
}) {
  const running = {};
  if (!requirementsByBlock || requirementsByBlock.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-500">
        Sin insumos calculados en la orden actual.
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border ${forPrint?'fc-requirements-sheet':''} ${
        forPrint
          ? 'border-slate-800 bg-white p-3'
          : 'border-emerald-300 bg-white shadow-xs overflow-hidden'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 ${
          forPrint
            ? 'border-b border-slate-800 pb-1.5 mb-2'
            : 'bg-emerald-50/90 border-b border-emerald-200 px-4 py-2.5'
        }`}
      >
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-[#15803D]" />
          <span className="text-xs font-bold uppercase tracking-wide text-slate-900">
            {forPrint
              ? 'REQUERIMIENTO Y ENTREGA DE INSUMOS POR BLOQUE'
              : 'Requerimiento de Insumos por Bloque'}
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#15803D]">{requirementsByBlock.length} registro(s) {onPrint && <button className="border rounded p-1 ml-2" onClick={onPrint}>Abrir / imprimir PDF</button>}</span>
      </div>

      <div style={forPrint?{}:{maxHeight:440,overflow:'auto'}}>
        <table className="w-full text-xs text-left border-collapse">
          <thead className={forPrint?'':'sticky top-0 z-10 bg-slate-50'}>
            <tr
              className={
                forPrint
                  ? 'border-b border-slate-700 text-[10px] uppercase bg-slate-100'
                  : 'border-b border-slate-200 text-[11px] text-slate-600 bg-slate-50'
              }
            >
              <th className="py-2 px-3">Código</th>
              <th className="py-2 px-3">Producto Comercial</th>
              <th className="py-2 px-3">Bloque</th>
              <th className="py-2 px-3 text-right">Total Requerido</th>
              <th className="py-2 px-3 text-right">Equiv. (Kg / L)</th>
              {!forPrint && <th className="py-2 px-3 text-right">Saldo Proyectado</th>}
              {!forPrint && <th className="py-2 px-3 text-center">Estado Stock</th>}
              {forPrint && <th className="py-2 px-3 text-center">Entregado Bodega</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {requirementsByBlock.map((req) => {
              const um = req.sku?.UM || 'cc';
              const convUnit = um.toLowerCase() === 'gr' ? 'Kg' : 'L';
              const convVal = round2(req.totalQty / 1000);
              const inv = inventoryBySku?.[req.skuId];
              const before=running[req.skuId]??(inv?.availableBalance||0);
              const available=running[req.skuId]=round2(before-req.totalQty);
              const missing=available<0;

              return (
                <tr key={req.key} style={forPrint?{}:{height:40}} className={missing && !forPrint ? 'bg-rose-50/60' : ''}>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-700">
                    {req.sku?.COD || req.skuId}
                  </td>
                  <td className="py-2 px-3 font-semibold text-slate-900">
                    {req.sku?.NOMBRE_PRODUCTO || req.skuId}
                  </td>
                  <td className="py-2 px-3 font-bold text-slate-800">{req.blockCode}</td>
                  <td className="py-2 px-3 text-right font-bold tabular-nums text-slate-900">
                    {req.totalQty.toLocaleString('es-CO')} {um}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-700 font-medium">
                    {convVal.toLocaleString('es-CO')} {convUnit}
                  </td>
                  {!forPrint && (
                    <td className="py-2 px-3 text-right tabular-nums font-medium">
                      {available.toLocaleString('es-CO')} {um}
                    </td>
                  )}
                  {!forPrint && (
                    <td className="py-2 px-3 text-center">
                      {missing ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300">
                          Aviso: -{Math.abs(available).toLocaleString('es-CO')} {um}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-[#15803D] border border-emerald-200">
                          {fcStockState(available,req.sku?.STOCK_MINIMO)}
                        </span>
                      )}
                    </td>
                  )}
                  {forPrint && (
                    <td className="py-2 px-3 text-center text-slate-400">____________</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {forPrint && (
        <div className="fc-print-signatures grid grid-cols-3 gap-6 pt-6 mt-3 border-t border-slate-400 text-[11px] text-slate-800">
          <div className="text-center">
            <div className="border-b border-slate-700 h-6 mb-1" />
            <span className="font-bold block">Programado y Autorizado por:</span>
            <span>{agronomistName} · Agrónomo</span>
          </div>
          <div className="text-center">
            <div className="border-b border-slate-700 h-6 mb-1" />
            <span className="font-bold block">Bodega / Mezcla</span>
            <span>Entrega de Insumos</span>
          </div>
          <div className="text-center">
            <div className="border-b border-slate-700 h-6 mb-1" />
            <span className="font-bold block">Recibido Cuadrilla</span>
            <span>Ejecución en Campo</span>
          </div>
        </div>
      )}
    </div>
  );
}

function FieldMatrixSheet({
  order,
  computed,
  crewLabel,
  otLabel,
  forPrint = false,
  farmName = DEFAULT_FARM_NAME,
  agronomistName = RESPONSIBLE_AGRONOMIST
}) {
  const { meta, blocks, totalWaterAllBlocks, totalBedsAllBlocks } = computed;
  const responsibleName = order.responsible || agronomistName;

  return (
    <div
      className={`text-center bg-white ${forPrint?'fc-matrix-sheet':''} ${
        forPrint
          ? 'w-full max-w-none border-2 border-slate-900 p-2 text-slate-950 overflow-visible print:w-full'
          : 'border border-slate-300 rounded-xl p-4 shadow-xs overflow-x-auto'
      }`}
    >
      <div className={`border-2 border-slate-800 ${forPrint ? 'fc-matrix-header mb-2' : 'mb-3'}`}>
        <div className="fc-matrix-header-grid grid grid-cols-12 divide-x divide-slate-800 text-xs">
          <div className="fc-matrix-title col-span-12 md:col-span-8 p-2 flex flex-col justify-center items-center text-center bg-emerald-50/50">
            <div className="text-xs sm:text-sm font-extrabold tracking-wide text-slate-900 uppercase">
              PROGRAMA DE CONTROL DE ASPERSIÓN SEMANAL
            </div>
            <div className="text-xs font-bold text-[#15803D] uppercase">
              {farmName}
            </div>
          </div>
          <div className="fc-matrix-meta col-span-12 md:col-span-4 grid grid-cols-2 divide-x divide-y divide-slate-800 text-[10px]">
            <div className="p-1">
              <span className="text-slate-500 block text-[8px] uppercase font-semibold">ORDEN</span>
              <strong className="font-mono text-xs">{otLabel || 'NUEVA OT'}</strong>
            </div>
            <div className="p-1">
              <span className="text-slate-500 block text-[8px] uppercase font-semibold">SEMANA / AÑO</span>
              <strong>
                SEM {meta.week} · {meta.year}
              </strong>
            </div>
            <div className="p-1">
              <span className="text-slate-500 block text-[8px] uppercase font-semibold">PROGRAMADO POR</span>
              <strong>{responsibleName}</strong>
            </div>
            <div className="p-1">
              <span className="text-slate-500 block text-[8px] uppercase font-semibold">CUADRILLA</span>
              <strong>{crewLabel || order.crew || 'SIN ASIGNAR'}</strong>
            </div>
          </div>
        </div>
        <div className="fc-matrix-info border-t border-slate-800 px-2.5 py-1 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <div>
            <strong>DÍA / FECHA APLICACIÓN:</strong>{' '}
            {order.applicationDate ? `${meta.dayName} (${order.applicationDate})` : '—'}
          </div>
          <div>
            <strong>FECHA PROGRAMACIÓN:</strong> {order.planningDate || '—'}
          </div>
          <div>
            <strong>TOTALES:</strong> {blocks.length} Bloque(s) · {totalBedsAllBlocks} Camas ·{' '}
            {totalWaterAllBlocks.toLocaleString('es-CO')} L Agua
          </div>
        </div>
      </div>

      <div className={forPrint ? 'w-full overflow-visible' : 'overflow-x-auto'}>
        <table
          className={`w-full border-collapse border border-slate-900 ${
            forPrint ? 'fc-matrix-table text-[10px] leading-tight table-fixed' : 'text-[11px]'
          }`}
        >
          {forPrint&&<colgroup>{[3.2,5.1,4.1,4.1,7,10.5,14,4.5,6,4,6,4,6,4,8,6,3.5].map((w,i)=><col key={i} style={{width:w+'%'}}/>)}</colgroup>}
          <thead>
            <tr
              className={`uppercase font-extrabold text-slate-950 ${
                forPrint ? 'text-[9px]' : 'text-[10px]'
              }`}
            >
              <th className="border border-slate-900 bg-sky-200 px-1 py-1.5 text-center">Sem</th>
              <th className="border border-slate-900 bg-sky-200 px-1 py-1.5 text-center">Día</th>
              <th className="border border-slate-900 bg-yellow-300 px-1 py-1.5 text-center">Bloque</th>
              <th className="border border-slate-900 bg-sky-100 px-1 py-1.5 text-center">Camas</th>
              <th className="border border-slate-900 bg-sky-100 px-1 py-1.5 text-center">Naves</th>
              <th className="border border-slate-900 bg-sky-100 px-1 py-1.5 text-center">Implemento / Forma</th>
              <th className="border border-slate-900 bg-sky-100 px-1 py-1.5 text-center">Producto</th>
              <th className="border border-slate-900 bg-sky-100 px-1 py-1.5 text-center">Dosis/L</th>
              <th className="border border-slate-900 bg-red-600 text-white px-1 py-1.5 text-center">Pesada/producto 1</th>
              <th className="border border-slate-900 bg-sky-500 text-white px-1 py-1.5 text-center">AGUA 1</th>
              <th className="border border-slate-900 bg-red-600 text-white px-1 py-1.5 text-center">Pesada/producto 2</th>
              <th className="border border-slate-900 bg-sky-500 text-white px-1 py-1.5 text-center">AGUA 2</th>
              <th className="border border-slate-900 bg-red-600 text-white px-1 py-1.5 text-center">Pesada/producto 3</th>
              <th className="border border-slate-900 bg-sky-500 text-white px-1 py-1.5 text-center">AGUA 3</th>
              <th className="border border-slate-900 bg-emerald-200 px-1 py-1.5 text-center">Total Prod.</th>
              <th className="border border-slate-900 bg-slate-200 px-1 py-1.5 text-center">Total Litros</th>
              <th className="border border-slate-900 bg-slate-100 px-1 py-1.5 text-center">REI</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((b) => {
              const rowSpan = Math.max(1, b.computedItems.length);
              if (b.computedItems.length === 0) {
                return (
                  <tr key={b.id} className="border-t-2 border-slate-900">
                    <td className="border border-slate-800 px-1 py-1.5 text-center font-bold">{meta.week}</td>
                    <td className="border border-slate-800 px-1 py-1.5 text-center font-semibold">{meta.dayName}</td>
                    <td className="border border-slate-800 px-1 py-1.5 text-center font-extrabold bg-yellow-100">{b.block || '—'}</td>
                    <td className="border border-slate-800 px-1 py-1.5 text-center tabular-nums">{b.beds || '—'}</td>
                    <td className="border border-slate-800 px-1 py-1.5">{b.bays || '—'}</td>
                    <td className="border border-slate-800 px-1 py-1.5">{b.implement || '—'}</td>
                    <td colSpan={9} className="border border-slate-800 px-2 py-1.5 text-center text-slate-400">
                      Pendiente seleccionar productos
                    </td>
                    <td className="border border-slate-800 px-1 py-1.5 text-center tabular-nums font-bold">
                      {b.totalWater.toLocaleString('es-CO')}
                    </td>
                    <td className="border border-slate-800 px-1 py-1.5 text-center">—</td>
                  </tr>
                );
              }

              return b.computedItems.map((it, idx) => (
                <tr
                  key={`${b.id}-${it.skuId}-${idx}`}
                  className={idx === 0 ? 'border-t-2 border-slate-900' : 'border-t border-slate-400'}
                >
                  {idx === 0 && (
                    <>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 text-center font-bold align-middle bg-slate-50"
                      >
                        {meta.week}
                      </td>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 text-center font-semibold align-middle bg-slate-50"
                      >
                        {meta.dayName}
                      </td>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 text-center font-extrabold align-middle bg-yellow-100"
                      >
                        {b.block}
                      </td>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 text-center tabular-nums font-semibold align-middle"
                      >
                        {b.beds}
                      </td>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 align-middle break-words"
                      >
                        {b.bays || '—'}
                      </td>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 align-middle break-words"
                      >
                        <div className="font-semibold">{b.implement || '—'}</div>
                        <div className="text-[7px] text-slate-600">{b.applicationForm || ''}</div>
                      </td>
                    </>
                  )}
                  <td className="border border-slate-700 px-1 py-1 font-bold text-slate-900 break-words">
                    {it.sku?.NOMBRE_PRODUCTO || it.skuId}
                    <span className="block text-[7px] font-normal text-slate-500">
                      {it.sku?.BLANCO_BIOLOGICO || ''} · Cat. {it.sku?.CATEGORIA || 'NA'}
                    </span>
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-semibold">
                    {it.dose}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-bold text-red-700 bg-red-50/40">
                    {it.qtyTank1 > 0 ? it.qtyTank1.toLocaleString('es-CO') : ''}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-bold text-sky-900 bg-sky-50/60">
                    {b.tank1Water > 0 ? b.tank1Water.toLocaleString('es-CO') : ''}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-bold text-red-700 bg-red-50/40">
                    {it.qtyTank2 > 0 ? it.qtyTank2.toLocaleString('es-CO') : ''}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-bold text-sky-900 bg-sky-50/60">
                    {b.tank2Water > 0 ? b.tank2Water.toLocaleString('es-CO') : ''}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-bold text-red-700 bg-red-50/40">
                    {it.qtyTank3 > 0 ? it.qtyTank3.toLocaleString('es-CO') : ''}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-bold text-sky-900 bg-sky-50/60">
                    {b.tank3Water > 0 ? b.tank3Water.toLocaleString('es-CO') : ''}
                  </td>
                  <td className="border border-slate-700 px-1 py-1 text-center tabular-nums font-extrabold bg-emerald-50/80">
                    {it.totalQty.toLocaleString('es-CO')} {it.sku?.UM || 'cc'}
                  </td>
                  {idx === 0 && (
                    <>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 text-center tabular-nums font-extrabold align-middle bg-slate-100"
                      >
                        {b.totalWater.toLocaleString('es-CO')}
                      </td>
                      <td
                        rowSpan={rowSpan}
                        className="border border-slate-800 px-1 py-1 text-center tabular-nums align-middle"
                      >
                        {it.sku?.IRES_REENTRADA ?? 0}h
                      </td>
                    </>
                  )}
                </tr>
              ));
            })}
          </tbody>
        </table>
      </div>

      {order.observations && (
        <div className={`border border-slate-700 px-2.5 py-1 bg-slate-50 ${forPrint ? 'mt-1.5 text-[9px]' : 'mt-2.5 text-[11px]'}`}>
          <strong>OBSERVACIONES:</strong> {order.observations}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL DE LA PWA
// ============================================================================

export default function App() {
  const importFileRef = useRef(null);
  const cloudReadyRef = useRef(false);
  const cloudSnapshot = useRef(null);
  const editBackup = useRef(null);
  const editLock = useRef(false);
  const syncLock=useRef(false);
  const printArea = useRef(null);
  const skipNextAutoSyncRef = useRef(false);

  const savedState = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('programming');
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [toast, setToast] = useState(null);
  const [alertBanner, setAlertBanner] = useState(null);

  const [tenant, setTenant] = useState(
    savedState?.tenant || {
      farmName: DEFAULT_FARM_NAME,
      agronomist: RESPONSIBLE_AGRONOMIST
    }
  );

  const [skus, setSkus] = useState(savedState?.skus || INITIAL_SKUS);
  const [lists, setLists] = useState(savedState?.lists || INITIAL_LISTS);
  const [orders, setOrders] = useState(savedState?.orders || INITIAL_ORDERS);
  const [movements, setMovements] = useState(savedState?.movements || INITIAL_MOVEMENTS);
  const [draft, setDraft] = useState(savedState?.draft || createBlankDraftOrder());
  const [supabaseCfg, setSupabaseCfg] = useState(() => {
    const resolved = resolveSupabaseConfig(savedState?.supabaseCfg);
    return {
      url: resolved.url || savedState?.supabaseCfg?.url || '',
      anonKey: resolved.anonKey || savedState?.supabaseCfg?.anonKey || '',
      connected: Boolean(savedState?.supabaseCfg?.connected)
    };
  });
  const [syncStatus, setSyncStatus] = useState({ state: 'idle', message: '' });
  const [cloudBadge, setCloudBadge] = useState('local');

  const [progViewMode, setProgViewMode] = useState('split');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedCrewForOt, setSelectedCrewForOt] = useState('CUADRILLA 1');

  const [otSearch, setOtSearch] = useState('');
  const [otStatusFilter, setOtStatusFilter] = useState('ALL');
  const [otCrewFilter, setOtCrewFilter] = useState('ALL');
  const [otDateFilter, setOtDateFilter] = useState('');
  const [detailOrderId, setDetailOrderId] = useState(null);
  const [editingOrderDraft, setEditingOrderDraft] = useState(null);
  const [printingOrderId, setPrintingOrderId] = useState(null);
  const [printSnapshot,setPrintSnapshot]=useState(null);
  const [printRequirementsOnly,setPrintRequirementsOnly]=useState(false);
  const [editDraftId,setEditDraftId]=useState(null);
  const [editReview,setEditReview]=useState(null);
  const [editSaving,setEditSaving]=useState(false);
  const [invSearch,setInvSearch]=useState('');
  const [invFilter,setInvFilter]=useState('Todos');
  const [invSort,setInvSort]=useState({key:'COD',dir:1});

  // Filtros de Tableros (sin exportación a Excel)
  const [dashWeekFilter, setDashWeekFilter] = useState('ALL');
  const [dashCrewFilter, setDashCrewFilter] = useState('ALL');
  const [dashDateFrom, setDashDateFrom] = useState('');
  const [dashDateTo, setDashDateTo] = useState('');

  const [invSubTab, setInvSubTab] = useState('summary');
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [reverseTargetMov, setReverseTargetMov] = useState(null);
  const [reverseReason, setReverseReason] = useState('');
  const [entryForm, setEntryForm] = useState({
    skuId: 'SKU-MFR',
    qty: 4000,
    date: TODAY_ISO_DATE,
    ref: '',
    note: ''
  });
  const [adjustForm, setAdjustForm] = useState({
    skuId: 'SKU-MFR',
    delta: -100,
    date: TODAY_ISO_DATE,
    reason: 'Ajuste por conteo físico en bodega'
  });

  const [mastersSubTab, setMastersSubTab] = useState('skus');
  const [skuSearch, setSkuSearch] = useState('');
  const [skuEditor, setSkuEditor] = useState(null);
  const [skuDeleteTarget, setSkuDeleteTarget] = useState(null);
  const [activeListCategory, setActiveListCategory] = useState('implements');
  const [newListItemName, setNewListItemName] = useState('');
  const [newBlockRef, setNewBlockRef] = useState({
    code: '',
    bays: '',
    beds: 80,
    defaultLitersPerBed: 15,
    defaultTankCap: 600
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tenant,
          skus,
          lists,
          orders,
          movements,
          draft: editDraftId ? editBackup.current || createBlankDraftOrder() : draft,
          supabaseCfg
        })
      );
    } catch {
      // Ignorar cuota llena en modo privado
    }
  }, [tenant, skus, lists, orders, movements, draft, supabaseCfg, editDraftId]);

  const pushAllStateToSupabase = async (resolvedCfg, snapshot) => {
    if(syncLock.current||editLock.current)throw new Error('Hay otra operación en curso. Intenta nuevamente.');
    syncLock.current=true;
    try {
    if (!cloudSnapshot.current) throw new Error('Primero carga los datos de Supabase. No se enviarán datos locales de demostración.');
    const prior=cloudSnapshot.current;
    const changed=(now,old)=>{const m=new Map(old.map(x=>[x.id,JSON.stringify(x)]));return now.filter(x=>m.get(x.id)!==JSON.stringify(x));};
    const mergeHeaders = { Prefer: 'resolution=merge-duplicates,return=minimal' };

    if(JSON.stringify(snapshot.tenant)!==JSON.stringify(prior.tenant)) await supabaseRest(resolvedCfg, 'config_finca?on_conflict=id', {
      method: 'POST',
      headers: mergeHeaders,
      body: [
        {
          id: 1,
          nombre_finca: snapshot.tenant?.farmName?.trim() || DEFAULT_FARM_NAME,
          agronomo_responsable: snapshot.tenant?.agronomist?.trim() || RESPONSIBLE_AGRONOMIST,
          updated_at: new Date().toISOString()
        }
      ]
    });

    const skuRows = changed(snapshot.skus||[],prior.skus||[]).map(mapSkuToDb);
    if (skuRows.length > 0) {
      await supabaseRest(resolvedCfg, 'skus?on_conflict=id', {
        method: 'POST',
        headers: mergeHeaders,
        body: skuRows
      });
    }

    const listRows = changed(mapListsToDbRows(snapshot.lists),mapListsToDbRows(prior.lists));
    if (listRows.length > 0) {
      await supabaseRest(resolvedCfg, 'listas_maestras?on_conflict=id', {
        method: 'POST',
        headers: mergeHeaders,
        body: listRows
      });
    }

    const orderRows = []; // Las OT se crean y revisan explícitamente; nunca se sobrescriben por sincronización de caché.
    if (orderRows.length > 0) {
      await supabaseRest(resolvedCfg, 'ordenes_trabajo?on_conflict=id', {
        method: 'POST',
        headers: mergeHeaders,
        body: orderRows
      });
    }

    const validSkuIds = new Set((snapshot.skus || []).map((s) => s.id));
    const validOrderIds = new Set((snapshot.orders || []).map((o) => o.id));
    const movRows = changed(snapshot.movements||[],prior.movements||[]).map((m) =>
      mapMovementToDb(m, validSkuIds, validOrderIds)
    );
    if (movRows.length > 0) {
      await supabaseRest(resolvedCfg, 'kardex_movimientos?on_conflict=id', {
        method: 'POST',
        headers: mergeHeaders,
        body: movRows
      });
    }

    cloudSnapshot.current=JSON.parse(JSON.stringify({...snapshot,orders:prior.orders}));
    return {
      skus: skuRows.length,
      orders: orderRows.length,
      movements: movRows.length
    };
    }finally{syncLock.current=false;}
  };

  useEffect(() => {
    const resolved = resolveSupabaseConfig(supabaseCfg);
    if (!resolved.isConfigured) {
      cloudReadyRef.current = true;
      setCloudBadge('local');
      return;
    }

    let cancelled = false;
    cloudReadyRef.current=false;cloudSnapshot.current=null;

    (async () => {
      setCloudBadge('syncing');
      try {
        const [dbFarm, dbSkus, dbLists, dbOrders, dbMovs] = await Promise.all([
          supabaseRest(resolved, 'config_finca?id=eq.1&select=*'),
          fcFetchAll(resolved, 'skus?select=*&order=cod.asc'),
          fcFetchAll(resolved, 'listas_maestras?select=*&order=id.asc'),
          fcFetchAll(resolved, 'ordenes_trabajo?select=*&order=id.desc'),
          fcFetchAll(resolved, 'kardex_movimientos?select=*&order=id.desc')
        ]);

        if (cancelled) return;

        skipNextAutoSyncRef.current = true;

        if (Array.isArray(dbFarm) && dbFarm[0]?.nombre_finca) {
          setTenant({
            farmName: dbFarm[0].nombre_finca,
            agronomist: dbFarm[0].agronomo_responsable || RESPONSIBLE_AGRONOMIST
          });
        }

        const nextSkus=dbSkus.map(mapDbToSku),nextLists=mapDbRowsToLists(dbLists),nextOrders=dbOrders.map(mapDbToOrder),nextMovs=dbMovs.map(mapDbToMovement);
        setSkus(nextSkus); setLists(nextLists); setOrders(nextOrders); setMovements(nextMovs);
        cloudSnapshot.current={tenant:dbFarm[0]?.nombre_finca?{farmName:dbFarm[0].nombre_finca,agronomist:dbFarm[0].agronomo_responsable||RESPONSIBLE_AGRONOMIST}:tenant,skus:nextSkus,lists:nextLists,orders:nextOrders,movements:nextMovs};

        if (!cancelled) {
          cloudReadyRef.current = true;
          setIsOnline(true);
          setCloudBadge('synced');
          setSupabaseCfg((prev) => (prev.connected ? prev : { ...prev, connected: true }));
        }
      } catch (err) {
        if (!cancelled) {
          cloudReadyRef.current = false;
          cloudSnapshot.current=null;
          setCloudBadge('error');
          setSyncStatus({
            state: 'error',
            message: err?.message || 'No se pudo leer Supabase al iniciar.'
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabaseCfg.url, supabaseCfg.anonKey]);

  useEffect(() => {
    if (!cloudReadyRef.current || editLock.current) return undefined;
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return undefined;
    }

    const resolved = resolveSupabaseConfig(supabaseCfg);
    if (!resolved.isConfigured || !isOnline) return undefined;

    setCloudBadge('syncing');
    const timer = setTimeout(async () => {
      try {
        await pushAllStateToSupabase(resolved, {
          tenant,
          skus,
          lists,
          orders,
          movements
        });
        setCloudBadge('synced');
      } catch (err) {
        setCloudBadge('error');
        setSyncStatus({
          state: 'error',
          message: err?.message || 'Error guardando cambios en Supabase.'
        });
      }
    }, 650);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant, skus, lists, orders, movements, isOnline]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const activeAgronomist = tenant.agronomist?.trim() || RESPONSIBLE_AGRONOMIST;
  const activeFarmName = tenant.farmName?.trim() || DEFAULT_FARM_NAME;

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const normalizedUser = loginUser.trim().toUpperCase();
    if (normalizedUser === VALID_USERNAME && loginPass === VALID_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError('');
      setLoginPass('');
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // Ignorar restricción de storage
      }
    } else {
      setLoginError('Credenciales inválidas. Verifica usuario y contraseña.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoginUser('');
    setLoginPass('');
    setLoginError('');
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignorar restricción de storage
    }
  };

  const skuMap = useMemo(() => {
    const map = {};
    skus.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [skus]);

  // ==========================================================================
  // CÁLCULO DE INVENTARIOS Y KARDEX (SIN FEFO)
  // ==========================================================================

  const inventoryBySku = useMemo(() => {
    const data = {};
    skus.forEach((s) => {
      data[s.id] = {
        sku: s,
        entries: 0,
        confirmedOutputs: 0,
        netAdjustments: 0,
        physicalBalance: 0,
        pendingOutputs: 0,
        availableBalance: 0
      };
    });

    movements.forEach((m) => {
      const row = data[m.skuId];
      if (!row) return;
      const val = Number(m.delta) || 0;
      if (m.type === 'ENTRADA') {
        row.entries = round2(row.entries + val);
      } else if (m.type === 'SALIDA_OT') {
        row.confirmedOutputs = round2(row.confirmedOutputs + Math.abs(val));
      } else if (m.type === 'AJUSTE') {
        row.netAdjustments = round2(row.netAdjustments + val);
      } else if (m.type === 'CONTRA_ASIENTO') {
        const orig = movements.find((x) => x.id === m.reversalOf);
        if (orig?.type === 'ENTRADA') {
          row.entries = round2(row.entries + val);
        } else if (orig?.type === 'SALIDA_OT') {
          row.confirmedOutputs = round2(row.confirmedOutputs - val);
        } else {
          row.netAdjustments = round2(row.netAdjustments + val);
        }
      }
    });

    orders.forEach((o) => {
      if (o.status === 'ATENDIDA' || o.status === 'CANCELADA') return;
      const computed = computeOrderMatrix(o, skuMap);
      computed.requirements.forEach((req) => {
        if (data[req.skuId]) {
          data[req.skuId].pendingOutputs = round2(data[req.skuId].pendingOutputs + req.totalQty);
        }
      });
    });

    Object.values(data).forEach((row) => {
      row.physicalBalance = round2(row.entries - row.confirmedOutputs + row.netAdjustments);
      row.availableBalance = round2(row.physicalBalance - row.pendingOutputs);
    });

    return data;
  }, [skus, movements, orders, skuMap]);

  // ==========================================================================
  // CÁLCULO DE SEMÁFORO REI POR BLOQUE (SOLO AVISO, NO BLOQUEA)
  // ==========================================================================

  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    const syncToNextMinute = () => setNowTick(Date.now());
    const now = new Date();
    const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    let intervalId = null;

    const timeoutId = setTimeout(() => {
      syncToNextMinute();
      intervalId = setInterval(syncToNextMinute, 60000);
    }, Math.max(0, msUntilNextMinute));

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const reiStatusList = useMemo(() => {
    const nowMs = nowTick;
    const blockMap = {};

    lists.blocks.forEach((b) => {
      blockMap[b.code] = {
        blockCode: b.code,
        bays: b.bays,
        hasHistory: false,
        locked: false,
        orderId: null,
        executedAt: null,
        restrictiveProduct: null,
        iresHours: 0,
        allowedEntryAt: null,
        remainingHours: 0
      };
    });

    orders
      .filter((o) => o.status === 'ATENDIDA' && o.executedAt)
      .forEach((o) => {
        const execMs = new Date(o.executedAt).getTime();
        (o.blocks || []).forEach((b) => {
          let maxIres = -1;
          let restrictiveSku = null;
          (b.items || []).forEach((it) => {
            const s = skuMap[it.skuId];
            const h = Number(s?.IRES_REENTRADA) || 0;
            if (h > maxIres) {
              maxIres = h;
              restrictiveSku = s;
            }
          });
          if (maxIres < 0) maxIres = 0;
          const allowedMs = execMs + maxIres * 3600000;
          const remHours = Math.max(0, round2((allowedMs - nowMs) / 3600000));

          const prev = blockMap[b.block];
          if (!prev || !prev.allowedEntryAt || allowedMs > new Date(prev.allowedEntryAt).getTime()) {
            blockMap[b.block] = {
              blockCode: b.block,
              bays: b.bays || prev?.bays || '',
              hasHistory: true,
              locked: remHours > 0,
              orderId: o.id,
              executedAt: o.executedAt,
              restrictiveProduct: restrictiveSku?.NOMBRE_PRODUCTO || 'Sin restricción',
              iresHours: maxIres,
              allowedEntryAt: new Date(allowedMs).toISOString(),
              remainingHours: remHours
            };
          }
        });
      });

    return Object.values(blockMap).sort((a, b) => Number(b.locked) - Number(a.locked));
  }, [orders, lists.blocks, skuMap, nowTick]);

  const invState=s=>fcStockState(inventoryBySku[s.id]?.availableBalance||0,s.STOCK_MINIMO);
  const invCounts=skus.reduce((a,s)=>{const k=invState(s);a[k]=(a[k]||0)+1;return a;},{});
  const invFiltered=skus.filter(s=>fcSearch([s.COD,s.NOMBRE_PRODUCTO,s.INGREDIENTE_ACTIVO].join(' ')).includes(fcSearch(invSearch))&&(invFilter==='Todos'||invFilter===invState(s))).sort((a,b)=>{const value=s=>invSort.key==='estado'?invState(s):s[invSort.key]??inventoryBySku[s.id]?.[invSort.key]??0;const x=value(a),y=value(b);return invSort.dir*(typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'es',{numeric:true}));});
  const invSortBy=key=>setInvSort(old=>({key,dir:old.key===key?-old.dir:1}));
  const activeReiCount = useMemo(
    () => reiStatusList.filter((r) => r.locked).length,
    [reiStatusList]
  );

  // ==========================================================================
  // LÓGICA DE PROGRAMACIÓN Y GENERACIÓN DE OT
  // ==========================================================================

  const draftComputed = useMemo(() => computeOrderMatrix(draft, skuMap), [draft, skuMap]);
  const nextOtCode = useMemo(() => getNextOtCode(orders), [orders]);
  const editOriginal=orders.find(o=>o.id===editDraftId);
  const draftInventory=fcProjection(inventoryBySku,editOriginal,draft,skuMap,movements);
  const openDraftPrint=()=>{setPrintRequirementsOnly(true);setPrintSnapshot(fcSnapshot({...draft,id:editDraftId||nextOtCode,crew:draft.crew||draft.crewPreview},skuMap,activeFarmName));};
  const closeDraftEdit=()=>{setDraft(editBackup.current||createBlankDraftOrder());editBackup.current=null;setEditDraftId(null);setActiveTab('history');};
  const startDraftEdit=o=>{if(editDraftId){setAlertBanner('Termina o cancela la edición actual antes de abrir otra OT.');return;}editBackup.current=draft;setDraft({...JSON.parse(JSON.stringify(o)),crewPreview:o.crew});setEditDraftId(o.id);setActiveTab('programming');setProgViewMode('builder');};

  const updateDraftBlock = (blockId, patch) => {
    setDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b))
    }));
  };

  const handleSelectReferenceBlock = (blockId, refCode) => {
    const found = lists.blocks.find((x) => x.code === refCode);
    if (!found) {
      updateDraftBlock(blockId, { block: refCode });
      return;
    }
    updateDraftBlock(blockId, {
      block: found.code,
      bays: found.bays,
      beds: found.beds,
      litersPerBed: found.defaultLitersPerBed,
      tankCapacity: found.defaultTankCap
    });
  };

  const handleClearProgrammingSheet = () => {
    if(editDraftId){closeDraftEdit();return;}
    setDraft(createBlankDraftOrder());
    setAlertBanner(null);
    showToast('Hoja de programación limpia.');
  };

  const handleOpenAssignModal = () => {
    if(editDraftId){prepareOrderReview(draft,true);return;}
    if (!draft.applicationDate) {
      setAlertBanner('Selecciona la Fecha de Aplicación antes de guardar y asignar.');
      return;
    }
    const invalidBlock = draft.blocks.find(
      (b) =>
        !String(b.block || '').trim() ||
        Number(b.beds) <= 0 ||
        Number(b.litersPerBed) <= 0 ||
        !String(b.implement || '').trim() ||
        !String(b.applicationForm || '').trim()
    );
    if (invalidBlock) {
      setAlertBanner(
        'Completa Bloque, Camas, Vol/Cama, Implemento y Forma de Aplicación en todos los bloques.'
      );
      return;
    }
    const hasValidProduct = draft.blocks.every((b) =>
      (b.items || []).some((it) => Boolean(it.skuId) && Number(it.doseOverride) > 0) && (b.items||[]).every(it=>!it.skuId||(skuMap[it.skuId]&&Number.isFinite(Number(it.doseOverride))&&Number(it.doseOverride)>=0))
    );
    if (!hasValidProduct) {
      setAlertBanner('Selecciona al menos un producto con dosis válida en cada bloque.');
      return;
    }

    setAlertBanner(null);
    const firstActiveCrew = lists.crews.find((c) => c.active)?.name || 'CUADRILLA 1';
    setSelectedCrewForOt(firstActiveCrew);
    setAssignModalOpen(true);
  };

  const handleConfirmGenerateOt = async () => {
    if(editLock.current||syncLock.current){showToast('Espera a que termine la operación actual.');return;}
    editLock.current=true;setEditSaving(true);
    try {
    const cleanedBlocks = draft.blocks.map((b) => ({
      ...b,
      beds: Number(b.beds) || 0,
      litersPerBed: Number(b.litersPerBed) || 0,
      tankCapacity: Number(b.tankCapacity) || 600,
      items: (b.items || [])
        .filter((it) => Boolean(it.skuId))
        .map((it) => ({
          ...it,
          skuId: it.skuId,
          doseOverride: Number(it.doseOverride) || 0
        }))
    }));

    const initialChecks = {};
    cleanedBlocks.forEach((b) => {
      initialChecks[b.id] = [true, true, true];
    });

    const newOt = {
      id: nextOtCode,
      crew: selectedCrewForOt,
      status: 'PENDIENTE',
      planningDate: draft.planningDate || TODAY_ISO_DATE,
      applicationDate: draft.applicationDate,
      responsible: activeAgronomist,
      observations: draft.observations || '',
      executedAt: null,
      executionPercent: 100,
      tanksExecutedByBlock: initialChecks,
      blocks: JSON.parse(JSON.stringify(cleanedBlocks))
    };

    newOt.revision=1;newOt.versions=[fcSnapshot(newOt,skuMap,activeFarmName)];
    const cfg=resolveSupabaseConfig(supabaseCfg);
    if(cfg.isConfigured){if(!cloudReadyRef.current||!cloudSnapshot.current||!isOnline)throw new Error('Conecta Supabase antes de guardar la OT.');await supabaseRest(cfg,'ordenes_trabajo',{method:'POST',headers:{Prefer:'return=minimal'},body:mapOrderToDb(newOt)});cloudSnapshot.current={...cloudSnapshot.current,orders:[newOt,...cloudSnapshot.current.orders]};}
    setOrders((prev) => [newOt, ...prev]);
    setDraft(createBlankDraftOrder());
    setAssignModalOpen(false);
    setAlertBanner(null);
    showToast(`${newOt.id} asignada a ${selectedCrewForOt}. Hoja lista para nueva orden.`);
    }catch(e){setAlertBanner('No se creó la OT: '+e.message);showToast('No se creó la OT: '+e.message);}finally{editLock.current=false;setEditSaving(false);}
  };

  // ==========================================================================
  // LÓGICA DE EDICIÓN, CHECKLIST POR TANQUE, % REAL Y KARDEX
  // ==========================================================================

  const openOrderDetail = (order) => {
    const checks = { ...(order.tanksExecutedByBlock || {}) };
    (order.blocks || []).forEach((b) => {
      // Ausencia de checklist se conserva para OT históricas.
    });
    const hydrated = {
      ...JSON.parse(JSON.stringify(order)),
      tanksExecutedByBlock: checks,
      executionPercent: order.executionPercent ?? 100
    };
    setDetailOrderId(order.id);
    setEditingOrderDraft(hydrated);
  };

  const toggleTankCheck = (blockId, tankIndex) => {
    setEditingOrderDraft((prev) => {
      if (!prev) return prev;
      const currentChecks = { ...(prev.tanksExecutedByBlock || {}) };
      const arr = [...(currentChecks[blockId] || [true, true, true])];
      arr[tankIndex] = !arr[tankIndex];
      currentChecks[blockId] = arr;

      const tempOrder = { ...prev, tanksExecutedByBlock: currentChecks };
      const comp = computeOrderMatrix(tempOrder, skuMap);
      const ratio = computeOrderExecutionRatio(tempOrder, comp);
      return {
        ...tempOrder,
        executionPercent: Math.round(ratio * 1000) / 10
      };
    });
  };

  const prepareOrderReview=(candidate, printAfter=false)=>{
    const original=orders.find(o=>o.id===candidate.id);
    if(!original)return;
    if((candidate.revision||1)!==(original.revision||1)){setAlertBanner('La OT cambió. Vuelve a abrirla antes de editar.');return;}
    if(!candidate.applicationDate||!candidate.planningDate||!candidate.responsible?.trim()||!candidate.crew||!candidate.blocks?.length||candidate.blocks.some(b=>!b.block||!b.implement||!b.applicationForm||!(Number(b.beds)>0)||!(Number(b.litersPerBed)>0)||!(b.items||[]).some(it=>it.skuId)||b.items.some(it=>it.skuId&&(!skuMap[it.skuId]||!Number.isFinite(Number(it.doseOverride??0))||Number(it.doseOverride)<0)))){
      setAlertBanner('Completa fechas, responsable, cuadrilla, bloques y sus productos válidos.');return;
    }
    const clean={...candidate,blocks:candidate.blocks.map(b=>({...b,items:b.items.filter(it=>it.skuId)}))};
    const comp=computeOrderMatrix(clean,skuMap);
    const updated={...clean,revision:(original.revision||1)+1,executionPercent:Math.round(computeOrderExecutionRatio(clean,comp)*1000)/10,executedAt:clean.status==='ATENDIDA'?(clean.executedAt||new Date().toISOString()):null};
    const net=fcNet(movements,original.id);
    const desired=fcDesired(updated,skuMap);
    // An unchanged attended order must not correct legacy proportional postings implicitly.
    const sameExec=original.status==='ATENDIDA'&&updated.status==='ATENDIDA'&&JSON.stringify(original.blocks)===JSON.stringify(updated.blocks)&&JSON.stringify(original.tanksExecutedByBlock||{})===JSON.stringify(updated.tanksExecutedByBlock||{})&&(original.executionPercent??100)===(updated.executionPercent??100);
    if(sameExec){Object.keys(desired).forEach(k=>delete desired[k]);Object.assign(desired,net);}
    const oldReq=Object.fromEntries((fcReserved(original)?computeOrderMatrix(original,skuMap).requirements:[]).map(r=>[r.skuId,r.totalQty]));
    const newReq=Object.fromEntries((fcReserved(updated)?comp.requirements:[]).map(r=>[r.skuId,r.totalQty]));
    const impact=[...new Set([...Object.keys(net),...Object.keys(desired),...Object.keys(oldReq),...Object.keys(newReq)])].map(id=>{
       const delta=round2((desired[id]||0)-(net[id]||0));const reservation=round2((newReq[id]||0)-(oldReq[id]||0));
       return {id,delta,reservation,before:inventoryBySku[id]?.availableBalance||0,after:round2((inventoryBySku[id]?.availableBalance||0)+delta-reservation)};
    });
    const versions=original.versions?.length?[...original.versions]:[fcSnapshot(original,skuMap,activeFarmName)];
    updated.versions=[...versions,fcSnapshot(updated,skuMap,activeFarmName)];
    setEditReview({original,updated,net,desired,impact,printAfter});
  };
  const handleSaveOrderChanges=(nextStatusOverride=null, printAfter=false)=>{
    if(editingOrderDraft)prepareOrderReview({...editingOrderDraft,status:nextStatusOverride||editingOrderDraft.status},printAfter);
  };
  const confirmOrderReview=async()=>{
    if(!editReview||editLock.current)return;
    if(syncLock.current){setEditReview(p=>({...p,error:'Espera a que termine la sincronización y vuelve a confirmar.'}));return;}
    editLock.current=true;setEditSaving(true);
    const {original,updated,net,desired,impact,printAfter}=editReview;
    try{
      const cfg=resolveSupabaseConfig(supabaseCfg);
      let newMovs;
      if(cfg.isConfigured){
        if(!cloudReadyRef.current||!isOnline||!cloudSnapshot.current)throw new Error('Conecta Supabase antes de editar una OT existente.');
        // Never send a stale full-state overwrite after the transaction.
        const result=await supabaseRest(cfg,'rpc/fc_guardar_revision_ot',{method:'POST',body:{p_id:original.id,p_revision:original.revision||1,p_ot:mapOrderToDb(updated),p_net:net,p_objetivo:desired}});
        newMovs=(result.movimientos||[]).map(mapDbToMovement);
        const persisted=mapDbToOrder(result.orden);
        Object.assign(updated,persisted);
        cloudSnapshot.current={...cloudSnapshot.current,orders:cloudSnapshot.current.orders.map(o=>o.id===updated.id?updated:o),movements:[...newMovs,...cloudSnapshot.current.movements]};
      }else{
        newMovs=impact.filter(x=>x.delta!==0).map((x,i)=>({id:getNextMovCode(movements,i+1),type:x.delta<0?'SALIDA_OT':'AJUSTE',skuId:x.id,delta:x.delta,date:updated.applicationDate,ref:updated.id,reason:'Revisión '+updated.revision+' de '+updated.id,responsible:updated.responsible,orderId:updated.id,reversalOf:null,reversedBy:null}));
      }
      setOrders(prev=>prev.map(o=>o.id===updated.id?updated:o));setMovements(prev=>[...newMovs,...prev]);
      setEditingOrderDraft(updated);setDetailOrderId(updated.id);setEditReview(null);
      if(editDraftId)closeDraftEdit();
      if(printAfter){setPrintingOrderId(updated.id);setPrintSnapshot(null);setPrintRequirementsOnly(false);}
      showToast('OT '+updated.id+' guardada · versión '+updated.revision+'.');
    }catch(e){setAlertBanner('No se guardó la revisión: '+e.message);setEditReview(prev=>({...prev,error:e.message}));}
    finally{editLock.current=false;setEditSaving(false);}
  };

  // ==========================================================================
  // LÓGICA DE INVENTARIO: ENTRADAS, AJUSTES Y CONTRA-ASIENTOS
  // ==========================================================================

  const handleRegisterEntry = (e) => {
    e.preventDefault();
    if(resolveSupabaseConfig(supabaseCfg).isConfigured&&!cloudReadyRef.current){setAlertBanner('Primero conecta Supabase.');return;}
    const qty = Number(entryForm.qty) || 0;
    if(!skuMap[entryForm.skuId]){setAlertBanner('Selecciona un producto válido.');return;}
    if (qty <= 0) {
      setAlertBanner('La cantidad de entrada debe ser mayor a cero.');
      return;
    }
    const mov = {
      id: getNextMovCode(movements),
      type: 'ENTRADA',
      skuId: entryForm.skuId,
      delta: round2(qty),
      date: entryForm.date || TODAY_ISO_DATE,
      ref: entryForm.ref.trim() || 'REM-S/N',
      reason: entryForm.note.trim() || 'Entrada de producto a bodega',
      responsible: activeAgronomist,
      orderId: null,
      reversalOf: null,
      reversedBy: null
    };
    setMovements((prev) => [mov, ...prev]);
    setEntryModalOpen(false);
    setEntryForm((prev) => ({ ...prev, ref: '', note: '' }));
    showToast(`Entrada registrada (${mov.id}).`);
  };

  const handleRegisterAdjustment = (e) => {
    e.preventDefault();
    if(resolveSupabaseConfig(supabaseCfg).isConfigured&&!cloudReadyRef.current){setAlertBanner('Primero conecta Supabase.');return;}
    const delta = Number(adjustForm.delta) || 0;
    if(!skuMap[adjustForm.skuId]){setAlertBanner('Selecciona un producto válido.');return;}
    if (delta === 0 || !adjustForm.reason.trim()) {
      setAlertBanner('Indica una cantidad distinta de 0 y un motivo obligatorio.');
      return;
    }
    const mov = {
      id: getNextMovCode(movements),
      type: 'AJUSTE',
      skuId: adjustForm.skuId,
      delta: round2(delta),
      date: adjustForm.date || TODAY_ISO_DATE,
      ref: 'AJUSTE-BODEGA',
      reason: adjustForm.reason.trim(),
      responsible: activeAgronomist,
      orderId: null,
      reversalOf: null,
      reversedBy: null
    };
    setMovements((prev) => [mov, ...prev]);
    setAdjustModalOpen(false);
    showToast(`Ajuste aplicado (${mov.id}).`);
  };

  const handleConfirmContraAsiento = (e) => {
    e.preventDefault();
    if (!reverseTargetMov || reverseTargetMov.reversedBy || reverseTargetMov.type === 'CONTRA_ASIENTO') {
      return;
    }
    if (!reverseReason.trim()) {
      setAlertBanner('El motivo de anulación es obligatorio.');
      return;
    }
    const revId = getNextMovCode(movements);
    const reversal = {
      id: revId,
      type: 'CONTRA_ASIENTO',
      skuId: reverseTargetMov.skuId,
      delta: -Number(reverseTargetMov.delta),
      date: TODAY_ISO_DATE,
      ref: `ANULA-${reverseTargetMov.id}`,
      reason: reverseReason.trim(),
      responsible: activeAgronomist,
      orderId: reverseTargetMov.orderId,
      reversalOf: reverseTargetMov.id,
      reversedBy: null
    };
    setMovements((prev) => [
      reversal,
      ...prev.map((m) => (m.id === reverseTargetMov.id ? { ...m, reversedBy: revId } : m))
    ]);
    setReverseTargetMov(null);
    setReverseReason('');
    showToast(`Contra-asiento ${revId} registrado.`);
  };

  // ==========================================================================
  // LÓGICA DE MAESTROS: CRUD SKUS Y LISTAS EDITABLES
  // ==========================================================================

  const isSkuUsed = (skuId) => {
    const usedInOrders = orders.some((o) =>
      (o.blocks || []).some((b) => (b.items || []).some((i) => i.skuId === skuId))
    );
    const usedInKardex = movements.some((m) => m.skuId === skuId);
    return usedInOrders || usedInKardex;
  };

  const handleSaveSku = (e) => {
    e.preventDefault();
    if (!skuEditor) return;
    const d = {
      ...skuEditor.data,
      COD: String(skuEditor.data.COD || '').trim().toUpperCase(),
      NOMBRE_PRODUCTO: String(skuEditor.data.NOMBRE_PRODUCTO || '').trim(),
      DOSIS_CC_O_GR_X_LITRO: Number(skuEditor.data.DOSIS_CC_O_GR_X_LITRO) || 0,
      COSTO_DOSIS: Number(skuEditor.data.COSTO_DOSIS) || 0,
      IRES_REENTRADA: Number(skuEditor.data.IRES_REENTRADA) || 0,
      STOCK_MINIMO: Number(skuEditor.data.STOCK_MINIMO) || 0
    };
    if (!d.COD || !d.NOMBRE_PRODUCTO) {
      setAlertBanner('El código (COD) y NOMBRE PRODUCTO son obligatorios.');
      return;
    }
    if (skuEditor.mode === 'create') {
      if (skus.some((s) => s.COD === d.COD)) {
        setAlertBanner(`Ya existe un SKU con código ${d.COD}.`);
        return;
      }
      setSkus((prev) => [d, ...prev]);
      showToast(`SKU ${d.NOMBRE_PRODUCTO} creado.`);
    } else {
      setSkus((prev) => prev.map((s) => (s.id === d.id ? d : s)));
      showToast(`SKU ${d.NOMBRE_PRODUCTO} actualizado.`);
    }
    setSkuEditor(null);
    setAlertBanner(null);
  };

  const handleDeleteOrArchiveSku = (sku) => {
    if (isSkuUsed(sku.id)) {
      setSkus((prev) => prev.map((s) => (s.id === sku.id ? { ...s, ACTIVO: !s.ACTIVO } : s)));
      showToast(
        sku.ACTIVO
          ? `${sku.NOMBRE_PRODUCTO} archivado (tiene historial en OTs/Kardex).`
          : `${sku.NOMBRE_PRODUCTO} reactivado.`
      );
    } else {
      setSkus((prev) => prev.filter((s) => s.id !== sku.id));
      const resolved = resolveSupabaseConfig(supabaseCfg);
      if (resolved.isConfigured && isOnline) {
        supabaseRest(resolved, `skus?id=eq.${encodeURIComponent(sku.id)}`, {
          method: 'DELETE'
        }).catch(() => {});
      }
      showToast(`${sku.NOMBRE_PRODUCTO} eliminado.`);
    }
    setSkuDeleteTarget(null);
  };

  const isListItemUsed = (category, value) => {
    if (category === 'statuses') return orders.some((o) => o.status === value);
    if (category === 'crews') return orders.some((o) => o.crew === value);
    if (category === 'implements') {
      return orders.some((o) => (o.blocks || []).some((b) => b.implement === value));
    }
    if (category === 'forms') {
      return orders.some((o) => (o.blocks || []).some((b) => b.applicationForm === value));
    }
    if (category === 'blocks') {
      return orders.some((o) => (o.blocks || []).some((b) => b.block === value));
    }
    return false;
  };

  const handleAddListItem = (e) => {
    e.preventDefault();
    if (activeListCategory === 'blocks') {
      const code = newBlockRef.code.trim().toUpperCase();
      if (!code) return;
      if (lists.blocks.some((b) => b.code === code)) {
        setAlertBanner(`El bloque ${code} ya existe en la lista.`);
        return;
      }
      setLists((prev) => ({
        ...prev,
        blocks: [
          ...prev.blocks,
          {
            id: `BLK-${Date.now()}`,
            code,
            bays: newBlockRef.bays.trim().toUpperCase() || '1 A LA 10',
            beds: Number(newBlockRef.beds) || 80,
            defaultLitersPerBed: Number(newBlockRef.defaultLitersPerBed) || 15,
            defaultTankCap: Number(newBlockRef.defaultTankCap) || 600,
            active: true
          }
        ]
      }));
      setNewBlockRef({ code: '', bays: '', beds: 80, defaultLitersPerBed: 15, defaultTankCap: 600 });
      showToast(`Bloque ${code} agregado.`);
      return;
    }

    const clean = newListItemName.trim().toUpperCase();
    if (!clean) return;
    if ((lists[activeListCategory] || []).some((i) => i.name === clean)) {
      setAlertBanner(`"${clean}" ya existe en este catálogo.`);
      return;
    }
    setLists((prev) => ({
      ...prev,
      [activeListCategory]: [
        ...(prev[activeListCategory] || []),
        { id: `LST-${Date.now()}`, name: clean, active: true, locked: false }
      ]
    }));
    setNewListItemName('');
    setAlertBanner(null);
    showToast(`"${clean}" creado en la lista.`);
  };

  const handleToggleListItem = (category, itemId) => {
    setLists((prev) => ({
      ...prev,
      [category]: prev[category].map((it) =>
        it.id === itemId && !it.locked ? { ...it, active: !it.active } : it
      )
    }));
  };

  const handleDeleteListItem = (category, item) => {
    const val = category === 'blocks' ? item.code : item.name;
    if (item.locked || isListItemUsed(category, val)) {
      setAlertBanner(`No se puede eliminar "${val}" porque es base o está referenciado en OTs. Puedes desactivarlo.`);
      return;
    }
    setLists((prev) => ({
      ...prev,
      [category]: prev[category].filter((it) => it.id !== item.id)
    }));
    const resolved = resolveSupabaseConfig(supabaseCfg);
    if (resolved.isConfigured && isOnline) {
      supabaseRest(resolved, `listas_maestras?id=eq.${encodeURIComponent(item.id)}`, {
        method: 'DELETE'
      }).catch(() => {});
    }
    showToast(`"${val}" eliminado.`);
  };

  // ==========================================================================
  // EXPORTAR / IMPORTAR RESPALDO JSON Y REINICIO DEMO
  // ==========================================================================

  const handleExportBackup = () => {
    const json = JSON.stringify(
      {
        app: 'FitoControl',
        tenant,
        exportedAt: new Date().toISOString(),
        skus,
        lists,
        orders,
        movements
      },
      null,
      2
    );
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-fitocontrol-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo JSON descargado.');
  };

  const handleImportBackup = (e) => {
    if(resolveSupabaseConfig(supabaseCfg).isConfigured){setAlertBanner('Restauración local deshabilitada con Supabase configurado para proteger los datos.');return;}
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.tenant) setTenant(parsed.tenant);
        if (Array.isArray(parsed.skus)) setSkus(parsed.skus);
        if (parsed.lists) setLists(parsed.lists);
        if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
        if (Array.isArray(parsed.movements)) setMovements(parsed.movements);
        showToast('Datos restaurados desde respaldo JSON.');
      } catch {
        setAlertBanner('El archivo JSON no tiene un formato válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    if(resolveSupabaseConfig(supabaseCfg).isConfigured){setAlertBanner('Modo demo deshabilitado con Supabase configurado.');return;}
    setTenant({ farmName: DEFAULT_FARM_NAME, agronomist: RESPONSIBLE_AGRONOMIST });
    setSkus(INITIAL_SKUS);
    setLists(INITIAL_LISTS);
    setOrders(INITIAL_ORDERS);
    setMovements(INITIAL_MOVEMENTS);
    setDraft(createBlankDraftOrder());
    setDetailOrderId(null);
    setConfigModalOpen(false);
    showToast('Datos iniciales restaurados.');
  };

  const handleTestAndSyncSupabase = async () => {
    const resolved = resolveSupabaseConfig(supabaseCfg);
    if (!resolved.isConfigured) {
      setSyncStatus({
        state: 'error',
        message: 'Ingresa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY o configúralas en .env / Vercel.'
      });
      return;
    }

    setSyncStatus({ state: 'loading', message: 'Sincronizando todas las tablas con Supabase...' });
    setCloudBadge('syncing');
    try {
      const counts = await pushAllStateToSupabase(resolved, {
        tenant,
        skus,
        lists,
        orders,
        movements
      });

      cloudReadyRef.current = true;
      setCloudBadge('synced');
      setSupabaseCfg((prev) => ({ ...prev, connected: true }));
      setSyncStatus({
        state: 'ok',
        message: `Sincronizado en BD: ${counts.skus} SKUs, ${counts.orders} OTs y ${counts.movements} movimientos Kardex.`
      });
      showToast('Base de datos Supabase sincronizada al 100%.');
    } catch (err) {
      setCloudBadge('error');
      setSupabaseCfg((prev) => ({ ...prev, connected: false }));
      setSyncStatus({
        state: 'error',
        message: err?.message || 'Error al conectar con Supabase.'
      });
    }
  };

  // ==========================================================================
  // CÁLCULOS DE TABLEROS (CONSUMIDO VS POR GASTAR · PRODUCTOS Y AGUA)
  // ==========================================================================

  const dashboardData = useMemo(() => {
    const weeksSet = new Set();
    const filtered = orders.filter((o) => {
      if (o.status === 'CANCELADA') return false;
      const meta = getIsoDateMeta(o.applicationDate);
      weeksSet.add(String(meta.week));
      if (dashCrewFilter !== 'ALL' && o.crew !== dashCrewFilter) return false;
      if (dashWeekFilter !== 'ALL' && String(meta.week) !== String(dashWeekFilter)) return false;
      if (dashDateFrom && o.applicationDate < dashDateFrom) return false;
      if (dashDateTo && o.applicationDate > dashDateTo) return false;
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
      SÁBADO: { spent: 0, pending: 0 }
    };

    const waterByWeek = {};
    const productsSummary = {};

    filtered.forEach((o) => {
      const comp = computeOrderMatrix(o, skuMap);
      const isAttended = o.status === 'ATENDIDA';
      const ratio = isAttended ? computeOrderExecutionRatio(o, comp) : 0;
      const dayKey = comp.meta.dayName;
      const weekKey = `SEM ${comp.meta.week}`;

      if (!waterByWeek[weekKey]) {
        waterByWeek[weekKey] = { week: comp.meta.week, label: weekKey, spent: 0, pending: 0 };
      }

      const spentWaterOrder = isAttended ? round2(comp.totalWaterAllBlocks * ratio) : 0;
      const pendingWaterOrder = isAttended
        ? round2(comp.totalWaterAllBlocks * (1 - ratio))
        : comp.totalWaterAllBlocks;

      waterSpent = round2(waterSpent + spentWaterOrder);
      waterPending = round2(waterPending + pendingWaterOrder);

      if (waterByDay[dayKey]) {
        waterByDay[dayKey].spent = round2(waterByDay[dayKey].spent + spentWaterOrder);
        waterByDay[dayKey].pending = round2(waterByDay[dayKey].pending + pendingWaterOrder);
      }

      waterByWeek[weekKey].spent = round2(waterByWeek[weekKey].spent + spentWaterOrder);
      waterByWeek[weekKey].pending = round2(waterByWeek[weekKey].pending + pendingWaterOrder);

      comp.requirementsByBlock.forEach((req) => {
        if (!productsSummary[req.skuId]) {
          productsSummary[req.skuId] = {
            skuId: req.skuId,
            cod: req.sku?.COD || req.skuId,
            name: req.sku?.NOMBRE_PRODUCTO || req.skuId,
            um: req.sku?.UM || 'cc',
            spent: 0,
            pending: 0,
            byBlock: {}
          };
        }
        const spentProd = isAttended ? round2(req.totalQty * ratio) : 0;
        const pendingProd = isAttended
          ? round2(req.totalQty * (1 - ratio))
          : req.totalQty;

        productsSummary[req.skuId].spent = round2(productsSummary[req.skuId].spent + spentProd);
        productsSummary[req.skuId].pending = round2(productsSummary[req.skuId].pending + pendingProd);

        const blk = req.blockCode || '—';
        if (!productsSummary[req.skuId].byBlock[blk]) {
          productsSummary[req.skuId].byBlock[blk] = { spent: 0, pending: 0 };
        }
        productsSummary[req.skuId].byBlock[blk].spent = round2(
          productsSummary[req.skuId].byBlock[blk].spent + spentProd
        );
        productsSummary[req.skuId].byBlock[blk].pending = round2(
          productsSummary[req.skuId].byBlock[blk].pending + pendingProd
        );
      });
    });

    return {
      weeks: Array.from(weeksSet).sort((a, b) => Number(a) - Number(b)),
      waterSpent,
      waterPending,
      waterByDay,
      waterByWeek: Object.values(waterByWeek).sort((a, b) => a.week - b.week),
      products: Object.values(productsSummary).sort((a, b) => a.name.localeCompare(b.name))
    };
  }, [orders, skuMap, dashWeekFilter, dashCrewFilter, dashDateFrom, dashDateTo]);

  // ==========================================================================
  // FILTROS Y DERIVADOS DE INTERFAZ
  // ==========================================================================

  const filteredOrders = useMemo(() => {
    const q = otSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (otStatusFilter !== 'ALL' && o.status !== otStatusFilter) return false;
      if (otCrewFilter !== 'ALL' && o.crew !== otCrewFilter) return false;
      if (otDateFilter && o.applicationDate !== otDateFilter) return false;
      if (!q) return true;
      const blocksText = (o.blocks || []).map((b) => b.block).join(' ');
      return `${o.id} ${o.crew} ${blocksText} ${o.observations || ''}`.toLowerCase().includes(q);
    });
  }, [orders, otSearch, otStatusFilter, otCrewFilter, otDateFilter]);

  const filteredSkus = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    if (!q) return skus;
    return skus.filter((s) =>
      `${s.COD} ${s.NOMBRE_PRODUCTO} ${s.INGREDIENTE_ACTIVO} ${s.BLANCO_BIOLOGICO} ${s.REGISTRO_ICA}`
        .toLowerCase()
        .includes(q)
    );
  }, [skus, skuSearch]);

  const printingOrder = useMemo(
    () => printSnapshot?.order || orders.find((o) => o.id === printingOrderId) || null,
    [orders, printingOrderId, printSnapshot]
  );

  const statusBadge = (status) => {
    switch (status) {
      case 'ATENDIDA':
        return 'bg-emerald-100 text-[#15803D] border-emerald-300';
      case 'PENDIENTE':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'POSPUESTA':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'CANCELADA':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const NAV_TABS = [
    { id: 'programming', label: 'Programación', icon: Calendar },
    { id: 'history', label: 'Histórico OT', icon: ClipboardList },
    { id: 'dashboards', label: 'Tableros', icon: BarChart3 },
    { id: 'inventory', label: 'Inventarios', icon: Package },
    { id: 'masters', label: 'Maestros', icon: FlaskConical },
    { id: 'rei', label: 'Control REI', icon: ShieldCheck, badge: activeReiCount }
  ];

  // ==========================================================================
  // PANTALLA DE LOGIN: FITOCONTROL
  // ==========================================================================

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F6F7F5] flex flex-col justify-center items-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-[#15803D] px-6 py-7 text-white text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 mx-auto flex items-center justify-center font-extrabold text-lg tracking-tight">
              FC
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">FitoControl</h1>
              <p className="text-xs text-emerald-100">
                Sistema de Gestión Fitosanitaria, Órdenes de Trabajo y Bodega
              </p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Building2 className="w-3.5 h-3.5 text-[#15803D]" />
                {activeFarmName}
              </span>
              <span className="text-slate-500">{activeAgronomist}</span>
            </div>

            {loginError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Usuario</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Ingrese su usuario"
                  value={loginUser}
                  onChange={(e) => {
                    setLoginUser(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Contraseña</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type={showLoginPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  value={loginPass}
                  onChange={(e) => {
                    setLoginPass(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]/30 focus:border-[#15803D]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  className="absolute right-2.5 top-2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title={showLoginPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803D] text-white font-bold text-xs hover:bg-[#166534] transition shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Iniciar Sesión en FitoControl</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500">
            FitoControl · Control Técnico Agrícola y Trazabilidad
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // VISTA EXCLUSIVA DE IMPRESIÓN / PDF HORIZONTAL (@media print)
  // ==========================================================================

  if (printingOrder) {
    const version=printSnapshot||printingOrder.versions?.at(-1);
    const printComp = version?.computed||computeOrderMatrix(printingOrder, skuMap);
    const rowCount=printRequirementsOnly?printComp.requirementsByBlock.length:printComp.blocks.reduce((n,b)=>n+Math.max(1,b.computedItems.length),0);
    return (
      <div className="fc-print-root min-h-screen bg-white text-slate-950 p-4 sm:p-6 print:p-0">
        <style>{`
          .fc-print-content, .fc-print-content * { text-align:center !important; }
          .fc-print-content td,.fc-print-content th { vertical-align:middle !important; overflow-wrap:anywhere; }
          .fc-print-content table { width:100%; table-layout:fixed; }
          .fc-matrix-header-grid { display:grid; grid-template-columns: 2fr 1fr; }
          .fc-matrix-title,.fc-matrix-meta { grid-column:auto !important; }
          .fc-matrix-meta { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
          .fc-matrix-info { display:flex; flex-wrap:wrap; justify-content:space-around; gap:6px; }
          .fc-print-signatures { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; }
          @media print {
            @page { size:A4 landscape; margin:7mm; }
            html, body, #root, .fc-print-root { width:100% !important; min-height:0 !important; height:auto !important; margin:0 !important; padding:0 !important; overflow:visible !important; }
            .fc-print-root { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
            .print-full-sheet { max-width:none !important; width:100% !important; margin:0 !important; padding:0 !important; }
            .fc-print-toolbar { display:none !important; }
            .fc-print-content { width:100% !important; max-width:none !important; margin:0 !important; padding:0 !important; zoom:1 !important; }
            .fc-print-content, .fc-print-content * { text-align:center !important; }
            .fc-print-content table { width:100% !important; table-layout:fixed; border-collapse:collapse; }
            .fc-print-content thead { display:table-header-group; }
            .fc-print-content tr, .fc-print-signatures { break-inside:avoid; page-break-inside:avoid; }
            .fc-print-version { font-size:11px; font-weight:700; margin:0 0 4px !important; }
            .fc-matrix-sheet { box-sizing:border-box; width:100%; max-width:none; padding:4px !important; }
            .fc-matrix-header { margin-bottom:5px !important; break-inside:avoid; }
            .fc-matrix-title { padding:5px !important; }
            .fc-matrix-meta > div { padding:3px !important; }
            .fc-matrix-info { font-size:10px; padding:4px !important; }
            .fc-matrix-table th { font-size:9.5px !important; font-weight:800; line-height:1.15; padding:4px 2px !important; }
            .fc-matrix-table td { font-size:10.5px !important; line-height:1.15; padding:4px 3px !important; overflow-wrap:anywhere; }
            .fc-matrix-table td span,.fc-matrix-table td div { font-size:9px !important; line-height:1.1; }
            .fc-requirements-sheet { box-sizing:border-box; width:100%; padding:9px !important; }
            .fc-requirements-sheet th,.fc-requirements-sheet td { font-size:11px !important; line-height:1.2; padding:5px 6px !important; }
            .fc-requirements-sheet th { font-size:10px !important; }
            .fc-print-signatures { margin-top:8px !important; padding-top:12px !important; font-size:11px !important; }
            .fc-print-content[data-dense="true"] .fc-matrix-table td { font-size:9.5px !important; padding:2px !important; }
            .fc-print-content[data-dense="true"] .fc-matrix-table td span,.fc-print-content[data-dense="true"] .fc-matrix-table td div { font-size:8px !important; }
            .fc-print-content[data-dense="true"] .fc-requirements-sheet td { font-size:10px !important; padding:3px 4px !important; }
          }
        `}</style>
        <div className="print-full-sheet max-w-[1440px] mx-auto space-y-3">
          <div className="fc-print-toolbar flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 print:hidden">
            <button
              onClick={() => {setPrintingOrderId(null);setPrintSnapshot(null);setPrintRequirementsOnly(false);}}
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              ← Volver
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={()=>setPrintRequirementsOnly(false)} className={`px-3 py-2 rounded-lg border text-xs font-bold ${!printRequirementsOnly?'bg-slate-900 text-white':'bg-white text-slate-700'}`}>Planilla de OT</button>
              <button onClick={()=>setPrintRequirementsOnly(true)} className={`px-3 py-2 rounded-lg border text-xs font-bold ${printRequirementsOnly?'bg-slate-900 text-white':'bg-white text-slate-700'}`}>Requerimientos por bloque</button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Imprimir / Guardar PDF
              </button>
            </div>
          </div>
          <div ref={printArea} className="fc-print-content text-center" data-dense={rowCount>26?'true':'false'}>
            <div className="fc-print-version text-center text-xs font-bold">{printingOrder.id} · Versión {version?.revision||printingOrder.revision||1}</div>
            {printRequirementsOnly ? (
              <OrderRequirementsCard
                requirementsByBlock={printComp.requirementsByBlock}
                inventoryBySku={inventoryBySku}
                agronomistName={printingOrder.responsible || activeAgronomist}
                forPrint
              />
            ) : (
              <FieldMatrixSheet
                order={printingOrder}
                computed={printComp}
                crewLabel={printingOrder.crew}
                otLabel={printingOrder.id}
                farmName={version?.farm||activeFarmName}
                agronomistName={printingOrder.responsible || activeAgronomist}
                forPrint
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER PRINCIPAL DE LA PWA
  // ==========================================================================

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-slate-900 flex flex-col">
      <input
        ref={importFileRef}
        type="file"
        accept="application/json"
        onChange={handleImportBackup}
        className="hidden"
      />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#15803D] text-white flex items-center justify-center font-extrabold text-xs shadow-xs shrink-0">
              FC
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  FitoControl
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-[#15803D] truncate max-w-[220px]">
                  {activeFarmName}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Gestión Fitosanitaria, Órdenes de Trabajo y Bodega
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id);
                    if (t.id !== 'history') setDetailOrderId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                  {t.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-white text-[#15803D]' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
              <span className="w-2 h-2 rounded-full bg-[#15803D]" />
              <span className="font-bold text-slate-800">{activeAgronomist}</span>
              <span className="text-slate-500">· Agrónomo</span>
            </div>

            <button
              onClick={() => setIsOnline((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                !isOnline
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : cloudBadge === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                  : cloudBadge === 'syncing'
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-emerald-200 bg-emerald-50 text-[#15803D]'
              }`}
              title="Estado de sincronización con Supabase"
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {!isOnline
                  ? 'Pausado (Local)'
                  : cloudBadge === 'syncing'
                  ? 'Guardando BD...'
                  : cloudBadge === 'synced'
                  ? 'BD Sincronizada'
                  : cloudBadge === 'error'
                  ? 'Error Sync BD'
                  : 'Modo Local'}
              </span>
            </button>

            <button
              onClick={() => setConfigModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#15803D]" />
              <span className="hidden sm:inline">Config / Sync</span>
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {alertBanner && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-3">
          <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>{alertBanner}</span>
            </div>
            <button onClick={() => setAlertBanner(null)} className="p-1 hover:bg-rose-100 rounded cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-10">
        {activeTab === 'programming' && (
          <section className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold text-slate-900">
                    {editDraftId?'Editar '+editDraftId:'Programación Semanal de Aspersión'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                    {editDraftId?'Edición de '+editDraftId:'Consecutivo siguiente: '+nextOtCode}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Responsable técnico: <strong className="text-slate-700">{activeAgronomist} · Agrónomo</strong> · Reparto en 3 tanques (T3 absorbe remanente)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                  <button
                    onClick={() => setProgViewMode('builder')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                      progViewMode === 'builder' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" /> Captura
                  </button>
                  <button
                    onClick={() => setProgViewMode('split')}
                    className={`hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                      progViewMode === 'split' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Captura + Planilla
                  </button>
                  <button
                    onClick={() => setProgViewMode('matrix')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-semibold cursor-pointer ${
                      progViewMode === 'matrix' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <Table className="w-3.5 h-3.5" /> Planilla de Aspersión
                  </button>
                </div>

                <button
                  onClick={handleClearProgrammingSheet}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> {editDraftId?'Cancelar edición':'Limpiar hoja'}
                </button>

                <button
                  onClick={handleOpenAssignModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] shadow-xs cursor-pointer"
                >
                  <span>{editDraftId?'Revisar y guardar cambios':'Guardar y Asignar'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-[#15803D]/30">
                <label className="block text-[10px] font-bold uppercase text-[#15803D] mb-1">
                  Fecha de Programación
                </label>
                <input
                  type="date"
                  value={draft.planningDate}
                  onChange={(e) => setDraft({ ...draft, planningDate: e.target.value })}
                  className="w-full bg-white border border-emerald-300 rounded px-2.5 py-1.5 font-semibold"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-purple-50/80 border border-[#6B21A8]/30">
                <label className="block text-[10px] font-bold uppercase text-[#6B21A8] mb-1">
                  Fecha de Aplicación
                </label>
                <input
                  type="date"
                  value={draft.applicationDate}
                  onChange={(e) => setDraft({ ...draft, applicationDate: e.target.value })}
                  className="w-full bg-white border border-purple-300 rounded px-2.5 py-1.5 font-semibold"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-[#15803D]/30">
                <span className="block text-[10px] font-bold uppercase text-[#15803D]">
                  Año · Semana · Día
                </span>
                <div className="mt-1.5 text-sm font-extrabold text-slate-900">
                  {draft.applicationDate
                    ? `${draftComputed.meta.year} · SEM ${draftComputed.meta.week} · ${draftComputed.meta.dayName}`
                    : '—'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-[#15803D]/30">
                <span className="block text-[10px] font-bold uppercase text-[#15803D]">
                  Volumen Total Orden
                </span>
                <div className="mt-1.5 text-sm font-extrabold text-[#15803D] tabular-nums">
                  {draftComputed.totalWaterAllBlocks.toLocaleString('es-CO')} L ({draftComputed.totalBedsAllBlocks} camas)
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-purple-50/80 border border-[#6B21A8]/30">
                <label className="block text-[10px] font-bold uppercase text-[#6B21A8] mb-1">
                  Observaciones de la Orden
                </label>
                <input
                  value={draft.observations}
                  onChange={(e) => setDraft({ ...draft, observations: e.target.value })}
                  placeholder="Indicaciones operativas..."
                  className="w-full bg-white border border-purple-300 rounded px-2.5 py-1.5"
                />
              </div>
            </div>

            {editDraftId&&<div className="bg-white border rounded-xl p-3 flex flex-wrap gap-3 text-xs">
              <label>Responsable<input className="block border p-2 rounded" value={draft.responsible||''} onChange={e=>setDraft(p=>({...p,responsible:e.target.value}))}/></label>
              <label>Cuadrilla<select className="block border p-2 rounded" value={draft.crew} onChange={e=>setDraft(p=>({...p,crew:e.target.value}))}>{[...new Set([draft.crew,...lists.crews.map(c=>c.name)])].map(c=><option key={c}>{c}</option>)}</select></label>
              <label>Estado<select className="block border p-2 rounded" value={draft.status} onChange={e=>setDraft(p=>({...p,status:e.target.value}))}>{[...new Set([draft.status,...lists.statuses.map(c=>c.name)])].map(c=><option key={c}>{c}</option>)}</select></label>
              <label>Fecha/hora ejecutada<input className="block border p-2 rounded" type="datetime-local" value={draft.executedAt?new Date(new Date(draft.executedAt).getTime()-new Date(draft.executedAt).getTimezoneOffset()*60000).toISOString().slice(0,16):''} onChange={e=>setDraft(p=>({...p,executedAt:e.target.value?new Date(e.target.value).toISOString():null}))}/></label>
            </div>}
            <FcTotals rows={draftComputed.requirements} inventory={draftInventory}/>
            <details open className="bg-white rounded-xl border p-2"><summary className="cursor-pointer text-xs font-bold p-2">Detalle de requerimientos por bloque</summary><OrderRequirementsCard requirementsByBlock={draftComputed.requirementsByBlock} inventoryBySku={draftInventory} onPrint={openDraftPrint}/></details>

            <div
              className={
                progViewMode === 'split'
                  ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
                  : 'space-y-5'
              }
            >
              {(progViewMode === 'builder' || progViewMode === 'split') && (
                <div className={progViewMode === 'split' ? 'xl:col-span-5 space-y-4' : 'space-y-4'}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      Bloques de la Orden ({draft.blocks.length})
                    </h2>
                    <button
                      onClick={() => {const b=createBlankDraftBlock(draft.blocks.length+1);setDraft(prev=>({...prev,blocks:[...prev.blocks,b]}));requestAnimationFrame(()=>document.getElementById(b.id)?.scrollIntoView({block:'start',behavior:'smooth'}));}}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6B21A8] text-white text-xs font-semibold hover:bg-purple-900 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar Bloque
                    </button>
                  </div>

                  {[...draftComputed.blocks].reverse().map((b, bIdx) => {
                    const reiLock = reiStatusList.find((r) => r.blockCode === b.block && r.locked);
                    const rawDraftBlock = draft.blocks.find(x=>x.id===b.id) || b;
                    return (
                      <div
                        key={b.id} id={b.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-2xs"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-purple-100 text-[#6B21A8] font-bold text-xs">
                              Bloque #{draft.blocks.length-bIdx} {b.block ? `· ${b.block}` : ''}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              {b.totalWater.toLocaleString('es-CO')} L · T1:{b.tank1Water} / T2:{b.tank2Water} / T3:{b.tank3Water}
                            </span>
                          </div>
                          {draft.blocks.length > 1 && (
                            <button
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  blocks: prev.blocks.filter((x) => x.id !== b.id)
                                }))
                              }
                              className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                              title="Quitar bloque"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {editDraftId&&<div className="flex gap-2 text-xs">{[b.tank1Water,b.tank2Water,b.tank3Water].map((w,i)=>w>0?<label key={i}><input type="checkbox" checked={draft.tanksExecutedByBlock?.[b.id]?.[i]!==false} onChange={e=>{const checked=e.target.checked;setDraft(p=>{const a=[...(p.tanksExecutedByBlock?.[b.id]||[true,true,true])];a[i]=checked;return {...p,tanksExecutedByBlock:{...p.tanksExecutedByBlock,[b.id]:a}};});}}/> Agua {i+1} ejecutada</label>:null)}</div>}
                        {reiLock && (
                          <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-lg px-3 py-2 text-[11px] flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 shrink-0 text-amber-700" />
                            <span>
                              <strong>Aviso REI en Bloque {b.block} (no bloquea programación):</strong>{' '}
                              {reiLock.remainingHours}h restantes ({reiLock.restrictiveProduct}).
                            </span>
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                          <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                            <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                              BLOQUE
                            </label>
                            <div className="flex gap-1">
                              <select
                                value={lists.blocks.some((x) => x.code === rawDraftBlock.block) ? rawDraftBlock.block : ''}
                                onChange={(e) => {
                                  if (e.target.value) handleSelectReferenceBlock(b.id, e.target.value);
                                }}
                                className="w-16 bg-white border border-purple-300 rounded px-1 py-1 text-[11px]"
                                title="Seleccionar bloque registrado"
                              >
                                <option value="">Lista</option>
                                {lists.blocks
                                  .filter((x) => x.active)
                                  .map((x) => (
                                    <option key={x.id} value={x.code}>
                                      {x.code}
                                    </option>
                                  ))}
                              </select>
                              <input
                                value={rawDraftBlock.block}
                                placeholder="Ej: 20"
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { block: e.target.value.toUpperCase() })
                                }
                                className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-bold"
                              />
                            </div>
                          </div>

                          <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                            <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                              NAVES
                            </label>
                            <input
                              value={rawDraftBlock.bays}
                              placeholder="Ej: 1 A LA 10"
                              onChange={(e) => updateDraftBlock(b.id, { bays: e.target.value })}
                              className="w-full bg-white border border-purple-300 rounded px-2 py-1"
                            />
                          </div>

                          <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                            <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                              TOTAL CAMAS
                            </label>
                            <input
                              type="number"
                              min="1"
                              placeholder="0"
                              value={rawDraftBlock.beds}
                              onChange={(e) =>
                                updateDraftBlock(b.id, {
                                  beds: e.target.value === '' ? '' : Number(e.target.value)
                                })
                              }
                              className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-bold tabular-nums"
                            />
                          </div>

                          <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                            <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                              LITRO / CAMA
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min="0.5"
                              placeholder="0"
                              value={rawDraftBlock.litersPerBed}
                              onChange={(e) =>
                                updateDraftBlock(b.id, {
                                  litersPerBed: e.target.value === '' ? '' : Number(e.target.value)
                                })
                              }
                              className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-bold tabular-nums"
                            />
                          </div>

                          <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                            <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                              CAP. TANQUE (L)
                            </label>
                            <input
                              type="number"
                              min="50"
                              step="10"
                              value={rawDraftBlock.tankCapacity}
                              onChange={(e) =>
                                updateDraftBlock(b.id, {
                                  tankCapacity: e.target.value === '' ? '' : Number(e.target.value)
                                })
                              }
                              className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-semibold tabular-nums"
                            />
                          </div>

                          <div className="p-2 rounded-lg bg-emerald-50/70 border border-[#15803D]/30">
                            <span className="block text-[10px] font-bold text-[#15803D]">
                              TANQUES / AGUA
                            </span>
                            <div className="mt-1 font-extrabold text-slate-900 tabular-nums">
                              {b.numTanks} Tanq · {b.totalWater} L
                            </div>
                          </div>

                          <div className="col-span-2 sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                              <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                                IMPLEMENTO
                              </label>
                              <select
                                value={rawDraftBlock.implement}
                                onChange={(e) => updateDraftBlock(b.id, { implement: e.target.value })}
                                className="w-full bg-white border border-purple-300 rounded px-2 py-1"
                              >
                                <option value="">Seleccionar implemento...</option>
                                {lists.implements
                                  .filter((i) => i.active || i.name === rawDraftBlock.implement)
                                  .map((i) => (
                                    <option key={i.id} value={i.name}>
                                      {i.name}
                                    </option>
                                  ))}
                              </select>
                            </div>

                            <div className="p-2 rounded-lg bg-purple-50/70 border border-[#6B21A8]/30">
                              <label className="block text-[10px] font-bold text-[#6B21A8] mb-1">
                                FORMA DE APLICACIÓN
                              </label>
                              <select
                                value={rawDraftBlock.applicationForm}
                                onChange={(e) =>
                                  updateDraftBlock(b.id, { applicationForm: e.target.value })
                                }
                                className="w-full bg-white border border-purple-300 rounded px-2 py-1"
                              >
                                <option value="">Seleccionar forma...</option>
                                {lists.forms
                                  .filter((f) => f.active || f.name === rawDraftBlock.applicationForm)
                                  .map((f) => (
                                    <option key={f.id} value={f.name}>
                                      {f.name}
                                    </option>
                                  ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700">
                              Mezcla Fitosanitaria ({(rawDraftBlock.items || []).length} fila(s))
                            </span>
                            <button
                              onClick={() => {
                                updateDraftBlock(b.id, {
                                  items: [
                                    ...(rawDraftBlock.items || []),
                                    { skuId: '', doseOverride: '' }
                                  ]
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#15803D] text-[#15803D] text-[11px] font-semibold hover:bg-emerald-50 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Agregar Producto
                            </button>
                          </div>

                          {(rawDraftBlock.items || []).map((rawItem, idx) => {
                            const selectedSku = rawItem.skuId ? skuMap[rawItem.skuId] : null;
                            const doseNum = Number(
                              rawItem.doseOverride !== '' && rawItem.doseOverride !== undefined
                                ? rawItem.doseOverride
                                : selectedSku?.DOSIS_CC_O_GR_X_LITRO || 0
                            );
                            const qtyT1 = selectedSku ? round2(b.tank1Water * doseNum) : 0;
                            const qtyT2 = selectedSku ? round2(b.tank2Water * doseNum) : 0;
                            const qtyT3 = selectedSku ? round2(b.tank3Water * doseNum) : 0;
                            const totalProd = round2(qtyT1 + qtyT2 + qtyT3);

                            return (
                              <div
                                key={`${b.id}-item-${idx}`}
                                className="rounded-lg border border-slate-200 p-2.5 bg-slate-50/70 space-y-2 text-xs"
                              >
                                <div className="grid grid-cols-12 gap-2 items-end">
                                  <div className="col-span-7">
                                    <label className="block text-[10px] font-bold text-[#6B21A8] mb-0.5">
                                      Producto Comercial
                                    </label>
                                    <select
                                      value={rawItem.skuId}
                                      onChange={(e) => {
                                        const picked = skuMap[e.target.value];
                                        const nextItems = [...rawDraftBlock.items];
                                        nextItems[idx] = {
                                          skuId: e.target.value,
                                          doseOverride: picked ? picked.DOSIS_CC_O_GR_X_LITRO : ''
                                        };
                                        updateDraftBlock(b.id, { items: nextItems });
                                      }}
                                      className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-semibold"
                                    >
                                      <option value="">Seleccionar producto...</option>
                                      {skus
                                        .filter((s) => s.ACTIVO || s.id === rawItem.skuId)
                                        .map((s) => (
                                          <option key={s.id} value={s.id}>
                                            {s.NOMBRE_PRODUCTO} ({s.COD})
                                          </option>
                                        ))}
                                    </select>
                                  </div>

                                  <div className="col-span-4">
                                    <label className="block text-[10px] font-bold text-[#6B21A8] mb-0.5">
                                      Dosis ({selectedSku?.UM || 'cc/gr'}/L)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      placeholder="0.00"
                                      value={rawItem.doseOverride}
                                      onChange={(e) => {
                                        const nextItems = [...rawDraftBlock.items];
                                        nextItems[idx] = {
                                          ...nextItems[idx],
                                          doseOverride:
                                            e.target.value === '' ? '' : Number(e.target.value)
                                        };
                                        updateDraftBlock(b.id, { items: nextItems });
                                      }}
                                      className="w-full bg-white border border-purple-300 rounded px-2 py-1 tabular-nums font-bold"
                                    />
                                  </div>

                                  <div className="col-span-1 flex justify-end">
                                    <button
                                      onClick={() => {
                                        const remaining = rawDraftBlock.items.filter((_, i) => i !== idx);
                                        updateDraftBlock(b.id, {
                                          items:
                                            remaining.length > 0
                                              ? remaining
                                              : [{ skuId: '', doseOverride: '' }]
                                        });
                                      }}
                                      className="p-1.5 text-rose-700 hover:bg-rose-100 rounded cursor-pointer"
                                      title="Quitar fila"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {selectedSku && draftComputed.requirements.some(r=>r.skuId===rawItem.skuId&&fcStockState(round2((draftInventory[r.skuId]?.availableBalance||0)-r.totalQty),r.sku?.STOCK_MINIMO)!=='Disponible')&&<div role="alert" className="text-amber-900 bg-amber-100 rounded p-2">Aviso: revisar disponibilidad para el total de esta OT (bajo, agotado o insuficiente). Puedes continuar.</div>}
                                {selectedSku && (
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-emerald-50/90 border border-emerald-200 rounded p-2 text-[10px] tabular-nums">
                                    {[1, 2, 3].map((tankNo) => {
                                      const field = `qtyTank${tankNo}Manual`;
                                      const calculated = [qtyT1, qtyT2, qtyT3][tankNo - 1];
                                      return (
                                        <label key={tankNo} className="block">
                                          <span className="text-slate-600 font-bold block mb-1">Pesada {tankNo} ({selectedSku.UM})</span>
                                          <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={rawItem[field] ?? calculated}
                                            onChange={(e) => {
                                              const nextItems = [...rawDraftBlock.items];
                                              nextItems[idx] = {
                                                ...nextItems[idx],
                                                [field]: e.target.value === '' ? null : Number(e.target.value)
                                              };
                                              updateDraftBlock(b.id, { items: nextItems });
                                            }}
                                            className="w-full bg-white border border-emerald-300 rounded px-2 py-1 font-bold"
                                          />
                                        </label>
                                      );
                                    })}
                                    <div className="text-right self-end">
                                      <span className="text-slate-500 block">Total</span>
                                      <strong className="text-[#15803D] font-extrabold">
                                        {round2(
                                          Number(rawItem.qtyTank1Manual ?? qtyT1) +
                                          Number(rawItem.qtyTank2Manual ?? qtyT2) +
                                          Number(rawItem.qtyTank3Manual ?? qtyT3)
                                        ).toLocaleString('es-CO')} {selectedSku.UM}
                                      </strong>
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
              )}

              {(progViewMode === 'matrix' || progViewMode === 'split') && (
                <div className={progViewMode === 'split' ? 'xl:col-span-7 space-y-3' : 'space-y-3'}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">
                      Planilla de Aspersión (3 Tanques)
                    </h2>
                    <span className="text-[11px] font-mono text-slate-500">
                      {nextOtCode}
                    </span>
                  </div>
                  <FieldMatrixSheet
                    order={draft}
                    computed={draftComputed}
                    crewLabel={draft.crew||draft.crewPreview || 'POR ASIGNAR'}
                    otLabel={editDraftId||nextOtCode}
                    farmName={activeFarmName}
                    agronomistName={activeAgronomist}
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'history' && (
          <section className="space-y-4">
            {!detailOrderId || !editingOrderDraft ? (
              <>
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-bold text-slate-900">
                      Histórico de Órdenes de Trabajo
                    </h1>
                    <p className="text-xs text-slate-500">
                      Consulta, edición, checklist por tanque, cambio de estado e impresión de órdenes.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        value={otSearch}
                        onChange={(e) => setOtSearch(e.target.value)}
                        placeholder="Buscar OT, bloque..."
                        className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white w-44"
                      />
                    </div>

                    <select
                      value={otCrewFilter}
                      onChange={(e) => setOtCrewFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    >
                      <option value="ALL">Todas las cuadrillas</option>
                      {lists.crews.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={otStatusFilter}
                      onChange={(e) => setOtStatusFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    >
                      <option value="ALL">Todos los estados</option>
                      {lists.statuses.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>

                    <input
                      type="date"
                      value={otDateFilter}
                      onChange={(e) => setOtDateFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    {otDateFilter && (
                      <button
                        onClick={() => setOtDateFilter('')}
                        className="text-slate-500 underline cursor-pointer"
                      >
                        Limpiar fecha
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-xs text-left whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="py-3 px-4">Consecutivo</th>
                        <th className="py-3 px-4">Fecha Prog.</th>
                        <th className="py-3 px-4">Fecha Aplicación</th>
                        <th className="py-3 px-4">Cuadrilla</th>
                        <th className="py-3 px-4">Bloques</th>
                        <th className="py-3 px-4 text-center">Ejecución</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((o) => {
                        const comp = computeOrderMatrix(o, skuMap);
                        const blockNames = comp.blocks.map((b) => b.block).join(', ');
                        const pct = o.status === 'ATENDIDA' ? (o.executionPercent ?? 100) : null;
                        return (
                          <tr key={o.id} className="hover:bg-slate-50/90">
                            <td className="py-3 px-4 font-mono font-extrabold text-[#15803D]">
                              {o.id}
                            </td>
                            <td className="py-3 px-4 tabular-nums text-slate-500">
                              {o.planningDate}
                            </td>
                            <td className="py-3 px-4 tabular-nums font-semibold">
                              {o.applicationDate}{' '}
                              <span className="text-[10px] text-slate-500">
                                ({comp.meta.dayName} · S{comp.meta.week})
                              </span>
                            </td>
                            <td className="py-3 px-4 font-semibold">{o.crew}</td>
                            <td className="py-3 px-4 font-bold text-slate-800">{blockNames}</td>
                            <td className="py-3 px-4 text-center tabular-nums font-bold">
                              {pct !== null ? `${pct}%` : '—'}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge(
                                  o.status
                                )}`}
                              >
                                {o.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openOrderDetail(o)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#15803D] text-white font-semibold hover:bg-[#166534] cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Abrir
                                </button>
                                <button className="border rounded p-1.5" onClick={()=>startDraftEdit(o)}><Pencil className="inline w-3.5 h-3.5"/> Editar completa</button>
                                <button
                                  onClick={() => {setPrintSnapshot(null);setPrintRequirementsOnly(false);setPrintingOrderId(o.id);}}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50 cursor-pointer"
                                >
                                  <Printer className="w-3.5 h-3.5" /> PDF
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              (() => {
                const detailComp = computeOrderMatrix(editingOrderDraft, skuMap);
                const ratio = computeOrderExecutionRatio(editingOrderDraft, detailComp);
                const pct = Math.round(ratio * 1000) / 10;
                return (
                  <div className="space-y-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setDetailOrderId(null);
                            setEditingOrderDraft(null);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                        >
                          ← Volver
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-lg font-extrabold font-mono text-slate-900">
                              {editingOrderDraft.id}
                            </h2>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge(
                                editingOrderDraft.status
                              )}`}
                            >
                              {editingOrderDraft.status}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-300">
                              Ejecución: {pct}%
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Programado el <strong>{editingOrderDraft.planningDate}</strong> por{' '}
                            <strong>{editingOrderDraft.responsible || RESPONSIBLE_AGRONOMIST}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleSaveOrderChanges()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Guardar Cambios
                        </button>
                        <button
                          onClick={() => {
                            handleSaveOrderChanges(null,true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Imprimir PDF
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border rounded p-3 flex flex-wrap gap-2 text-xs"><button className="border p-2 rounded" onClick={()=>startDraftEdit(editingOrderDraft)}>Editar OT completa</button>{(orders.find(o=>o.id===editingOrderDraft.id)?.versions||[]).map(v=><button key={v.revision} className="border p-2 rounded" onClick={()=>{setPrintSnapshot(v);setPrintRequirementsOnly(false);}}>PDF versión {v.revision}</button>)}</div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200">
                          <span className="block text-[10px] font-bold uppercase text-[#15803D] mb-1">
                            Fecha de Programación
                          </span>
                          <div className="font-mono font-bold text-sm text-slate-800">
                            {editingOrderDraft.planningDate}
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-purple-50/70 border border-purple-200">
                          <label className="block text-[10px] font-bold uppercase text-[#6B21A8] mb-1">
                            Fecha de Aplicación
                          </label>
                          <input
                            type="date"
                            value={editingOrderDraft.applicationDate}
                            onChange={(e) =>
                              setEditingOrderDraft({
                                ...editingOrderDraft,
                                applicationDate: e.target.value
                              })
                            }
                            className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-semibold"
                          />
                        </div>

                        <div className="p-2.5 rounded-lg bg-purple-50/70 border border-purple-200">
                          <label className="block text-[10px] font-bold uppercase text-[#6B21A8] mb-1">
                            Cuadrilla Asignada
                          </label>
                          <select
                            value={editingOrderDraft.crew}
                            onChange={(e) =>
                              setEditingOrderDraft({ ...editingOrderDraft, crew: e.target.value })
                            }
                            className="w-full bg-white border border-purple-300 rounded px-2 py-1 font-semibold"
                          >
                            {lists.crews.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                          <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
                            Cambiar Estado Operativo
                          </label>
                          <select
                            value={editingOrderDraft.status}
                            onChange={(e) => setEditingOrderDraft(p=>({...p,status:e.target.value}))}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-bold"
                          >
                            {lists.statuses
                              .filter((s) => s.active || s.name === editingOrderDraft.status)
                              .map((s) => (
                                <option key={s.id} value={s.name}>
                                  {s.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">
                            Checklist de Ejecución por Tanque (al cerrar descontará solo lo marcado)
                          </span>
                          <span className="text-[11px] font-bold text-[#15803D]">
                            Porcentaje calculado: {pct}%
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {detailComp.blocks.map((b) => {
                            const checks = editingOrderDraft.tanksExecutedByBlock?.[b.id] || [true, true, true];
                            const waters = [b.tank1Water, b.tank2Water, b.tank3Water];
                            return (
                              <div
                                key={b.id}
                                className="bg-white border border-slate-200 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2"
                              >
                                <span className="font-bold text-slate-800">
                                  Bloque {b.block} ({b.totalWater} L)
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                  {waters.map((w, idx) =>
                                    w > 0 ? (
                                      <label
                                        key={idx}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-slate-50 cursor-pointer text-[11px]"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={checks[idx] !== false}
                                          onChange={() => toggleTankCheck(b.id, idx)}
                                        />
                                        <span>T{idx + 1} ({w}L)</span>
                                      </label>
                                    ) : null
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Observaciones / Bitácora de Ejecución
                        </label>
                        <input
                          value={editingOrderDraft.observations || ''}
                          onChange={(e) =>
                            setEditingOrderDraft({
                              ...editingOrderDraft,
                              observations: e.target.value
                            })
                          }
                          placeholder="Notas de clima, presión, sobrantes o motivo de posposición..."
                          className="w-full rounded-lg border border-slate-200 px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Pesadas por tanque</h3>
                        <p className="text-[11px] text-slate-500">Los valores se calculan automáticamente; puedes ajustarlos y guardar los cambios de la OT.</p>
                      </div>
                      {detailComp.blocks.map((block) => (
                        <div key={block.id} className="border border-slate-200 rounded-lg p-3 space-y-2">
                          <div className="font-bold text-xs text-slate-800">Bloque {block.block}</div>
                          {block.computedItems.map((item, itemIndex) => {
                            const sourceBlock = editingOrderDraft.blocks.find((b) => b.id === block.id);
                            const sourceIndex = (sourceBlock?.items || []).findIndex((it, idx) =>
                              Boolean(it.skuId) && (sourceBlock.items.slice(0, idx + 1).filter((entry) => Boolean(entry.skuId)).length - 1) === itemIndex
                            );
                            const sourceItem = sourceIndex >= 0 ? sourceBlock.items[sourceIndex] : {};
                            const values = [item.qtyTank1, item.qtyTank2, item.qtyTank3];
                            return (
                              <div key={`${block.id}-${item.skuId}-${itemIndex}`} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                                <div className="sm:col-span-1 text-[11px] font-semibold">{item.sku?.NOMBRE_PRODUCTO || item.skuId}</div>
                                {[1, 2, 3].map((tankNo) => {
                                  const field = `qtyTank${tankNo}Manual`;
                                  return (
                                    <label key={tankNo} className="text-[10px] font-bold text-slate-600">
                                      Pesada {tankNo} ({item.sku?.UM || 'cc/gr'})
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={sourceItem[field] ?? values[tankNo - 1]}
                                        onChange={(e) => {
                                          setEditingOrderDraft((prev) => ({
                                            ...prev,
                                            blocks: prev.blocks.map((b) => b.id !== block.id ? b : {
                                              ...b,
                                              items: (b.items || []).map((it, idx) => idx !== sourceIndex ? it : {
                                                ...it,
                                                [field]: e.target.value === '' ? null : Number(e.target.value)
                                              })
                                            })
                                          }));
                                        }}
                                        className="mt-1 w-full border border-emerald-300 rounded px-2 py-1.5 text-xs font-bold"
                                      />
                                    </label>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>

                    <FcTotals rows={detailComp.requirements} inventory={fcProjection(inventoryBySku,orders.find(o=>o.id===editingOrderDraft.id),editingOrderDraft,skuMap,movements)}/>
                    <OrderRequirementsCard
                      requirementsByBlock={detailComp.requirementsByBlock}
                      inventoryBySku={fcProjection(inventoryBySku,orders.find(o=>o.id===editingOrderDraft.id),editingOrderDraft,skuMap,movements)}
                    />

                    <FieldMatrixSheet
                      order={editingOrderDraft}
                      computed={detailComp}
                      crewLabel={editingOrderDraft.crew}
                      otLabel={editingOrderDraft.id}
                      farmName={activeFarmName}
                      agronomistName={editingOrderDraft.responsible || activeAgronomist}
                    />
                  </div>
                );
              })()
            )}
          </section>
        )}

        {activeTab === 'dashboards' && (
          <section className="space-y-4">
            <FcDashboard orders={orders} skuMap={skuMap} inventory={inventoryBySku}/>
            <FcDashboard orders={orders} skuMap={skuMap} inventory={inventoryBySku} byOrder/>
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Tableros de Consumo (Productos y Agua)
                </h1>
                <p className="text-xs text-slate-500">
                  Comparativo entre lo gastado (OTs atendidas) y lo por gastar (OTs pendientes/pospuestas).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="flex items-center gap-1.5 text-slate-600 font-semibold">
                  Desde
                  <input
                    type="date"
                    value={dashDateFrom}
                    max={dashDateTo || undefined}
                    onChange={(e) => setDashDateFrom(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-normal"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-slate-600 font-semibold">
                  Hasta
                  <input
                    type="date"
                    value={dashDateTo}
                    min={dashDateFrom || undefined}
                    onChange={(e) => setDashDateTo(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-normal"
                  />
                </label>
                {(dashDateFrom || dashDateTo) && (
                  <button
                    onClick={() => { setDashDateFrom(''); setDashDateTo(''); }}
                    className="px-2 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    Limpiar fechas
                  </button>
                )}
                <select
                  value={dashWeekFilter}
                  onChange={(e) => setDashWeekFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                >
                  <option value="ALL">Todas las semanas</option>
                  {dashboardData.weeks.map((w) => (
                    <option key={w} value={w}>
                      Semana {w}
                    </option>
                  ))}
                </select>
                <select
                  value={dashCrewFilter}
                  onChange={(e) => setDashCrewFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                >
                  <option value="ALL">Todas las cuadrillas</option>
                  {lists.crews.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-slate-500 font-semibold">Agua Gastada (Atendidas)</span>
                <div className="text-2xl font-extrabold text-[#15803D] tabular-nums mt-1">
                  {dashboardData.waterSpent.toLocaleString('es-CO')} L
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-slate-500 font-semibold">Agua por Gastar (Pend/Posp)</span>
                <div className="text-2xl font-extrabold text-amber-700 tabular-nums mt-1">
                  {dashboardData.waterPending.toLocaleString('es-CO')} L
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-slate-500 font-semibold">Agua Total Filtrada</span>
                <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                  {round2(dashboardData.waterSpent + dashboardData.waterPending).toLocaleString('es-CO')} L
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-800">
                  Consumo de Agua por Día
                </div>
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 px-4">Día</th>
                      <th className="py-2 px-4 text-right">Gastado (L)</th>
                      <th className="py-2 px-4 text-right">Por Gastar (L)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {Object.entries(dashboardData.waterByDay).map(([day, vals]) => (
                      <tr key={day}>
                        <td className="py-2 px-4 font-semibold">{day}</td>
                        <td className="py-2 px-4 text-right text-[#15803D] font-bold">
                          {vals.spent.toLocaleString('es-CO')}
                        </td>
                        <td className="py-2 px-4 text-right text-amber-800 font-semibold">
                          {vals.pending.toLocaleString('es-CO')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-800">
                  Consumo de Agua por Semana
                </div>
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 px-4">Semana</th>
                      <th className="py-2 px-4 text-right">Gastado (L)</th>
                      <th className="py-2 px-4 text-right">Por Gastar (L)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {dashboardData.waterByWeek.map((row) => (
                      <tr key={row.label}>
                        <td className="py-2 px-4 font-semibold">{row.label}</td>
                        <td className="py-2 px-4 text-right text-[#15803D] font-bold">
                          {row.spent.toLocaleString('es-CO')}
                        </td>
                        <td className="py-2 px-4 text-right text-amber-800 font-semibold">
                          {row.pending.toLocaleString('es-CO')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <div className="px-4 py-3 bg-emerald-50/70 border-b border-emerald-200 text-xs font-bold text-slate-900">
                Productos: Gastado vs. Por Gastar (Desglose por Bloque)
              </div>
              <table className="w-full text-xs text-left whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="py-2.5 px-4">Código</th>
                    <th className="py-2.5 px-4">Producto</th>
                    <th className="py-2.5 px-4 text-right">Gastado</th>
                    <th className="py-2.5 px-4 text-right">Por Gastar</th>
                    <th className="py-2.5 px-4">Desglose por Bloque</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {dashboardData.products.map((p) => {
                    const blocksDetail = Object.entries(p.byBlock)
                      .map(([blk, v]) => `${blk}: ${v.spent}/${v.pending}`)
                      .join(' · ');
                    return (
                      <tr key={p.skuId}>
                        <td className="py-2.5 px-4 font-mono text-slate-600">{p.cod}</td>
                        <td className="py-2.5 px-4 font-bold text-slate-900">{p.name}</td>
                        <td className="py-2.5 px-4 text-right text-[#15803D] font-bold">
                          {p.spent.toLocaleString('es-CO')} {p.um}
                        </td>
                        <td className="py-2.5 px-4 text-right text-amber-800 font-semibold">
                          {p.pending.toLocaleString('es-CO')} {p.um}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 text-[11px]">{blocksDetail}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'inventory' && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Control de Bodega y Kardex
                </h1>
                <p className="text-xs text-slate-500">
                  Balance de entradas, salidas comprometidas, salidas ejecutadas y saldo disponible.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    onClick={() => setInvSubTab('summary')}
                    className={`px-3 py-1.5 rounded-md font-bold cursor-pointer ${
                      invSubTab === 'summary' ? 'bg-[#15803D] text-white' : 'text-slate-600'
                    }`}
                  >
                    Saldos por SKU
                  </button>
                  <button
                    onClick={() => setInvSubTab('kardex')}
                    className={`px-3 py-1.5 rounded-md font-bold cursor-pointer ${
                      invSubTab === 'kardex' ? 'bg-[#15803D] text-white' : 'text-slate-600'
                    }`}
                  >
                    Movimientos Kardex ({movements.length})
                  </button>
                </div>

                <button
                  onClick={() => setEntryModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white font-bold hover:bg-[#166534] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Registrar Entrada
                </button>

                <button
                  onClick={() => setAdjustModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Ajuste (+ / -)
                </button>
              </div>
            </div>

            <div className="bg-white border rounded-xl p-3 space-y-2 text-xs"><div className="flex gap-3 flex-wrap">{['Disponible','Stock bajo','Agotado','Negativo'].map(k=><button key={k} className={fcColor(k)+' border rounded p-2'} onClick={()=>setInvFilter(k)}>{k}: {invCounts[k]||0}</button>)}</div><div className="flex gap-2"><input className="border rounded p-2 flex-1" placeholder="Buscar código, nombre o ingrediente activo" value={invSearch} onChange={e=>setInvSearch(e.target.value)}/><select className="border rounded" value={invFilter} onChange={e=>setInvFilter(e.target.value)}>{['Todos','Disponible','Stock bajo','Agotado','Negativo'].map(k=><option key={k}>{k}</option>)}</select></div></div>
            {invSubTab === 'summary' ? (
              <div className="bg-white border border-slate-200 rounded-xl overflow-auto max-h-[70vh]">
                <table className="w-full text-xs text-left whitespace-nowrap">
                  <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <tr>
                      <th className="py-3 px-4"><button onClick={()=>invSortBy("COD")}>{'Código'} {invSort.key==="COD"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4"><button onClick={()=>invSortBy("NOMBRE_PRODUCTO")}>{'Producto Comercial'} {invSort.key==="NOMBRE_PRODUCTO"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-center"><button onClick={()=>invSortBy("UM")}>{'UM'} {invSort.key==="UM"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-right"><button onClick={()=>invSortBy("entries")}>{'Entradas Acum.'} {invSort.key==="entries"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-right"><button onClick={()=>invSortBy("confirmedOutputs")}>{'Salidas Confirmadas'} {invSort.key==="confirmedOutputs"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-right"><button onClick={()=>invSortBy("netAdjustments")}>{'Ajustes Netos'} {invSort.key==="netAdjustments"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-right bg-slate-100/70"><button onClick={()=>invSortBy("physicalBalance")}>{'Saldo Físico Bodega'} {invSort.key==="physicalBalance"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-right text-amber-900"><button onClick={()=>invSortBy("pendingOutputs")}>{'Salidas Pendientes (OT)'} {invSort.key==="pendingOutputs"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-right bg-emerald-50/70"><button onClick={()=>invSortBy("availableBalance")}>{'Saldo Disponible Real'} {invSort.key==="availableBalance"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                      <th className="py-3 px-4 text-center"><button onClick={()=>invSortBy("estado")}>{'Estado'} {invSort.key==="estado"?(invSort.dir===1?"↑":"↓"):"↕"}</button></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invFiltered.map((s) => {
                      const row = inventoryBySku[s.id];
                      const state=invState(s);const negative = state==="Negativo"||state==="Agotado";
                      const belowMin=state==="Stock bajo";
                      return (
                        <tr key={s.id} className={negative ? 'bg-rose-50/60' : belowMin ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                          <td className="py-3 px-4 font-mono text-slate-600">{s.COD}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{s.NOMBRE_PRODUCTO}</td>
                          <td className="py-3 px-4 text-center uppercase font-mono">{s.UM}</td>
                          <td className="py-3 px-4 text-right tabular-nums text-[#15803D] font-semibold">
                            +{row.entries.toLocaleString('es-CO')}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-slate-700">
                            -{row.confirmedOutputs.toLocaleString('es-CO')}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                            {row.netAdjustments > 0
                              ? `+${row.netAdjustments.toLocaleString('es-CO')}`
                              : row.netAdjustments.toLocaleString('es-CO')}
                          </td>
                          <td className={`py-3 px-4 text-right tabular-nums font-bold ${negative ? 'text-rose-700' : 'bg-slate-50'}`}>
                            {row.physicalBalance.toLocaleString('es-CO')} {s.UM}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums font-semibold text-amber-800">
                            -{row.pendingOutputs.toLocaleString('es-CO')} {s.UM}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums font-extrabold text-slate-900 bg-emerald-50/40">
                            {row.availableBalance.toLocaleString('es-CO')} {s.UM}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {negative ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                {state}
                              </span>
                            ) : belowMin ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                Bajo Mín ({s.STOCK_MINIMO})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-[#15803D]">
                                Disponible
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-auto max-h-[70vh]">
                <table className="w-full text-xs text-left whitespace-nowrap">
                  <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <tr>
                      <th className="py-3 px-4">ID Asiento</th>
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Tipo</th>
                      <th className="py-3 px-4">Producto</th>
                      <th className="py-3 px-4 text-right">Cantidad</th>
                      <th className="py-3 px-4">Referencia</th>
                      <th className="py-3 px-4">Responsable</th>
                      <th className="py-3 px-4">Detalle</th>
                      <th className="py-3 px-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {movements.filter(m=>invFiltered.some(s=>s.id===m.skuId)).map((m) => {
                      const sku = skuMap[m.skuId];
                      const canReverse = !m.reversedBy && m.type !== 'CONTRA_ASIENTO';
                      return (
                        <tr key={m.id} className={m.reversedBy ? 'bg-slate-50 text-slate-400' : 'hover:bg-slate-50'}>
                          <td className="py-2.5 px-4 font-mono font-bold">{m.id}</td>
                          <td className="py-2.5 px-4 tabular-nums">{m.date}</td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                m.type === 'ENTRADA'
                                  ? 'bg-emerald-100 text-[#15803D]'
                                  : m.type === 'SALIDA_OT'
                                  ? 'bg-blue-100 text-blue-900'
                                  : m.type === 'CONTRA_ASIENTO'
                                  ? 'bg-purple-100 text-purple-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {m.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-slate-800">
                            {sku?.NOMBRE_PRODUCTO || m.skuId}
                          </td>
                          <td
                            className={`py-2.5 px-4 text-right tabular-nums font-bold ${
                              m.delta >= 0 ? 'text-[#15803D]' : 'text-rose-700'
                            }`}
                          >
                            {m.delta > 0 ? `+${m.delta.toLocaleString('es-CO')}` : m.delta.toLocaleString('es-CO')}{' '}
                            {sku?.UM}
                          </td>
                          <td className="py-2.5 px-4 font-mono">{m.ref}</td>
                          <td className="py-2.5 px-4 text-slate-700">
                            {m.responsible || RESPONSIBLE_AGRONOMIST}
                          </td>
                          <td className="py-2.5 px-4 max-w-xs truncate" title={m.reason}>
                            {m.reason}
                            {m.reversedBy && (
                              <span className="ml-2 text-rose-700 font-semibold">
                                [Revertido por {m.reversedBy}]
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            {canReverse ? (
                              <button
                                onClick={() => {
                                  setReverseTargetMov(m);
                                  setReverseReason('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" /> Contra-asiento
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'masters' && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Catálogo Técnico de SKUs y Listas Operativas
                </h1>
                <p className="text-xs text-slate-500">
                  Administración de insumos fitosanitarios, equipos, formas de aplicación, cuadrillas y bloques.
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  onClick={() => setMastersSubTab('skus')}
                  className={`px-3.5 py-1.5 rounded-md font-bold cursor-pointer ${
                    mastersSubTab === 'skus' ? 'bg-[#15803D] text-white' : 'text-slate-600'
                  }`}
                >
                  Catálogo de SKUs ({skus.length})
                </button>
                <button
                  onClick={() => setMastersSubTab('lists')}
                  className={`px-3.5 py-1.5 rounded-md font-bold cursor-pointer ${
                    mastersSubTab === 'lists' ? 'bg-[#15803D] text-white' : 'text-slate-600'
                  }`}
                >
                  Listas Operativas
                </button>
              </div>
            </div>

            {mastersSubTab === 'skus' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      value={skuSearch}
                      onChange={(e) => setSkuSearch(e.target.value)}
                      placeholder="Buscar por código, producto, ingrediente, blanco..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                  </div>
                  <button
                    onClick={() => setSkuEditor({ mode: 'create', data: emptySkuTemplate() })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Crear Nuevo SKU
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-xs text-left whitespace-nowrap">
                    <thead className="bg-emerald-50/70 border-b border-slate-200 text-slate-700 font-bold">
                      <tr>
                        <th className="py-2.5 px-3">COD</th>
                        <th className="py-2.5 px-3">NOMBRE PRODUCTO</th>
                        <th className="py-2.5 px-3">CULTIVO</th>
                        <th className="py-2.5 px-3">BLANCO BIOLÓGICO</th>
                        <th className="py-2.5 px-3">INGREDIENTE ACTIVO</th>
                        <th className="py-2.5 px-3 text-right">DOSIS / L</th>
                        <th className="py-2.5 px-3 text-center">CAT. TOX</th>
                        <th className="py-2.5 px-3 text-right">IRES (REI)</th>
                        <th className="py-2.5 px-3 text-right">STOCK MÍN</th>
                        <th className="py-2.5 px-3">ESTADO</th>
                        <th className="py-2.5 px-3 text-right">ACCIONES</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSkus.map((s) => (
                        <tr key={s.id} className={!s.ACTIVO ? 'bg-slate-50 text-slate-400' : 'hover:bg-slate-50'}>
                          <td className="py-2.5 px-3 font-mono font-semibold">{s.COD}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{s.NOMBRE_PRODUCTO}</td>
                          <td className="py-2.5 px-3">{s.CULTIVO}</td>
                          <td className="py-2.5 px-3 font-semibold">{s.BLANCO_BIOLOGICO}</td>
                          <td className="py-2.5 px-3 max-w-[220px] truncate" title={s.INGREDIENTE_ACTIVO}>
                            {s.INGREDIENTE_ACTIVO}
                          </td>
                          <td className="py-2.5 px-3 text-right tabular-nums font-bold">
                            {s.DOSIS_CC_O_GR_X_LITRO} {s.UM}
                          </td>
                          <td className="py-2.5 px-3 text-center font-semibold">{s.CATEGORIA}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">{s.IRES_REENTRADA} h</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">
                            {s.STOCK_MINIMO} {s.UM}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                s.ACTIVO ? 'bg-emerald-50 text-[#15803D]' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {s.ACTIVO ? 'Activo' : 'Archivado'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => setSkuEditor({ mode: 'edit', data: { ...s } })}
                                className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                                title="Editar SKU"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setSkuDeleteTarget(s)}
                                className="p-1.5 rounded border border-slate-200 hover:bg-rose-50 text-rose-700 cursor-pointer"
                                title="Eliminar o Archivar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-3 space-y-1 text-xs">
                  {[
                    { id: 'implements', label: 'IMPLEMENTOS' },
                    { id: 'forms', label: 'FORMAS DE APLICACIÓN' },
                    { id: 'crews', label: 'CUADRILLAS' },
                    { id: 'blocks', label: 'BLOQUES / NAVES REF.' },
                    { id: 'statuses', label: 'ESTADOS DE OT' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveListCategory(cat.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg font-bold flex items-center justify-between cursor-pointer ${
                        activeListCategory === cat.id
                          ? 'bg-[#15803D] text-white'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className="text-[11px] opacity-80">
                        {(lists[cat.id] || []).length}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-9 bg-white border border-slate-200 rounded-xl p-4 space-y-4 text-xs">
                  <form onSubmit={handleAddListItem} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <div className="font-bold text-slate-800 mb-2">
                      Crear nuevo ítem en {activeListCategory.toUpperCase()}
                    </div>
                    {activeListCategory === 'blocks' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end">
                        <div>
                          <label className="block text-[10px] text-slate-600 mb-1">Bloque</label>
                          <input
                            required
                            placeholder="Ej: 14B"
                            value={newBlockRef.code}
                            onChange={(e) => setNewBlockRef({ ...newBlockRef, code: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 font-bold"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-600 mb-1">Naves</label>
                          <input
                            placeholder="1 A LA 12"
                            value={newBlockRef.bays}
                            onChange={(e) => setNewBlockRef({ ...newBlockRef, bays: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-600 mb-1">Camas</label>
                          <input
                            type="number"
                            value={newBlockRef.beds}
                            onChange={(e) => setNewBlockRef({ ...newBlockRef, beds: e.target.value })}
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-600 mb-1">L/Cama</label>
                          <input
                            type="number"
                            value={newBlockRef.defaultLitersPerBed}
                            onChange={(e) =>
                              setNewBlockRef({ ...newBlockRef, defaultLitersPerBed: e.target.value })
                            }
                            className="w-full bg-white border border-slate-300 rounded px-2 py-1.5"
                          />
                        </div>
                        <button
                          type="submit"
                          className="py-1.5 px-3 rounded-lg bg-[#15803D] text-white font-bold hover:bg-[#166534] cursor-pointer"
                        >
                          + Crear
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          required
                          value={newListItemName}
                          onChange={(e) => setNewListItemName(e.target.value)}
                          placeholder="Escribe el nombre del nuevo ítem..."
                          className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 font-medium"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white font-bold hover:bg-[#166534] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Agregar a Lista
                        </button>
                      </div>
                    )}
                  </form>

                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {(lists[activeListCategory] || []).map((item) => {
                      const label =
                        activeListCategory === 'blocks'
                          ? `Bloque ${item.code} · Naves ${item.bays} (${item.beds} camas · ${item.defaultLitersPerBed} L/cama)`
                          : item.name;
                      const val = activeListCategory === 'blocks' ? item.code : item.name;
                      const used = isListItemUsed(activeListCategory, val);

                      return (
                        <div key={item.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${item.active ? 'text-slate-900' : 'line-through text-slate-400'}`}>
                              {label}
                            </span>
                            {item.locked && (
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                Base Sistema
                              </span>
                            )}
                            {used && (
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#15803D] text-[10px] font-semibold">
                                En uso por OT
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {!item.locked && (
                              <button
                                onClick={() => handleToggleListItem(activeListCategory, item.id)}
                                className="px-2.5 py-1 rounded border border-slate-200 text-[11px] font-semibold hover:bg-slate-50 cursor-pointer"
                              >
                                {item.active ? 'Desactivar' : 'Activar'}
                              </button>
                            )}
                            {!item.locked && !used && (
                              <button
                                onClick={() => handleDeleteListItem(activeListCategory, item)}
                                className="p-1.5 rounded border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                title="Eliminar ítem sin uso"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === 'rei' && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Control de Reentrada (REI)
                </h1>
                <p className="text-xs text-slate-500">
                  Aviso preventivo por bloque (no bloquea la programación ni asignación de órdenes).
                </p>
              </div>
              <div className="text-xs text-slate-600 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#15803D]" />
                <span>
                  Corte actual:{' '}
                  {new Date(nowTick).toLocaleString('es-CO', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {reiStatusList.map((r) => (
                <div
                  key={r.blockCode}
                  className={`rounded-xl border p-4 space-y-2.5 bg-white ${
                    r.locked ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold text-slate-900">
                      Bloque {r.blockCode}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        r.locked
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-emerald-50 text-[#15803D] border border-emerald-200'
                      }`}
                    >
                      {r.locked ? `AVISO · ${r.remainingHours}h` : 'HABILITADO'}
                    </span>
                  </div>

                  {r.bays && <div className="text-[11px] text-slate-500">Naves: {r.bays}</div>}

                  {r.hasHistory ? (
                    <div className="text-xs space-y-1 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-slate-500">Última OT:</span>{' '}
                        <strong className="font-mono">{r.orderId}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Producto restrictivo:</span>{' '}
                        <strong>{r.restrictiveProduct}</strong> ({r.iresHours}h)
                      </div>
                      <div>
                        <span className="text-slate-500">Reentrada permitida:</span>{' '}
                        <strong className={r.locked ? 'text-amber-800' : 'text-[#15803D]'}>
                          {new Date(r.allowedEntryAt).toLocaleString('es-CO')}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                      Sin aplicaciones recientes registradas. Ingreso libre.
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-slate-200 grid grid-cols-6">
        {NAV_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id);
                if (t.id !== 'history') setDetailOrderId(null);
              }}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[9px] font-semibold cursor-pointer ${
                active ? 'text-[#15803D] font-bold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[54px]">{t.label}</span>
              {t.badge > 0 && (
                <span className="absolute top-1.5 right-2 w-3.5 h-3.5 rounded-full bg-amber-600 text-white text-[8px] flex items-center justify-center font-bold">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {editReview && <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div className="bg-white rounded-xl max-w-3xl w-full p-5 space-y-3 max-h-[90vh] overflow-auto"><h2 className="font-bold">Confirmar revisión de {editReview.updated.id}</h2>
      <p className="text-xs">Versión {editReview.original.revision||1} → {editReview.updated.revision}. Se conserva la versión anterior.</p>
      <div className="text-xs grid grid-cols-2 gap-2">{['planningDate','applicationDate','crew','responsible','status','observations','executedAt'].filter(k=>editReview.original[k]!==editReview.updated[k]).map(k=><div key={k} className="border p-2 rounded">{({planningDate:'Programación',applicationDate:'Aplicación',crew:'Cuadrilla',responsible:'Responsable',status:'Estado',observations:'Observaciones',executedAt:'Ejecución'})[k]}: {String(editReview.original[k]||'—')} → {String(editReview.updated[k]||'—')}</div>)}</div>
      <details className="text-xs"><summary>Comparar bloques y productos (dosis, agua, pesadas y demás campos)</summary>{[editReview.original,editReview.updated].map((o,i)=><div key={i}><h4 className="font-bold">{i?'Nueva versión':'Anterior'}</h4><FieldMatrixSheet order={o} computed={computeOrderMatrix(o,skuMap)} otLabel={o.id}/></div>)}</details>
      <table className="w-full text-xs text-center"><thead><tr>{['Producto','Kardex (+/−)','Reserva (+/−)','Saldo anterior','Saldo nuevo'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{editReview.impact.map(x=><tr key={x.id} className="border-t"><td>{skuMap[x.id]?.NOMBRE_PRODUCTO||x.id} ({skuMap[x.id]?.UM||'?'})</td><td>{fcFmt(x.delta)}</td><td>{fcFmt(x.reservation)}</td><td>{fcFmt(x.before)}</td><td className={x.after<0?'text-rose-700':''}>{fcFmt(x.after)}</td></tr>)}</tbody></table>
      <p className="text-amber-800 text-xs">Los saldos negativos son avisos; no impiden confirmar.</p>{editReview.error&&<p role="alert" className="text-rose-700">{editReview.error}</p>}
      <div className="flex justify-end gap-2"><button disabled={editSaving} className="border rounded p-2" onClick={()=>setEditReview(null)}>Volver</button><button disabled={editSaving} className="bg-emerald-700 text-white rounded p-2" onClick={confirmOrderReview}>{editSaving?'Guardando…':'Confirmar cambios'}</button></div></div></div>}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-emerald-50/60">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Asignación de Orden de Trabajo · {nextOtCode}
                </h2>
                <p className="text-[11px] text-slate-600">
                  Programado por: <strong>{activeAgronomist} · Agrónomo</strong>
                </p>
              </div>
              <button onClick={() => setAssignModalOpen(false)} className="p-1 hover:bg-slate-200/60 rounded cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                  <label className="block text-[11px] font-bold text-[#6B21A8] mb-1">
                    Cuadrilla Asignada
                  </label>
                  <select
                    value={selectedCrewForOt}
                    onChange={(e) => setSelectedCrewForOt(e.target.value)}
                    className="w-full bg-white border border-purple-300 rounded-lg px-3 py-2 font-bold text-slate-900"
                  >
                    {lists.crews
                      .filter((c) => c.active)
                      .map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-center">
                  <span className="text-slate-500 text-[11px]">Confirmar Orden</span>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    ¿Desea generar la <span className="font-mono text-[#15803D]">{nextOtCode}</span> y asignarla a{' '}
                    <span className="text-[#6B21A8]">{selectedCrewForOt}</span>?
                  </div>
                </div>
              </div>

              <OrderRequirementsCard
                requirementsByBlock={draftComputed.requirementsByBlock}
                inventoryBySku={draftInventory}
              />
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2 text-xs">
              <button
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmGenerateOt} disabled={editSaving}
                className="px-5 py-2 rounded-lg bg-[#15803D] text-white font-bold hover:bg-[#166534] cursor-pointer"
              >
                Sí, Generar {nextOtCode}
              </button>
            </div>
          </div>
        </div>
      )}

      {entryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRegisterEntry}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-bold text-slate-900">Registrar Entrada de Producto</h2>
              <button type="button" onClick={() => setEntryModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Producto (SKU)</label>
              <select
                value={entryForm.skuId}
                onChange={(e) => setEntryForm({ ...entryForm, skuId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white font-semibold"
              >
                {skus.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.NOMBRE_PRODUCTO} ({s.COD} · {s.UM})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cantidad ({skuMap[entryForm.skuId]?.UM})
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={entryForm.qty}
                  onChange={(e) => setEntryForm({ ...entryForm, qty: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fecha Ingreso</label>
                <input
                  type="date"
                  required
                  value={entryForm.date}
                  onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">N° Factura / Remisión</label>
              <input
                required
                placeholder="Ej: FAC-9012"
                value={entryForm.ref}
                onChange={(e) => setEntryForm({ ...entryForm, ref: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Observación</label>
              <input
                placeholder="Proveedor / nota de recepción"
                value={entryForm.note}
                onChange={(e) => setEntryForm({ ...entryForm, note: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEntryModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white font-bold cursor-pointer"
              >
                Confirmar Entrada
              </button>
            </div>
          </form>
        </div>
      )}

      {adjustModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRegisterAdjustment}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-bold text-slate-900">Ajuste de Inventario (+ / -)</h2>
              <button type="button" onClick={() => setAdjustModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Producto (SKU)</label>
              <select
                value={adjustForm.skuId}
                onChange={(e) => setAdjustForm({ ...adjustForm, skuId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white font-semibold"
              >
                {skus.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.NOMBRE_PRODUCTO} ({s.UM})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Diferencia (+ suma / - resta)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={adjustForm.delta}
                  onChange={(e) => setAdjustForm({ ...adjustForm, delta: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={adjustForm.date}
                  onChange={(e) => setAdjustForm({ ...adjustForm, date: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Motivo Obligatorio</label>
              <input
                required
                placeholder="Ej: Diferencia en conteo físico mensual / derrame"
                value={adjustForm.reason}
                onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdjustModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
              >
                Aplicar Ajuste
              </button>
            </div>
          </form>
        </div>
      )}

      {reverseTargetMov && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmContraAsiento}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 space-y-3.5 text-xs"
          >
            <h2 className="text-sm font-bold text-slate-900">
              Anular Movimiento {reverseTargetMov.id} (Contra-asiento)
            </h2>
            <p className="text-slate-600">
              No se borrará el registro original. Se creará un contra-asiento por{' '}
              <strong>
                {-Number(reverseTargetMov.delta)} {skuMap[reverseTargetMov.skuId]?.UM}
              </strong>{' '}
              de <strong>{skuMap[reverseTargetMov.skuId]?.NOMBRE_PRODUCTO}</strong>.
            </p>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Motivo obligatorio de anulación
              </label>
              <input
                required
                value={reverseReason}
                onChange={(e) => setReverseReason(e.target.value)}
                placeholder="Ej: Error de digitación en cantidad de factura..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReverseTargetMov(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-rose-700 text-white font-bold cursor-pointer"
              >
                Generar Contra-asiento
              </button>
            </div>
          </form>
        </div>
      )}

      {skuEditor && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSku}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                {skuEditor.mode === 'create'
                  ? 'Crear Nuevo SKU Fitosanitario'
                  : `Editar SKU · ${skuEditor.data.COD}`}
              </h2>
              <button type="button" onClick={() => setSkuEditor(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                ['CULTIVO', 'CULTIVO'],
                ['COD', 'COD (Código Único)'],
                ['NOMBRE_PRODUCTO', 'NOMBRE PRODUCTO'],
                ['BLANCO_BIOLOGICO', 'BLANCO BIOLÓGICO'],
                ['INGREDIENTE_ACTIVO', 'INGREDIENTE ACTIVO'],
                ['GRUPO_QUIMICO', 'GRUPO QUÍMICO'],
                ['GRUPO_RESISTENCIA', 'GRUPO DE RESISTENCIA (FRAC / IRAC / HRAC)'],
                ['TIPO', 'TIPO'],
                ['CATEGORIA', 'CATEGORÍA TOXICOLÓGICA'],
                ['REGISTRO_ICA', 'REGISTRO ICA']
              ].map(([key, label]) => (
                <div key={key} className={key === 'INGREDIENTE_ACTIVO' ? 'sm:col-span-2' : ''}>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {label}
                  </label>
                  <input
                    value={skuEditor.data[key] ?? ''}
                    onChange={(e) =>
                      setSkuEditor({
                        ...skuEditor,
                        data: { ...skuEditor.data, [key]: e.target.value }
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
              ))}

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  DOSIS CC O GR X LITRO
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={skuEditor.data.DOSIS_CC_O_GR_X_LITRO}
                  onChange={(e) =>
                    setSkuEditor({
                      ...skuEditor,
                      data: { ...skuEditor.data, DOSIS_CC_O_GR_X_LITRO: e.target.value }
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  IRES (REENTRADA HORAS)
                </label>
                <input
                  type="number"
                  min="0"
                  value={skuEditor.data.IRES_REENTRADA}
                  onChange={(e) =>
                    setSkuEditor({
                      ...skuEditor,
                      data: { ...skuEditor.data, IRES_REENTRADA: e.target.value }
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  UM (cc o gr)
                </label>
                <select
                  value={skuEditor.data.UM}
                  onChange={(e) =>
                    setSkuEditor({ ...skuEditor, data: { ...skuEditor.data, UM: e.target.value } })
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white font-bold"
                >
                  <option value="cc">cc</option>
                  <option value="gr">gr</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  STOCK MÍNIMO BODEGA
                </label>
                <input
                  type="number"
                  min="0"
                  value={skuEditor.data.STOCK_MINIMO}
                  onChange={(e) =>
                    setSkuEditor({
                      ...skuEditor,
                      data: { ...skuEditor.data, STOCK_MINIMO: e.target.value }
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 tabular-nums"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSkuEditor(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#15803D] text-white font-bold cursor-pointer"
              >
                Guardar Ficha SKU
              </button>
            </div>
          </form>
        </div>
      )}

      {skuDeleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 space-y-3.5 text-xs">
            <h2 className="text-sm font-bold text-slate-900">
              {isSkuUsed(skuDeleteTarget.id)
                ? skuDeleteTarget.ACTIVO
                  ? 'Archivar SKU con Historial'
                  : 'Reactivar SKU'
                : 'Eliminar SKU'}
            </h2>
            <p className="text-slate-600">
              {isSkuUsed(skuDeleteTarget.id)
                ? `El producto "${skuDeleteTarget.NOMBRE_PRODUCTO}" ya está referenciado en Órdenes de Trabajo o movimientos Kardex.`
                : `¿Confirmas eliminar permanentemente "${skuDeleteTarget.NOMBRE_PRODUCTO}"?`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSkuDeleteTarget(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDeleteOrArchiveSku(skuDeleteTarget)}
                className="px-4 py-2 rounded-lg bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {configModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                Configuración de FitoControl, Respaldo y Supabase
              </h2>
              <button onClick={() => setConfigModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2.5">
                <div className="font-bold text-slate-900">
                  1. Datos de la Finca y Responsable Técnico
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">Nombre de la Finca / Empresa</label>
                    <input
                      value={tenant.farmName}
                      onChange={(e) => setTenant({ ...tenant, farmName: e.target.value.toUpperCase() })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">Agrónomo Responsable</label>
                    <input
                      value={tenant.agronomist}
                      onChange={(e) => setTenant({ ...tenant, agronomist: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="font-bold text-slate-900">2. Respaldo y Restauración JSON</div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar JSON
                  </button>
                  <button
                    onClick={() => importFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Importar JSON
                  </button>
                  <button
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 bg-white font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restaurar Datos Base
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="font-bold text-slate-900">
                  3. Parámetros de Proyecto Supabase
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-600 mb-1">VITE_SUPABASE_URL</label>
                    <input
                      value={supabaseCfg.url}
                      placeholder="https://tu-proyecto.supabase.co"
                      onChange={(e) => setSupabaseCfg({ ...supabaseCfg, url: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">VITE_SUPABASE_ANON_KEY</label>
                    <input
                      type="password"
                      placeholder="sb_publishable_... o eyJ..."
                      value={supabaseCfg.anonKey}
                      onChange={(e) => setSupabaseCfg({ ...supabaseCfg, anonKey: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleTestAndSyncSupabase}
                    disabled={syncStatus.state === 'loading'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5 text-emerald-400" />
                    {syncStatus.state === 'loading'
                      ? 'Sincronizando...'
                      : 'Sincronizar Todo con Supabase'}
                  </button>
                  {syncStatus.message && (
                    <span
                      className={`text-[11px] font-semibold ${
                        syncStatus.state === 'ok'
                          ? 'text-[#15803D]'
                          : syncStatus.state === 'error'
                          ? 'text-rose-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {syncStatus.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    4. Script SQL Listo para SQL Editor de Supabase
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
                      showToast('Script SQL copiado al portapapeles.');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 text-[11px] font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Copiar SQL
                  </button>
                </div>
                <pre className="bg-slate-900 text-emerald-300 p-3 rounded-xl overflow-x-auto text-[11px] font-mono max-h-48">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-5 z-50 bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toast}</span>
        </div>
      )}
    </div>
  );
}