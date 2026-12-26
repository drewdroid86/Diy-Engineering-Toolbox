import React from 'react';

const lazyTool = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  exportName: keyof T
) =>
  React.lazy(() =>
    loader().then((mod) => ({ default: mod[exportName] as React.ComponentType }))
  );

export const TOOL_REGISTRY: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  // Electrical
  'ohms-law': lazyTool(() => import('../components/tools/OhmsLawTool'), 'OhmsLawTool'),
  'resistor-code': lazyTool(() => import('../components/tools/ResistorCodeTool'), 'ResistorCodeTool'),
  'pwm-calc': lazyTool(() => import('../components/tools/PwmCalculatorTool'), 'PwmCalculatorTool'),
  'capacitor-calc': lazyTool(() => import('../components/tools/CapacitorCalcTool'), 'CapacitorCalcTool'),
  'wire-gauge': lazyTool(() => import('../components/tools/WireGaugeTool'), 'WireGaugeTool'),

  // Mechanical
  'bolt-torque': lazyTool(() => import('../components/tools/TorqueCalculatorTool'), 'TorqueCalculatorTool'),
  'gear-ratio': lazyTool(() => import('../components/tools/GearRatioTool'), 'GearRatioTool'),
  'rpm-speed': lazyTool(() => import('../components/tools/RpmSpeedTool'), 'RpmSpeedTool'),
  'spring-rate': lazyTool(() => import('../components/tools/SpringRateTool'), 'SpringRateTool'),

  // Civil
  'concrete-calc': lazyTool(() => import('../components/tools/ConcreteCalcTool'), 'ConcreteCalcTool'),
  'slope-grade': lazyTool(() => import('../components/tools/SlopeGradeTool'), 'SlopeGradeTool'),
  'rebar-weight': lazyTool(() => import('../components/tools/RebarWeightTool'), 'RebarWeightTool'),
  'flow-rate': lazyTool(() => import('../components/tools/FlowRateTool'), 'FlowRateTool'),
  'beam-load': lazyTool(() => import('../components/tools/BeamLoadTool'), 'BeamLoadTool'),
  'pipe-friction': lazyTool(() => import('../components/tools/PipeFrictionTool'), 'PipeFrictionTool'),
  'asphalt-volume': lazyTool(() => import('../components/tools/AsphaltVolumeTool'), 'AsphaltVolumeTool'),
  'soil-bearing': lazyTool(() => import('../components/tools/SoilBearingTool'), 'SoilBearingTool'),

  // Woodworking
  'board-foot': lazyTool(() => import('../components/tools/BoardFootTool'), 'BoardFootTool'),
  'finish-coverage': lazyTool(() => import('../components/tools/FinishCoverageTool'), 'FinishCoverageTool'),
  'dovetail-angle': lazyTool(() => import('../components/tools/DovetailAngleTool'), 'DovetailAngleTool'),
  'shelf-sag': lazyTool(() => import('../components/tools/ShelfSagTool'), 'ShelfSagTool'),

  // Dev
  'url-encoder': lazyTool(() => import('../components/tools/UrlEncoderTool'), 'UrlEncoderTool'),
  'json-formatter': lazyTool(() => import('../components/tools/JsonFormatterTool'), 'JsonFormatterTool'),
  'regex-tester': lazyTool(() => import('../components/tools/RegexTesterTool'), 'RegexTesterTool'),
  'timestamp-converter': lazyTool(() => import('../components/tools/TimestampConverterTool'), 'TimestampConverterTool'),
  'hash-generator': lazyTool(() => import('../components/tools/HashGeneratorTool'), 'HashGeneratorTool'),
  'base64-tool': lazyTool(() => import('../components/tools/Base64Tool'), 'Base64Tool'),
  'chmod-calc': lazyTool(() => import('../components/tools/ChmodCalcTool'), 'ChmodCalcTool'),
  'http-status': lazyTool(() => import('../components/tools/HttpStatusCodesTool'), 'HttpStatusCodesTool'),
  'curl-builder': lazyTool(() => import('../components/tools/CurlBuilderTool'), 'CurlBuilderTool'),
  'mime-types': lazyTool(() => import('../components/tools/MimeTypesTool'), 'MimeTypesTool'),
  'password-gen': lazyTool(() => import('../components/tools/PasswordGenTool'), 'PasswordGenTool'),
  'jwt-tool': lazyTool(() => import('../components/tools/JwtTool'), 'JwtTool'),
  'caesar-cipher': lazyTool(() => import('../components/tools/CaesarCipherTool'), 'CaesarCipherTool'),
  'color-picker': lazyTool(() => import('../components/tools/ColorPickerTool'), 'ColorPickerTool'),
  'gradient-gen': lazyTool(() => import('../components/tools/GradientGenTool'), 'GradientGenTool'),
  'text-diff': lazyTool(() => import('../components/tools/TextDiffTool'), 'TextDiffTool'),
  'termux-ref': lazyTool(() => import('../components/tools/TermuxRefTool'), 'TermuxRefTool'),

  // AI/ML
  'gemini-assistant': lazyTool(() => import('../components/GeminiAssistant'), 'GeminiAssistant'),
  'token-counter': lazyTool(() => import('../components/tools/TokenCounterTool'), 'TokenCounterTool'),
  'prompt-cost': lazyTool(() => import('../components/tools/PromptCostTool'), 'PromptCostTool'),
  'context-window': lazyTool(() => import('../components/tools/ContextWindowTool'), 'ContextWindowTool'),
  'model-comparison': lazyTool(() => import('../components/tools/ModelComparisonTable'), 'ModelComparisonTable'),

  // General
  'unit-converter': lazyTool(() => import('../components/tools/UnitConverterTool'), 'UnitConverterTool'),
  'level-tool': lazyTool(() => import('../components/tools/LevelTool'), 'LevelTool'),
  'stopwatch': lazyTool(() => import('../components/tools/StopwatchTool'), 'StopwatchTool'),
  'flashlight': lazyTool(() => import('../components/tools/FlashlightTool'), 'FlashlightTool'),

  // Financial
  'loan-calc': lazyTool(() => import('../components/tools/LoanCalculatorTool'), 'LoanCalculatorTool'),
  'compound-interest': lazyTool(() => import('../components/tools/CompoundInterestTool'), 'CompoundInterestTool'),
  'tip-calc': lazyTool(() => import('../components/tools/TipCalculatorTool'), 'TipCalculatorTool'),
  'currency-ref': lazyTool(() => import('../components/tools/CurrencyReferenceTool'), 'CurrencyReferenceTool'),
  'invoice-estimator': lazyTool(() => import('../components/tools/InvoiceEstimatorTool'), 'InvoiceEstimatorTool'),
  'roi-calc': lazyTool(() => import('../components/tools/RoiCalculatorTool'), 'RoiCalculatorTool'),
  'budget-split': lazyTool(() => import('../components/tools/BudgetSplitterTool'), 'BudgetSplitterTool'),
  'break-even': lazyTool(() => import('../components/tools/BreakEvenTool'), 'BreakEvenTool'),
};

export function getToolComponent(id: string) {
  return TOOL_REGISTRY[id] ?? null;
}

export function renderToolElement(id: string): React.ReactNode {
  const Component = TOOL_REGISTRY[id];
  return Component ? React.createElement(Component) : null;
}
