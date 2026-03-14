// Import Flexbit Definitions
import { BlankDefinition } from '../Flexbits/Blank';
import { CalendarDefinition } from '../Flexbits/Calendar';
import { ClockDefinition } from '../Flexbits/Clock';
import { GoogleSearchDefinition } from '../Flexbits/GoogleSearchBar';

import { FlexbitDefinition, CommonSettings } from '@/types';

// Use a more flexible type for the registry to allow different settings types
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const FLEXBIT_REGISTRY: Record<string, FlexbitDefinition<any>> = {
  "Clock": ClockDefinition,
  "GoogleSearch": GoogleSearchDefinition,
  "Calendar": CalendarDefinition,
  "Blank": BlankDefinition,
};

// Helper to get all available flexbit types
export const getAvailableFlexbits = (): string[] => Object.keys(FLEXBIT_REGISTRY);

// Helper to get flexbit definition
export const getFlexbitDefinition = <T extends CommonSettings = CommonSettings>(
  type: string
): FlexbitDefinition<T> | undefined => FLEXBIT_REGISTRY[type] as FlexbitDefinition<T> | undefined;