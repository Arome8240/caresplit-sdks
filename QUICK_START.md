# Quick Start Guide

## Installation

```bash
npm install @caresplit/sdk viem
```

## Basic Setup

```typescript
import { CareSplitSDK, parseEther } from '@caresplit/sdk';
import { createPublicClient, createWalletClient, http } from 'viem';
import { celoAlfajores } from 'viem/chains';

// Create clients
const publicClient = createPublicClient({
  chain: celoAlfajores,
  transport: http(),
});

const walletClient = createWalletClient({
  chain: celoAlfajores,
  transport: http(),
  // Add your account here
});

// Initialize SDK
const sdk = new CareSplitSDK(
  {
    contractAddress: '0x...', // Your contract address
  },
  publicClient,
  walletClient
);
```

## Common Operations

### 1. Create a Group

```typescript
const { groupId } = await sdk.createGroup({
  contributionAmount: parseEther('10'), // 10 CELO
  maxMembers: 5n,
  votingThreshold: 60n, // 60%
});
```

### 2. Join a Group

```typescript
await sdk.joinGroup(groupId);
```

### 3. Make a Contribution

```typescript
const group = await sdk.getGroup(groupId);
await sdk.contribute(groupId, group.contributionAmount);
```

### 4. Request Withdrawal

```typescript
const { requestId } = await sdk.requestWithdrawal({
  groupId: 1n,
  amount: parseEther('5'),
  reason: 'Medical emergency',
});
```

### 5. Vote on Request

```typescript
await sdk.voteOnRequest(requestId, true); // true = approve
```

### 6. Execute Withdrawal

```typescript
await sdk.executeWithdrawal(requestId);
```

## With React & Wagmi

```typescript
import { usePublicClient, useWalletClient } from 'wagmi';
import { CareSplitSDK } from '@caresplit/sdk';
import { useMemo } from 'react';

function useCareSplit() {
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const sdk = useMemo(() => {
    if (!publicClient) return null;
    
    return new CareSplitSDK(
      { contractAddress: '0x...' },
      publicClient,
      walletClient
    );
  }, [publicClient, walletClient]);

  return sdk;
}

// Use in component
function MyComponent() {
  const sdk = useCareSplit();

  const createGroup = async () => {
    if (!sdk) return;
    
    const { groupId } = await sdk.createGroup({
      contributionAmount: parseEther('10'),
      maxMembers: 5n,
      votingThreshold: 60n,
    });
    
    console.log('Group created:', groupId);
  };

  return <button onClick={createGroup}>Create Group</button>;
}
```

## Utility Functions

```typescript
import {
  calculateApprovalPercentage,
  hasMetThreshold,
  isGroupFull,
  shortenAddress,
} from '@caresplit/sdk';

// Check approval percentage
const percentage = calculateApprovalPercentage(request, group);

// Check if can execute
const canExecute = hasMetThreshold(request, group);

// Check if group is full
const isFull = isGroupFull(group);

// Format address
const short = shortenAddress(address); // "0x1234...5678"
```

## Error Handling

```typescript
try {
  await sdk.createGroup({
    contributionAmount: parseEther('10'),
    maxMembers: 5n,
    votingThreshold: 60n,
  });
} catch (error) {
  if (error.message.includes('user rejected')) {
    console.log('User cancelled transaction');
  } else {
    console.error('Transaction failed:', error);
  }
}
```

## Next Steps

- Read the [full documentation](./README.md)
- Check out [examples](./examples/)
- Explore the [API reference](./README.md#api-reference)
