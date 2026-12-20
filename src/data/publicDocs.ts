import { TOOLKIT_VERSION } from '../core/constants';
import { CAPABILITY_DEFINITIONS } from './capabilities';
import { UI_STACK_VALIDATED_ADAPTERS } from './uiStack';

export const PUBLIC_CURRENT_VERSION = TOOLKIT_VERSION;

export const VERIFIED_JS_UI_CAPABILITY_NAMES = [
  'expo-router',
  'expo-linking',
  'expo-constants',
  ...UI_STACK_VALIDATED_ADAPTERS.map((adapter) => adapter.canonicalPackageName),
] as const;

export const PREVIEW_CAPABILITY_DEFINITIONS = CAPABILITY_DEFINITIONS.filter(
  (definition) => definition.supportTier === 'preview',
);

export const EXPERIMENTAL_CAPABILITY_DEFINITIONS = CAPABILITY_DEFINITIONS.filter(
  (definition) => definition.supportTier === 'experimental',
);
