"use client";
import { useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { useSendTransaction } from "wagmi";
import { parseEther, formatEther, encodeFunctionData } from "viem";
import { POOL_ADDRESS, POOL_ABI } from "@/lib/ritual-chain";

export function BorrowForm() {
  const { address, isConnected } = useAccount();
  const [amount, setAmount] = useState("");
  const [tab, setTab] = useState<"borrow" | "repay">("borrow");
  const { sendTransactionAsync, isPending } = useSendTransaction();

  const { data: deposit } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserDepositBalance",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });
  const { data: borrow } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserBorrowBalance",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });
  const { data: collateralFactor } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "collateralFactor",
  });
  const { data: liquidity } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "availableLiquidity",
  });

  const depositBal = deposit ? parseFloat(formatEther(deposit)) : 0;
  const borrowBal = borrow ? parseFloat(formatEther(borrow)) : 0;
  const cf = collateralFactor ? Number(collateralFactor) / 10000 : 0.75;
  const liq = liquidity ? parseFloat(formatEther(liquidity)) : 0;

  const maxBorrow = Math.max(0, depositBal * cf - borrowBal);
  const inputAmt = parseFloat(amount) || 0;
  let error = "";
  if (tab === "borrow" && inputAmt > 0) {
    if (inputAmt > maxBorrow) error = "EXCEEDS MAX BORROW (" + maxBorrow.toFixed(4) + " RITUAL)";
    else if (inputAmt > liq) error = "INSUFFICIENT LIQUIDITY (" + liq.toFixed(4) + " RITUAL)";
  }

  const handleBorrow = async () => {
    if (!amount || !address || error) return;
    try {
      const tx = await sendTransactionAsync({
        to: POOL_ADDRESS,
        data: encodeFunctionData({ abi: POOL_ABI, functionName: "borrow", args: [parseEther(amount)] }),
        gas: 300000n,
      });
      alert("✅ BORROW SUBMITTED!\nTX: " + tx.slice(0, 10) + "...");
      setAmount("");
    } catch (e: any) {
      if (e?.message?.includes("rejected")) return;
      alert("⚠ ERROR: " + (e?.shortMessage || e?.message));
    }
  };

  const handleRepay = async () => {
    if (!amount || !address) return;
    try {
      const tx = await sendTransactionAsync({
        to: POOL_ADDRESS,
        data: encodeFunctionData({ abi: POOL_ABI, functionName: "repay" }),
        value: parseEther(amount),
        gas: 200000n,
      });
      alert("✅ REPAY SUBMITTED!\nTX: " + tx.slice(0, 10) + "...");
      setAmount("");
    } catch (e: any) {
      if (e?.message?.includes("rejected")) return;
      alert("⚠ ERROR: " + (e?.shortMessage || e?.message));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab("borrow")}
          className={`tab-pixel flex-1 ${tab === "borrow" ? "tab-pixel-active" : "tab-pixel-inactive"}`}>
          BORROW
        </button>
        <button onClick={() => setTab("repay")}
          className={`tab-pixel flex-1 ${tab === "repay" ? "tab-pixel-active" : "tab-pixel-inactive"}`}>
          REPAY
        </button>
      </div>

      {/* Info line */}
      {isConnected && (
        <div className="text-[10px] font-['VT323'] tracking-wider">
          {tab === "borrow" ? (
            <span className="text-[#2ECC71]">▸ MAX BORROW: {maxBorrow.toFixed(4)} RITUAL</span>
          ) : (
            <span className="text-[#FF69B4]">▸ DEBT: {borrowBal.toFixed(4)} RITUAL</span>
          )}
        </div>
      )}

      {/* Input row */}
      <div className="flex gap-2">
        <input
          type="number"
          placeholder="AMOUNT IN RITUAL"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="input-pixel flex-1 min-w-0"
          min="0"
          step="0.01"
        />
        {isConnected && ((tab === "borrow" && maxBorrow > 0) || (tab === "repay" && borrowBal > 0)) && (
          <button onClick={() => setAmount((tab === "borrow" ? maxBorrow : borrowBal).toFixed(6))}
            className="btn-pixel px-2.5 py-1 text-[7px] shrink-0"
            style={{ background: '#2D1B4E', color: '#2ECC71' }}>
            MAX
          </button>
        )}
      </div>

      {/* Error message */}
      {error && tab === "borrow" && (
        <div className="text-[9px] font-['VT323'] text-[#E74C3C] border-2 border-[#E74C3C] bg-[#2D1B4E] px-2 py-1">
          ⚠ {error}
        </div>
      )}

      {/* Action button */}
      <button
        onClick={tab === "borrow" ? handleBorrow : handleRepay}
        disabled={!isConnected || !amount || isPending || (tab === "borrow" && !!error)}
        className={`btn-pixel w-full py-2.5 text-[8px] md:text-[9px] disabled:opacity-40 ${tab === "borrow" ? "btn-green" : "btn-orange"}`}
      >
        {isPending
          ? "⏳ CONFIRM IN WALLET..."
          : tab === "borrow"
            ? "🏦 BORROW RITUAL"
            : "💳 REPAY RITUAL"
        }
      </button>
    </div>
  );
}
