import type { Address } from 'viem';
import type { Group, WithdrawalRequest } from './types';

/**
 * Calculate the approval percentage for a withdrawal request
 * 
 * @param request - The withdrawal request
 * @param group - The group the request belongs to
 * @returns Approval percentage (0-100)
 */
export function calculateApprovalPercentage(
  request: WithdrawalRequest,
  group: Group
): number {
  if (group.memberCount === 0n) return 0;
  return Number((request.votesFor * 100n) / group.memberCount);
}

/**
 * Check if a withdrawal request has met the voting threshold
 * 
 * @param request - The withdrawal request
 * @param group - The group the request belongs to
 * @returns True if threshold is met
 */
export function hasMetThreshold(
  request: WithdrawalRequest,
  group: Group
): boolean {
  const approvalPercentage = calculateApprovalPercentage(request, group);
  return approvalPercentage >= Number(group.votingThreshold);
}

/**
 * Check if a group is full
 * 
 * @param group - The group to check
 * @returns True if group is at max capacity
 */
export function isGroupFull(group: Group): boolean {
  return group.memberCount >= group.maxMembers;
}

/**
 * Calculate total votes cast on a request
 * 
 * @param request - The withdrawal request
 * @returns Total number of votes
 */
export function getTotalVotes(request: WithdrawalRequest): bigint {
  return request.votesFor + request.votesAgainst;
}

/**
 * Format a timestamp to a human-readable date
 * 
 * @param timestamp - Unix timestamp in seconds
 * @returns Formatted date string
 */
export function formatTimestamp(timestamp: bigint): string {
  return new Date(Number(timestamp) * 1000).toLocaleString();
}

/**
 * Shorten an Ethereum address for display
 * 
 * @param address - The address to shorten
 * @param chars - Number of characters to show on each side (default: 4)
 * @returns Shortened address (e.g., "0x1234...5678")
 */
export function shortenAddress(address: Address, chars: number = 4): string {
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

/**
 * Calculate the percentage of group capacity filled
 * 
 * @param group - The group to check
 * @returns Percentage filled (0-100)
 */
export function getGroupCapacityPercentage(group: Group): number {
  if (group.maxMembers === 0n) return 0;
  return Number((group.memberCount * 100n) / group.maxMembers);
}

/**
 * Check if a request is pending (not executed)
 * 
 * @param request - The withdrawal request
 * @returns True if pending
 */
export function isRequestPending(request: WithdrawalRequest): boolean {
  return !request.isExecuted;
}

/**
 * Get the status of a withdrawal request
 * 
 * @param request - The withdrawal request
 * @returns Status string
 */
export function getRequestStatus(request: WithdrawalRequest): string {
  if (request.isExecuted) {
    return request.isApproved ? 'Approved & Executed' : 'Rejected';
  }
  return 'Pending';
}

/**
 * Calculate days since a timestamp
 * 
 * @param timestamp - Unix timestamp in seconds
 * @returns Number of days
 */
export function daysSince(timestamp: bigint): number {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - Number(timestamp);
  return Math.floor(diff / 86400);
}

/**
 * Validate voting threshold (must be between 1 and 100)
 * 
 * @param threshold - Threshold percentage
 * @returns True if valid
 */
export function isValidThreshold(threshold: bigint): boolean {
  return threshold > 0n && threshold <= 100n;
}

/**
 * Validate max members (must be at least 2)
 * 
 * @param maxMembers - Maximum number of members
 * @returns True if valid
 */
export function isValidMaxMembers(maxMembers: bigint): boolean {
  return maxMembers >= 2n;
}

/**
 * Validate contribution amount (must be greater than 0)
 * 
 * @param amount - Contribution amount in wei
 * @returns True if valid
 */
export function isValidContributionAmount(amount: bigint): boolean {
  return amount > 0n;
}
