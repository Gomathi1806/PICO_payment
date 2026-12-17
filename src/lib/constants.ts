import { base, baseSepolia } from 'wagmi/chains';

// USDC on Base Mainnet (official Circle address)
export const USDC_MAINNET_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as const;

// USDC on Base Sepolia Testnet (official Circle address)
export const USDC_TESTNET_ADDRESS = '0x036CbD53842c5426634e7929541eC2318f3dCF7e' as const;

// Minimal ERC-20 ABI — only what we need for transfer & balance
export const ERC20_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

// Pico treasury wallet — receives the platform fee.
// Set NEXT_PUBLIC_PICO_TREASURY_ADDRESS in .env. Falls back to zero address (fee disabled) for local dev.
export const PICO_TREASURY_ADDRESS = (
  process.env.NEXT_PUBLIC_PICO_TREASURY_ADDRESS ||
  '0x0000000000000000000000000000000000000000'
) as `0x${string}`;

// Pico's fee on checkout sales: a flat 2.5%. A creator's first sale is free
// (see nextSaleFeeBps in lib/fees), and x402 sales never carry a fee.
export const PICO_FEE_BPS = 250n;

// Until this moment the fee was tiered. Kept so receipts and earnings from
// older sales still add up.
export const FEE_CHANGED_AT = new Date('2026-12-17T19:30:00Z');
export const legacyFeeBps = (priceUSD: number): bigint => {
  if (priceUSD < 10) return 500n;
  if (priceUSD < 50) return 400n;
  if (priceUSD < 100) return 380n;
  return 280n;
};

export const splitFee = (totalUnits: bigint, bps: bigint) => {
  const fee = (totalUnits * bps) / 10000n;
  return { fee, creatorAmount: totalUnits - fee };
};

export const getUSDCConfig = (chainId?: number) => {
  if (chainId === baseSepolia.id) {
    return {
      address: USDC_TESTNET_ADDRESS,
      decimals: 6,
      name: 'Base Sepolia Testnet',
      faucetUrl: 'https://faucet.circle.com/',
    };
  }
  return {
    address: USDC_MAINNET_ADDRESS,
    decimals: 6,
    name: 'Base Mainnet',
    faucetUrl: null,
  };
};
