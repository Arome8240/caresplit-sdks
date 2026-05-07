import {
  type PublicClient,
  type WalletClient,
  type Address,
  parseEther,
  formatEther,
} from 'viem';
import { CareSplitABI } from './abi/CareSplit';
import type {
  CareSplitConfig,
  Group,
  Member,
  WithdrawalRequest,
  CreateGroupParams,
  RequestWithdrawalParams,
  TransactionResult,
} from './types';

/**
 * CareSplit SDK - TypeScript SDK for interacting with CareSplit smart contracts
 * 
 * @example
 * ```typescript
 * import { CareSplitSDK } from '@caresplit/sdk';
 * 
 * const sdk = new CareSplitSDK({
 *   contractAddress: '0x...',
 *   publicClient,
 *   walletClient,
 * });
 * 
 * // Create a group
 * const groupId = await sdk.createGroup({
 *   contributionAmount: parseEther('10'),
 *   maxMembers: 5n,
 *   votingThreshold: 60n,
 * });
 * ```
 */
export class CareSplitSDK {
  private contractAddress: Address;
  private publicClient: PublicClient;
  private walletClient?: WalletClient;

  constructor(
    config: CareSplitConfig,
    publicClient: PublicClient,
    walletClient?: WalletClient
  ) {
    this.contractAddress = config.contractAddress;
    this.publicClient = publicClient;
    this.walletClient = walletClient;
  }

  /**
   * Ensures wallet client is available for write operations
   */
  private ensureWalletClient(): WalletClient {
    if (!this.walletClient) {
      throw new Error('Wallet client is required for this operation');
    }
    return this.walletClient;
  }

  // ============ Group Management ============

