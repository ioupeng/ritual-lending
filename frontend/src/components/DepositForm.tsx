"use client";
import { useState } from "react";
import { useAccount, useBalance, useReadContract } from "wagmi";
import { useSendTransaction } from "wagmi";
import { parseEther, formatEther, encodeFunctionData } from "viem";
import { POOL_ADDRESS, POOL_ABI } from "@/lib/ritual-chain";

export function DepositForm() {
  const { address, isConnected } = useAccount();
  const [amount, setAmount] = useState("");
  const [tab, setTab] = useState<"deposit" | "withdraw">("deposit");
  const { sendTransactionAsync, isPending } = useSendTransaction();

  const { data: balance } = useBalance({ address });
  const { data: depositBalance } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserDepositBalance",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });

  const walletBal = balance ? parseFloat(balance.formatted) : 0;
  const depositBal = depositBalance ? parseFloat(formatEther(depositBalance)) : 0;

  const handleDeposit = async () => {
    if (!amount || !address) return;
    try {
      const tx = await sendTransactionAsync({
        to: POOL_ADDRESS,
        data: encodeFunctionData({ abi: POOL_ABI, functionName: "deposit" }),
        value: parseEther(amount),
        gas: 200000n,
      });
      alert("✅ DEPOSIT SUBMITTED!\nTX: " + tx.slice(0, 10) + "...");
      setAmount("");
    } catch (e: any) {
      if (e?.message?.includes("rejected")) return;
      alert("⚠ ERROR: " + (e?.shortMessage || e?.message));
    }
  };

  const handleWithdraw = async () => {
    if (!amount || !address) return;
    try {
      const tx = await sendTransactionAsync({
        to: POOL_ADDRESS,
        data: encodeFunctionData({ abi: POOL_ABI, functionName: "withdraw", args: [parseEther(amount)] }),
        gas: 300000n,
      });
      alert("✅ WITHDRAW SUBMITTED!\nTX: " + tx.slice(0, 10) + "...");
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
        <button onClick={() => setTab("deposit")}
          className={`tab-pixel flex-1 ${tab === "deposit" ? "tab-pixel-active" : "tab-pixel-inactive"}`}>
          DEPOSIT
        </button>
        <button onClick={() => setTab("withdraw")}
          className={`tab-pixel flex-1 ${tab === "withdraw" ? "tab-pixel-active" : "tab-pixel-inactive"}`}>
          WITHDRAW
        </button>
      </div>

      {/* Info line */}
      {isConnected && (
        <div className="text-[10px] font-['VT323'] text-[#FF69B4] tracking-wider">
          {tab === "deposit"
            ? `▸ WALLET: ${walletBal.toFixed(4)} RITUAL`
            : `▸ DEPOSITED: ${depositBal.toFixed(4)} RITUAL`
          }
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
        {isConnected && ((tab === "deposit" && walletBal > 0) || (tab === "withdraw" && depositBal > 0)) && (
          <button onClick={() => setAmount((tab === "deposit" ? walletBal : depositBal).toFixed(6))}
            className="btn-pixel px-2.5 py-1 text-[7px] shrink-0"
            style={{ background: '#2D1B4E', color: '#FF69B4' }}>
            MAX
          </button>
        )}
      </div>

      {/* Action button */}
      <button
        onClick={tab === "deposit" ? handleDeposit : handleWithdraw}
        disabled={!isConnected || !amount || isPending}
        className={`btn-pixel w-full py-2.5 text-[8px] md:text-[9px] disabled:opacity-40 ${tab === "deposit" ? "btn-purple" : "btn-orange"}`}
      >
        {isPending
          ? "⏳ CONFIRM IN WALLET..."
          : tab === "deposit"
            ? "💰 DEPOSIT RITUAL"
            : "🏧 WITHDRAW RITUAL"
        }
      </button>
    </div>
  );
}
