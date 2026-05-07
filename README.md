# @caresplit/sdk

> TypeScript SDK for interacting with CareSplit smart contracts on Celo

[![npm version](https://img.shields.io/npm/v/@caresplit/sdk.svg)](https://www.npmjs.com/package/@caresplit/sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📦 Installation

```bash
npm install @caresplit/sdk viem
```

## 🚀 Quick Start

```typescript
import { CareSplitSDK, parseEther } from '@caresplit/sdk';
import { createPublicClient, createWalletClient, http } from 'viem';
import { celo } from 'viem/chains';

// Create clients
const publicClient = createPublicClient({
  chain: celo,
  transport: http(),
});

const walletClient = createWalletClient({
  chain: celo,
  transport: http(),
});

// Initialize SDK
const sdk = new CareSplitSDK(
  {
    contractAddress: '0x...', // Your deployed contract address
  },
  publicClient,
  walletClient
);

// Create a group
const { hash, groupId } = await sdk.createGroup({
  contributionAmount: parseEther('10'), // 10 CELO
  maxMembers: 5n,
  votingThreshold: 60n, // 60%
});

console.log(`Group created! ID: ${groupId}`);
```

## 📚 Features

- ✅ **Type-Safe** - Full TypeScript support with detailed types
- ✅ **Simple API** - Clean, intuitive methods for all contract functions
- ✅ **Utilities** - Helper functions for common operations
- ✅ **Viem Integration** - Built on top of viem for reliability
- ✅ **Well Documented** - Comprehensive JSDoc comments

## 🎯 Core Functionality

### Group Management

```typescript
// Create a group
const { groupId } = await sdk.createGroup({
  contributionAmount: parseEther('10'),
  maxMembers: 5n,
  votingThreshold: 60n,
});

// Join a group
await sdk.joinGroup(groupId);

// Get group details
const group = await sdk.getGroup(groupId);
console.log(`Balance: ${sdk.formatAmount(group.totalBalance)} CELO`);

// Get group members
const members = await sdk.getGroupMembers(groupId);
```

### Contributions

```typescript
// Get group info
const group = await sdk.getGroup(groupId);

// Make a contribution
const hash = await sdk.contribute(groupId, group.contributionAmount);
console.log(`Contributed! Tx: ${hash}`);

// Check member's contribution
const member = await sdk.getMember(groupId, memberAddress);
console.log(`Total contributed: ${sdk.formatAmount(member.totalContributed)}`);
```

### Withdrawal Requests

```typescript
// Request a withdrawal
const { requestId } = await sdk.requestWithdrawal({
  groupId: 1n,
  amount: parseEther('5'),
  reason: 'Medical emergency',
});

// Get request details
const request = await sdk.getRequest(requestId);
console.log(`Votes for: ${request.votesFor}`);
console.log(`Votes against: ${request.votesAgainst}`);
```

### Voting

```typescript
// Vote on a request
await sdk.voteOnRequest(requestId, true); // true = approve

// Check if user has voted
const hasVoted = await sdk.hasVotedOnRequest(requestId, userAddress);

// Execute withdrawal if threshold met
if (hasMetThreshold(request, group)) {
  await sdk.executeWithdrawal(requestId);
}
```

## 🛠️ Utility Functions

```typescript
import {
  calculateApprovalPercentage,
  hasMetThreshold,
  isGroupFull,
  shortenAddress,
  formatTimestamp,
  getRequestStatus,
} from '@caresplit/sdk';

// Calculate approval percentage
const percentage = calculateApprovalPercentage(request, group);
console.log(`Approval: ${percentage}%`);

// Check if threshold is met
const canExecute = hasMetThreshold(request, group);

// Check if group is full
const isFull = isGroupFull(group);

// Format address for display
const short = shortenAddress('0x1234...5678'); // "0x1234...5678"

// Format timestamp
const date = formatTimestamp(group.createdAt);

// Get request status
const status = getRequestStatus(request); // "Pending" | "Approved & Executed" | "Rejected"
```

## 📖 API Reference

### CareSplitSDK

#### Constructor

```typescript
new CareSplitSDK(
  config: CareSplitConfig,
  publicClient: PublicClient,
  walletClient?: WalletClient
)
```

#### Methods

**Group Management**
- `createGroup(params: CreateGroupParams): Promise<{ hash: Address; groupId: bigint }>`
- `joinGroup(groupId: bigint): Promise<Address>`
- `getGroup(groupId: bigint): Promise<Group>`
- `getGroupMembers(groupId: bigint): Promise<Address[]>`
- `getMember(groupId: bigint, address: Address): Promise<Member>`
- `getGroupBalance(groupId: bigint): Promise<bigint>`

**Contributions**
- `contribute(groupId: bigint, amount: bigint): Promise<Address>`

**Withdrawal Requests**
- `requestWithdrawal(params: RequestWithdrawalParams): Promise<{ hash: Address; requestId: bigint }>`
- `getRequest(requestId: bigint): Promise<WithdrawalRequest>`

**Voting**
- `voteOnRequest(requestId: bigint, approve: boolean): Promise<Address>`
- `hasVotedOnRequest(requestId: bigint, voter: Address): Promise<boolean>`
- `executeWithdrawal(requestId: bigint): Promise<Address>`

**Statistics**
- `getTotalGroups(): Promise<bigint>`
- `getTotalRequests(): Promise<bigint>`

**Utilities**
- `formatAmount(amount: bigint): string`
- `parseAmount(amount: string): bigint`

## 🌐 Network Support

The SDK works with any EVM-compatible network. Tested on:

- ✅ Celo Mainnet (Chain ID: 42220)
- ✅ Celo Alfajores Testnet (Chain ID: 44787)
- ✅ Local Hardhat Network

## 💡 Examples

### React Hook Example

```typescript
import { useCareSplit } from './hooks/useCareSplit';

function MyComponent() {
  const { sdk, isLoading } = useCareSplit();

  const createGroup = async () => {
    const { groupId } = await sdk.createGroup({
      contributionAmount: parseEther('10'),
      maxMembers: 5n,
      votingThreshold: 60n,
    });
    console.log('Group created:', groupId);
  };

  return (
    <button onClick={createGroup} disabled={isLoading}>
      Create Group
    </button>
  );
}
```

### Wagmi Integration

```typescript
import { usePublicClient, useWalletClient } from 'wagmi';
import { CareSplitSDK } from '@caresplit/sdk';

function useCareSplitSDK() {
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  return useMemo(() => {
    if (!publicClient) return null;
    
    return new CareSplitSDK(
      { contractAddress: CONTRACT_ADDRESS },
      publicClient,
      walletClient
    );
  }, [publicClient, walletClient]);
}
```

## 🔧 Development

```bash
# Install dependencies
npm install

# Build the SDK
npm run build

# Run tests
npm test

# Type check
npm run typecheck

# Watch mode
npm run dev
```

## 📝 Types

All types are exported and fully documented:

```typescript
import type {
  Group,
  Member,
  WithdrawalRequest,
  CreateGroupParams,
  RequestWithdrawalParams,
  CareSplitConfig,
} from '@caresplit/sdk';
```

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Links

- **Documentation**: [Full API Docs](https://docs.caresplit.io)
- **Smart Contracts**: [caresplit-contract](../caresplit-contract)
- **Frontend**: [caresplit](../caresplit)
- **GitHub**: [CareSplit Repository](https://github.com/caresplit)

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/caresplit/issues)
- **Discord**: [Join our community](https://discord.gg/caresplit)
- **Twitter**: [@CareSplit](https://twitter.com/caresplit)

---

**Built with ❤️ for the Celo community**