  /**
   * Create a new savings group
   * 
   * @param params - Group creation parameters
   * @returns Transaction hash and group ID
   * 
   * @example
   * ```typescript
   * const { hash, groupId } = await sdk.createGroup({
   *   contributionAmount: parseEther('10'),
   *   maxMembers: 5n,
   *   votingThreshold: 60n,
   * });
   * ```
   */
  async createGroup(params: CreateGroupParams): Promise<{ hash: Address; groupId: bigint }> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const { request } = await this.publicClient.simulateContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'createGroup',
      args: [params.contributionAmount, params.maxMembers, params.votingThreshold],
      account,
    });

    const hash = await walletClient.writeContract(request);

    // Wait for transaction and get group ID from event
    const receipt = await this.publicClient.waitForTransactionReceipt({ hash });
    const groupCreatedLog = receipt.logs.find(
      (log) => log.topics[0] === '0x...' // GroupCreated event signature
    );

    const groupId = groupCreatedLog ? BigInt(groupCreatedLog.topics[1] || '0') : 0n;

    return { hash, groupId };
  }

  /**
   * Join an existing group
   * 
   * @param groupId - ID of the group to join
   * @returns Transaction hash
   * 
   * @example
   * ```typescript
   * const hash = await sdk.joinGroup(1n);
   * ```
   */
  async joinGroup(groupId: bigint): Promise<Address> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const { request } = await this.publicClient.simulateContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'joinGroup',
      args: [groupId],
      account,
    });

    return await walletClient.writeContract(request);
  }

  /**
   * Get group details
   * 
   * @param groupId - ID of the group
   * @returns Group information
   * 
   * @example
   * ```typescript
   * const group = await sdk.getGroup(1n);
   * console.log(`Balance: ${formatEther(group.totalBalance)} CELO`);
   * ```
   */
  async getGroup(groupId: bigint): Promise<Group> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getGroup',
      args: [groupId],
    });

    return {
      id: result[0],
      creator: result[1],
      contributionAmount: result[2],
      maxMembers: result[3],
      votingThreshold: result[4],
      totalBalance: result[5],
      memberCount: result[6],
      isActive: result[7],
      createdAt: result[8],
    };
  }

  /**
   * Get all members of a group
   * 
   * @param groupId - ID of the group
   * @returns Array of member addresses
   */
  async getGroupMembers(groupId: bigint): Promise<Address[]> {
    return await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getGroupMembers',
      args: [groupId],
    });
  }

  /**
   * Get member details
   * 
   * @param groupId - ID of the group
   * @param memberAddress - Address of the member
   * @returns Member information
   */
  async getMember(groupId: bigint, memberAddress: Address): Promise<Member> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getMember',
      args: [groupId, memberAddress],
    });

    return {
      memberAddress: result[0],
      totalContributed: result[1],
      isActive: result[2],
      joinedAt: result[3],
    };
  }

  /**
   * Get group balance
   * 
   * @param groupId - ID of the group
   * @returns Total balance in wei
   */
  async getGroupBalance(groupId: bigint): Promise<bigint> {
    return await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getGroupBalance',
      args: [groupId],
    });
  }

  // ============ Contributions ============

  /**
   * Make a contribution to a group
   * 
   * @param groupId - ID of the group
   * @returns Transaction hash
   * 
   * @example
   * ```typescript
   * const group = await sdk.getGroup(1n);
   * const hash = await sdk.contribute(1n, group.contributionAmount);
   * ```
   */
  async contribute(groupId: bigint, amount: bigint): Promise<Address> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const { request } = await this.publicClient.simulateContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'contribute',
      args: [groupId],
      value: amount,
      account,
    });

    return await walletClient.writeContract(request);
  }

  // ============ Withdrawal Requests ============

  /**
   * Request an emergency withdrawal
   * 
   * @param params - Withdrawal request parameters
   * @returns Transaction hash and request ID
   * 
   * @example
   * ```typescript
   * const { hash, requestId } = await sdk.requestWithdrawal({
   *   groupId: 1n,
   *   amount: parseEther('5'),
   *   reason: 'Medical emergency',
   * });
   * ```
   */
  async requestWithdrawal(
    params: RequestWithdrawalParams
  ): Promise<{ hash: Address; requestId: bigint }> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const { request } = await this.publicClient.simulateContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'requestWithdrawal',
      args: [params.groupId, params.amount, params.reason],
      account,
    });

    const hash = await walletClient.writeContract(request);

    // Wait for transaction and get request ID
    const receipt = await this.publicClient.waitForTransactionReceipt({ hash });
    const requestId = 0n; // Extract from event logs

    return { hash, requestId };
  }

  /**
   * Get withdrawal request details
   * 
   * @param requestId - ID of the request
   * @returns Withdrawal request information
   */
  async getRequest(requestId: bigint): Promise<WithdrawalRequest> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getRequest',
      args: [requestId],
    });

    return {
      id: result[0],
      groupId: result[1],
      requester: result[2],
      amount: result[3],
      reason: result[4],
      votesFor: result[5],
      votesAgainst: result[6],
      isExecuted: result[7],
      isApproved: result[8],
      createdAt: result[9],
    };
  }

  // ============ Voting ============

  /**
   * Vote on a withdrawal request
   * 
   * @param requestId - ID of the request
   * @param approve - True to approve, false to reject
   * @returns Transaction hash
   * 
   * @example
   * ```typescript
   * const hash = await sdk.voteOnRequest(1n, true);
   * ```
   */
  async voteOnRequest(requestId: bigint, approve: boolean): Promise<Address> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const { request } = await this.publicClient.simulateContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'voteOnRequest',
      args: [requestId, approve],
      account,
    });

    return await walletClient.writeContract(request);
  }

  /**
   * Check if an address has voted on a request
   * 
   * @param requestId - ID of the request
   * @param voter - Address of the voter
   * @returns True if voted, false otherwise
   */
  async hasVotedOnRequest(requestId: bigint, voter: Address): Promise<boolean> {
    return await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'hasVotedOnRequest',
      args: [requestId, voter],
    });
  }

  /**
   * Execute a withdrawal request if threshold is met
   * 
   * @param requestId - ID of the request
   * @returns Transaction hash
   * 
   * @example
   * ```typescript
   * const hash = await sdk.executeWithdrawal(1n);
   * ```
   */
  async executeWithdrawal(requestId: bigint): Promise<Address> {
    const walletClient = this.ensureWalletClient();
    const [account] = await walletClient.getAddresses();

    const { request } = await this.publicClient.simulateContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'executeWithdrawal',
      args: [requestId],
      account,
    });

    return await walletClient.writeContract(request);
  }

  // ============ Statistics ============

  /**
   * Get total number of groups created
   * 
   * @returns Total groups count
   */
  async getTotalGroups(): Promise<bigint> {
    return await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getTotalGroups',
    });
  }

  /**
   * Get total number of withdrawal requests
   * 
   * @returns Total requests count
   */
  async getTotalRequests(): Promise<bigint> {
    return await this.publicClient.readContract({
      address: this.contractAddress,
      abi: CareSplitABI,
      functionName: 'getTotalRequests',
    });
  }

  // ============ Utilities ============

  /**
   * Format wei amount to human-readable CELO
   * 
   * @param amount - Amount in wei
   * @returns Formatted string
   */
  formatAmount(amount: bigint): string {
    return formatEther(amount);
  }

  /**
   * Parse CELO amount to wei
   * 
   * @param amount - Amount in CELO
   * @returns Amount in wei
   */
  parseAmount(amount: string): bigint {
    return parseEther(amount);
  }
}
