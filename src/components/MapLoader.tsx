'use client';
import dynamic from 'next/dynamic';

const PetsMap = dynamic(() => import('./PetsMap'), { ssr: false });

export default PetsMap;