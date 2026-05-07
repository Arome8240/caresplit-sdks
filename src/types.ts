import type { Address } from 'viem';

/**
 * Represents a savings group
 */
export interface Group {
  id: bigint;
  creator: Address;
  contributionAmount: bigint;
  maxMembers: bigint;
  votingThreshold: bigint;
  totalBalance: bigint;
  memberCount: bigint;
  isActive: boolean;
  createdAt: bigint;
}

/**
 * Represents a member in a group
 */
export interface Member {
  memberAddress: Address;
  totalContributed: bigint;
  isActive: boolean;
  joinedAt: bigint;
}

/**
 * Represents a withdrawal request
 */
export interface WithdrawalRequest {
  id: bigint;
  groupId: bigint;
  requester: Address;
  amount: bigint;
  reason: string;
  votesFor: bigint;
  votesAgainst: bigint;
  isExecuted: boolean;
  isApproved: boolean;
  createdAt: bigint;
}

/**
 * Parameters for creating a new group
 */
export interface CreateGroupParams {
  contributionAmount: bigint;
  maxMembers: bigint;
  votingThreshold: bigint;
}

/**
 * Parameters for requesting a withdrawal
 */
export interface RequestWithdrawalParams {
  groupId: bigint;
  amount: bigint;
  reason: string;
}

/**
 * SDK configuration options
 */
export interface CareSplitConfig {
  contractAddress: Address;
  chainId?: number;
}

/**
 * Event types emitted by the contract
 */
export type CareSplitEvent =
  | 'GroupCreated'
  | 'MemberJoined'
  | 'ContributionMade'
  | 'WithdrawalRequested'
  | 'VoteCast'
  | 'FundsReleased';

/**
 * Transaction result with hash and receipt
 */
export interface TransactionResult {
  hash: Address;
  wait: () => Promise<any>;
}
