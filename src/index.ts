/**
 * CareSplit SDK
 * 
 * TypeScript SDK for interacting with CareSplit smart contracts on Celo
 * 
 * @packageDocumentation
 */

export { CareSplitSDK } from './CareSplitSDK';
export { CareSplitABI } from './abi/CareSplit';
export * from './types';
export * from './utils';

// Re-export commonly used viem utilities
export { parseEther, formatEther, type Address } from 'viem';
