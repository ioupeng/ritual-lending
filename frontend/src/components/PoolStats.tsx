"use client";
import { useReadContract } from "wagmi";
import { POOL_ADDRESS, POOL_ABI } from "@/lib/ritual-chain";
import { formatEther } from "viem";

export function PoolStats() {
  const { data: totalDeposits } = useReadContract({ address: POOL_ADDRESS, abi: POOL_ABI, functionName: "totalDeposits" });
  const { data: totalBorrows } = useReadContract({ address: POOL_ADDRESS, abi: POOL_ABI, functionName: "totalBorrows" });
  const { data: utilization } = useReadContract({ address: POOL_ADDRESS, abi: POOL_ABI, functionName: "utilizationRate" });
  const { data: borrowAPR } = useReadContract({ address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getBorrowAPR" });
  const { data: depositAPR } = useReadContract({ address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getDepositAPR" });
  const { data: liquidity } = useReadContract({ address: POOL_ADDRESS, abi: POOL_ABI, functionName: "availableLiquidity" });

  const util = utilization ? Number(utilization * 100n / BigInt(1e18)) / 100 : 0;
  const bAPR = borrowAPR ? Number(borrowAPR) / 100 : 0;
  const dAPR = depositAPR ? Number(depositAPR) / 100 : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      <StatCard icon="💰" title="Total Deposits" value={`${totalDeposits ? parseFloat(formatEther(totalDeposits)).toFixed(2) : "0"} RITUAL`} />
      <StatCard icon="💳" title="Total Borrows" value={`${totalBorrows ? parseFloat(formatEther(totalBorrows)).toFixed(2) : "0"} RITUAL`} />
      <StatCard icon="📈" title="Utilization" value={`${util.toFixed(1)}%`} />
      <StatCard icon="📥" title="Deposit APR" value={`${dAPR.toFixed(2)}%`} sub />
      <StatCard icon="📤" title="Borrow APR" value={`${bAPR.toFixed(2)}%`} sub />
      <StatCard icon="💧" title="Available" value={`${liquidity ? parseFloat(formatEther(liquidity)).toFixed(2) : "0"} RITUAL`} />
    </div>
  );
}

function StatCard({ icon, title, value, sub }: { icon: string; title: string; value: string; sub?: boolean }) {
  return (
    <div className="stat-card">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-xs">{icon}</span>
        <div className="stat-card-title">{title}</div>
      </div>
      {sub ? (
        <div className="font-['Press_Start_2P'] text-[7px] md:text-[8px] text-[#FF69B4]">{value}</div>
      ) : (
        <div className="stat-card-value">{value}</div>
      )}
    </div>
  );
}
