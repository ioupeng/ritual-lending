"use client";
import { useState, useRef, useEffect } from "react";
import { useAccount, useConnect, useDisconnect, useSwitchChain, useReadContract } from "wagmi";
import { POOL_ADDRESS, POOL_ABI } from "@/lib/ritual-chain";

export function WalletConnect() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { data: points } = useReadContract({
    address: POOL_ADDRESS, abi: POOL_ABI, functionName: "getUserPoints",
    args: address ? [address] : undefined, query: { enabled: !!address },
  });

  const isWrongChain = isConnected && chainId && chainId !== 1979;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleConnect = () => {
    const c = connectors[0];
    if (!c) { alert("No wallet detected"); return; }
    connect({ connector: c });
  };

  const copyAddress = () => {
    if (address) navigator.clipboard.writeText(address);
  };

  const pts = points ? Number(points) / 1000 : 0;

  if (isConnected && address) {
    if (isWrongChain) {
      return (
        <button onClick={() => switchChain({ chainId: 1979 })}
          className="btn-pixel btn-orange px-3 py-1.5 text-[7px] md:text-[8px]">
          ⚠ SWITCH TO RITUAL CHAIN
        </button>
      );
    }
    return (
      <div className="relative" ref={ref}>
        {/* Trigger button */}
        <button onClick={() => setOpen(!open)}
          className="btn-pixel px-3 py-1.5 text-[7px] md:text-[8px] flex items-center gap-2 min-w-[140px] justify-center"
          style={{ background: '#2D1B4E', color: '#FFF', border: '3px solid #000' }}>
          <span className="pixel-tag">{pts.toFixed(0)} PTS</span>
          <span className="font-['Press_Start_2P'] text-[7px] md:text-[8px]">{address.slice(0, 4)}...{address.slice(-2)}</span>
          <span className={`text-[6px] transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
        </button>

        {/* Dropdown - absolute, right below button */}
        {open && (
          <div className="absolute right-0 top-full mt-1.5 w-64 z-50 retro-window">
            {/* Title bar */}
            <div className="retro-window-title">
              <span className="retro-window-title-text text-[7px]">👤 ACCOUNT</span>
              <button onClick={() => setOpen(false)}
                className="!w-4 !h-4 !border-2 !border-black !bg-white !text-black flex items-center justify-center text-[8px] leading-none">
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="retro-window-body space-y-3">
              {/* Points row */}
              <div className="flex items-center justify-between">
                <span className="stat-card-title text-[7px]">🌟 POINTS</span>
                <span className="font-['Press_Start_2P'] text-[8px] text-[#FFD700]">{pts.toFixed(3)}</span>
              </div>
              <div className="pixel-divider" />

              {/* Address row */}
              <div className="flex items-center justify-between">
                <span className="stat-card-title text-[7px]">🔑 ADDRESS</span>
                <div className="flex items-center gap-2">
                  <span className="font-['Press_Start_2P'] text-[6px] text-white">{address.slice(0, 6)}...{address.slice(-4)}</span>
                  <button onClick={copyAddress}
                    className="btn-pixel px-2 py-0.5 text-[6px]"
                    style={{ background: '#7B2D8E', color: '#FFF' }}>
                    COPY
                  </button>
                </div>
              </div>
              <div className="pixel-divider" />

              {/* Actions */}
              <a href={"https://explorer.ritualfoundation.org/address/" + address}
                 target="_blank" rel="noopener noreferrer"
                 className="btn-pixel btn-purple px-3 py-1.5 text-[7px] w-full inline-block text-center no-underline">
                🔍 VIEW ON EXPLORER
              </a>
              <button onClick={() => disconnect()}
                className="btn-pixel px-3 py-1.5 text-[7px] w-full"
                style={{ background: '#C0392B', color: '#FFF' }}>
                🔌 DISCONNECT
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <button onClick={handleConnect} disabled={isPending}
      className="btn-pixel btn-purple px-3 md:px-4 py-1.5 md:py-2 text-[7px] md:text-[8px] flex items-center gap-2">
      <span>🦊</span>
      <span>{isPending ? "CONNECTING..." : "CONNECT WALLET"}</span>
    </button>
  );
}