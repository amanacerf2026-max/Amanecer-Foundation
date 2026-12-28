'use client';

import type { RefObject } from 'react';
import { View, type Drive } from './View';
import { makeDawn } from './dawn';

export default function DawnView(props: { drive: RefObject<Drive>; onReady: () => void }) {
  return <View make={makeDawn} {...props} />;
}
