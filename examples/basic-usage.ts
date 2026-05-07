/**
 * Basic usage example for CareSplit SDK
 */

import { CareSplitSDK, parseEther, formatEther } from '@caresplit/sdk';
import { createPublicClient, createWalletClient, http } from 'viem';
import { celo, celoAlfajores } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

// Configuration
const CONTRACT_ADDRESS = '0x...'; // Replace with your deployed contract
const PRIVATE_KEY = '0x...'; // Replace with your private key
const USE_TESTNET = true;

async function main() {
  // Setup
  const chain = USE_TESTNET ? celoAlfajores : celo;
  const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);

  const publicClient = createPublicClient({
    chain,
    transport: http(),
  });

  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(),
  });

  // Initialize SDK
  const sdk = new CareSplitSDK(
    { contractAddress: CONTRACT_ADDRESS as `0x${string}` },
    publicClient,
    walletClient
  );

  console.log('🚀 CareSplit SDK Example\n');

  // Example 1: Create a Group
  console.log('📝 Creating a new group...');
  const { hash: createHash, groupId } = await sdk.createGroup({
    contributionAmount: parseEther('10'), // 10 CELO per contribution
    maxMembers: 5n, // Max 5 members
    votingThreshold: 60n, // 60% approval needed
  });
  console.log(`✅ Group created! ID: ${groupId}`);
  console.log(`   Transaction: ${createHash}\n`);

  // Example 2: Get Group Details
  console.log('📊 Fetching group details...');
  const group = await sdk.getGroup(groupId);
  console.log(`   Creator: ${group.creator}`);
  console.log(`   Contribution: ${formatEther(group.contributionAmount)} CELO`);
  console.log(`   Members: ${group.memberCount}/${group.maxMembers}`);
  console.log(`   Balance: ${formatEther(group.totalBalance)} CELO`);
  console.log(`   Voting Threshold: ${group.votingThreshold}%\n`);

  // Example 3: Make a Contribution
  console.log('💰 Making a contribution...');
  const contributeHash = await sdk.contribute(groupId, group.contributionAmount);
  console.log(`✅ Contribution made!`);
  console.log(`   Transaction: ${contributeHash}\n`);

  // Example 4: Check Member Details
  console.log('👤 Checking member details...');
  const member = await sdk.getMember(groupId, account.address);
  console.log(`   Total Contributed: ${formatEther(member.totalContributed)} CELO`);
  console.log(`   Active: ${member.isActive}`);
  console.log(`   Joined: ${new Date(Number(member.joinedAt) * 1000).toLocaleString()}\n`);

  // Example 5: Request Withdrawal
  console.log('🏥 Requesting emergency withdrawal...');
  const { hash: requestHash, requestId } = await sdk.requestWithdrawal({
    groupId,
    amount: parseEther('5'),
    reason: 'Medical emergency - hospital bills',
  });
  console.log(`✅ Withdrawal requested! ID: ${requestId}`);
  console.log(`   Transaction: ${requestHash}\n`);

  // Example 6: Get Request Details
  console.log('📋 Fetching request details...');
  const request = await sdk.getRequest(requestId);
  console.log(`   Requester: ${request.requester}`);
  console.log(`   Amount: ${formatEther(request.amount)} CELO`);
  console.log(`   Reason: ${request.reason}`);
  console.log(`   Votes For: ${request.votesFor}`);
  console.log(`   Votes Against: ${request.votesAgainst}`);
  console.log(`   Status: ${request.isExecuted ? 'Executed' : 'Pending'}\n`);

  // Example 7: Vote on Request
  console.log('🗳️  Voting on withdrawal request...');
  const voteHash = await sdk.voteOnRequest(requestId, true); // true = approve
  console.log(`✅ Vote cast!`);
  console.log(`   Transaction: ${voteHash}\n`);

  // Example 8: Check if Voted
  const hasVoted = await sdk.hasVotedOnRequest(requestId, account.address);
  console.log(`   Has voted: ${hasVoted}\n`);

  // Example 9: Get Statistics
  console.log('📈 Platform statistics...');
  const totalGroups = await sdk.getTotalGroups();
  const totalRequests = await sdk.getTotalRequests();
  console.log(`   Total Groups: ${totalGroups}`);
  console.log(`   Total Requests: ${totalRequests}\n`);

  console.log('✨ Example completed successfully!');
}

// Run the example
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
