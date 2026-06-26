"use client";
import { useAccount, useReadContract } from "wagmi";
import { POOL_ADDRESS, POOL_ABI } from "@/lib/ritual-chain";
import { formatEther } from "viem";

export function PositionCard() {
  const { address, isConnected } = useAccount();

  const { data: deposit } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserDepositBalance",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });
  const { data: borrow } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserBorrowBalance",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });
  const { data: ltv } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserLTV",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });
  const { data: healthy } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "isHealthy",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <span className="text-3xl mb-3">🔒</span>
        <div className="stat-card-title text-[8px]">CONNECT WALLET TO VIEW</div>
        <div className="text-[11px] font-['VT323'] text-[#6B5B8A] mt-1">▸ YOUR POSITION WILL APPEAR HERE</div>
      </div>
    );
  }

  const dep = deposit ? parseFloat(formatEther(deposit)).toFixed(4) : "0";
  const bor = borrow ? parseFloat(formatEther(borrow)).toFixed(4) : "0";
  const ltvVal = ltv ? Number(ltv) / 100 : 0;
  const hasPosition = deposit && deposit > 0n;

  return (
    <div className="space-y-3">
      {/* Deposited row */}
      <div className="flex justify-between items-center">
        <span className="stat-card-title text-[7px] md:text-[8px]">💰 DEPOSITED</span>
        <span className="font-['Press_Start_2P'] text-[7px] md:text-[9px] text-white">{dep} RITUAL</span>
      </div>
      <div className="pixel-divider" />

      {/* Borrowed row */}
      <div className="flex justify-between items-center">
        <span className="stat-card-title text-[7px] md:text-[8px]">💳 BORROWED</span>
        <span className="font-['Press_Start_2P'] text-[7px] md:text-[9px] text-white">{bor} RITUAL</span>
      </div>
      <div className="pixel-divider" />

      {hasPosition ? (
        <>
          {/* LTV row */}
          <div className="flex justify-between items-center">
            <span className="stat-card-title text-[7px] md:text-[8px]">📊 LTV</span>
            <span className="font-['Press_Start_2P'] text-[7px] md:text-[9px] text-white">{ltvVal.toFixed(2)}%</span>
          </div>
          <div className="pixel-divider" />

          {/* Health row */}
          <div className="flex justify-between items-center">
            <span className="stat-card-title text-[7px] md:text-[8px]">❤️ HEALTH</span>
            <span className={`font-['Press_Start_2P'] text-[7px] md:text-[9px] ${healthy ? 'text-[#2ECC71]' : 'text-[#E74C3C]'}`}>
              {healthy ? "✅ HEALTHY" : "⚠ UNHEALTHY"}
            </span>
          </div>
        </>
      ) : (
        <div className="text-[11px] font-['VT323'] text-[#6B5B8A] text-center py-4 border-2 border-dashed border-[#6B5B8A]">
          ▸ NO ACTIVE POSITION<br />
          DEPOSIT TO GET STARTED
        </div>
      )}
    </div>
  );
}
