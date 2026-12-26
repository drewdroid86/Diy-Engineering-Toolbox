import React from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Zap,
  Activity,
  Cpu,
  BatteryCharging,
  Cable,
  Wrench,
  Cog,
  Gauge,
  Waves,
  Boxes,
  Triangle,
  Link2,
  Droplets,
  Building2,
  Route,
  Mountain,
  Layers,
  PaintBucket,
  Compass,
  BookOpen,
  Code2,
  Braces,
  Regex,
  Clock,
  Hash,
  Package,
  Lock,
  Globe,
  Terminal,
  FileType,
  KeyRound,
  ShieldCheck,
  Palette,
  Blend,
  GitCompare,
  Smartphone,
  Sparkles,
  Coins,
  Maximize2,
  Table2,
  Ruler,
  MoveHorizontal,
  Timer,
  Flashlight,
  Home,
  TrendingUp,
  Utensils,
  Banknote,
  FileText,
  PiggyBank,
  Scale,
  Pipette,
  Calculator,
} from 'lucide-react';
import type { Category } from '../types';

const TOOL_ICONS: Record<string, LucideIcon> = {
  'ohms-law': Zap,
  'pwm-calc': Activity,
  'resistor-code': Cpu,
  'capacitor-calc': BatteryCharging,
  'wire-gauge': Cable,
  'bolt-torque': Wrench,
  'gear-ratio': Cog,
  'rpm-speed': Gauge,
  'spring-rate': Waves,
  'concrete-calc': Boxes,
  'slope-grade': Triangle,
  'rebar-weight': Link2,
  'flow-rate': Droplets,
  'beam-load': Building2,
  'pipe-friction': Pipette,
  'asphalt-volume': Route,
  'soil-bearing': Mountain,
  'board-foot': Layers,
  'finish-coverage': PaintBucket,
  'dovetail-angle': Compass,
  'shelf-sag': BookOpen,
  'url-encoder': Code2,
  'json-formatter': Braces,
  'regex-tester': Regex,
  'timestamp-converter': Clock,
  'hash-generator': Hash,
  'base64-tool': Package,
  'chmod-calc': Lock,
  'http-status': Globe,
  'curl-builder': Terminal,
  'mime-types': FileType,
  'password-gen': KeyRound,
  'jwt-tool': ShieldCheck,
  'caesar-cipher': Lock,
  'color-picker': Palette,
  'gradient-gen': Blend,
  'text-diff': GitCompare,
  'termux-ref': Smartphone,
  'gemini-assistant': Sparkles,
  'token-counter': Coins,
  'prompt-cost': Sparkles,
  'context-window': Maximize2,
  'model-comparison': Table2,
  'unit-converter': Ruler,
  'level-tool': MoveHorizontal,
  'stopwatch': Timer,
  'flashlight': Flashlight,
  'loan-calc': Home,
  'compound-interest': TrendingUp,
  'tip-calc': Utensils,
  'currency-ref': Banknote,
  'invoice-estimator': FileText,
  'roi-calc': Coins,
  'budget-split': PiggyBank,
  'break-even': Scale,
};

const CATEGORY_FALLBACK: Record<Category, LucideIcon> = {
  All: Wrench,
  Electrical: Zap,
  Mechanical: Cog,
  Civil: Boxes,
  Woodworking: Layers,
  Dev: Terminal,
  'AI/ML': Sparkles,
  Financial: Calculator,
  General: Ruler,
};

export function getToolIcon(id: string, category: Category): LucideIcon {
  return TOOL_ICONS[id] ?? CATEGORY_FALLBACK[category] ?? Wrench;
}

export function renderToolIcon(id: string, category: Category, className: string) {
  const Icon = getToolIcon(id, category);
  return React.createElement(Icon, { className });
}

export function getCategoryTone(category: Category): { bg: string; fg: string } {
  switch (category) {
    case 'Electrical':
      return { bg: 'color-mix(in srgb, #D95D24 14%, transparent)', fg: '#C24D19' };
    case 'Mechanical':
      return { bg: 'color-mix(in srgb, #475569 14%, transparent)', fg: '#475569' };
    case 'Civil':
      return { bg: 'color-mix(in srgb, #1F6E5C 14%, transparent)', fg: '#1F6E5C' };
    case 'Woodworking':
      return { bg: 'color-mix(in srgb, #92400E 14%, transparent)', fg: '#92400E' };
    case 'Dev':
      return { bg: 'color-mix(in srgb, #6D28D9 13%, transparent)', fg: '#6D28D9' };
    case 'AI/ML':
      return { bg: 'color-mix(in srgb, #BE185D 13%, transparent)', fg: '#BE185D' };
    case 'Financial':
      return { bg: 'color-mix(in srgb, #047857 13%, transparent)', fg: '#047857' };
    case 'General':
    default:
      return { bg: 'color-mix(in srgb, #0369A1 13%, transparent)', fg: '#0369A1' };
  }
}
