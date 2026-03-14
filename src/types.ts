import { JSX, FC } from 'react';

// ============================================
// Drag & Drop Types
// ============================================
export type DragOperationType = 'NEW' | 'MOVE';

export interface FlexbitDragPayload {
  operation: DragOperationType;
  componentType: string;
  sourceInstanceId?: string;
  draggedSettings?: Record<string, any>;
}

// ============================================
// Common Settings (shared by all flexbits)
// ============================================
export interface CommonSettings {
  scale: number;        // Content size multiplier (0.5 - 2.0)
  bgColor: string;      // Background color/shade
  borderRadius: number; // Corner rounding in px
  opacity: number;      // Container opacity (0 - 1)
}

export const DEFAULT_COMMON_SETTINGS: CommonSettings = {
  scale: 1.0,
  bgColor: 'transparent',
  borderRadius: 16,
  opacity: 1.0,
};

// ============================================
// Flexbit Definition (self-contained module)
// ============================================
export interface FlexbitDefinition<TSettings extends CommonSettings = CommonSettings> {
  type: FlexbitType;
  component: FC<{ settings: TSettings; instanceId: string }>;
  defaultSettings: TSettings;
  settingsPanel: FC<{ settings: TSettings; onChange: (settings: TSettings) => void }>;
  icon?: JSX.Element;
  name: string;
  description?: string;
}

// ============================================
// 1. Base Node (Shared Props)
// ============================================
interface BaseNode {
  instanceId: string;  // Unique ID - links to ComponentStore for leaves
  ratio: number;
}

// ============================================
// 2. Leaf Node (Holds Content)
// ============================================
export interface LeafNode extends BaseNode {
  type: 'leaf';
  component_connected: string; // Component type name (key in registry)
  
  // Explicitly disallow container props to catch bugs
  children?: never;
  split?: never;
}

// ============================================
// 3. Container Node (Holds Splits)
// ============================================
export interface ContainerNode extends BaseNode {
  type: 'container';
  split: 'horizontal' | 'vertical'; // Required for containers
  children: [TreeNode, TreeNode];   // Tuple: Always exactly 2 children
  
  // Explicitly disallow leaf props
  component_connected?: never;
}

// ============================================
// 4. The Union (The Master Type)
// ============================================
export type TreeNode = LeafNode | ContainerNode;

// ============================================
// 5. The Full Tree State
// ============================================
export interface TreeStructure {
  root: TreeNode;
  all_leaves: Array<{ instanceId: string; component: string }>;
}

// ============================================
// 6. Flexbit Type
// ============================================
export type FlexbitType = 'native' | 'remote' | 'exclusive';

// ============================================
// 7. Legacy FlexbitConfig (kept for compatibility)
// ============================================
export interface FlexbitConfig {
  type: FlexbitType;
  component: ({}:any) => JSX.Element;
  url?: string;
  permissions?: string[];
  defaultSettings?: Record<string, any>;
}