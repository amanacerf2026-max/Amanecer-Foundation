'use client';

import type { RefObject } from 'react';
import { View, type Drive } from './View';
import { makeRoom } from './room';

export default function RoomView(props: { drive: RefObject<Drive>; onReady: () => void }) {
  return <View make={makeRoom} clear {...props} />;
}
