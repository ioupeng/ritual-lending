import { WalletConnect } from "@/components/WalletConnect";
import { PoolStats } from "@/components/PoolStats";
import { POOL_ADDRESS } from "@/lib/ritual-chain";
import { DepositForm } from "@/components/DepositForm";
import { BorrowForm } from "@/components/BorrowForm";
import { PositionCard } from "@/components/PositionCard";

export default function Home() {
  return (
    <main className="min-h-screen max-w-6xl mx-auto px-3 py-4 md:px-6 md:py-6 relative">
      {/* Wallet button - positioned at top-right, independent of layout */}
      <div className="absolute top-4 right-3 md:right-6 z-50">
        <WalletConnect />
      </div>

      {/* Taskbar-style top bar */}
      <div className="retro-window mb-4 md:mb-6">
        <div className="retro-window-title">
          <div className="flex items-center gap-3">
            <span className="text-lg md:text-xl" style={{ filter: 'none', imageRendering: 'pixelated' }}>🖥</span>
            <span className="retro-window-title-text text-[7px] md:text-[10px]">RITUAL LENDING POOL v1.0</span>
          </div>
          </div>
        <div className="retro-window-body">
          <div className="text-[12px] md:text-[16px] text-[#FF69B4] font-['VT323'] tracking-wider">
            ▸ single-asset RITUAL lending &amp; borrowing on Ritual Chain
          </div>
        </div>
      </div>

      {/* Desktop icons row */}
      <div className="flex gap-4 md:gap-6 mb-4 md:mb-6 px-2 overflow-x-auto">
        <div className="desktop-icon shrink-0">
          <span className="text-xl">💰</span>
          <span className="desktop-icon-label">deposit</span>
        </div>
        <div className="desktop-icon shrink-0">
          <span className="text-xl">🏦</span>
          <span className="desktop-icon-label">borrow</span>
        </div>
        <div className="desktop-icon shrink-0">
          <span className="text-xl">📊</span>
          <span className="desktop-icon-label">stats</span>
        </div>
        <div className="desktop-icon shrink-0">
          <span className="text-xl">👤</span>
          <span className="desktop-icon-label">position</span>
        </div>
        <div className="desktop-icon shrink-0">
          <span className="text-xl">🔗</span>
          <span className="desktop-icon-label">explorer</span>
        </div>
      </div>

      {/* Pool Stats window */}
      <div className="retro-window mb-4 md:mb-6">
        <div className="retro-window-title">
          <span className="retro-window-title-text text-[7px] md:text-[10px]">📊 POOL STATS</span>
          <div className="retro-window-controls">
            <button>─</button>
            <button>□</button>
            <button>✕</button>
          </div>
        </div>
        <div className="retro-window-body">
          <PoolStats />
        </div>
      </div>

      {/* Main grid: Deposit, Borrow, Position */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 mb-6">
        <div className="retro-window">
          <div className="retro-window-title">
            <span className="retro-window-title-text text-[7px] md:text-[10px]">💰 DEPOSIT / WITHDRAW</span>
            <div className="retro-window-controls">
              <button>─</button>
              <button>□</button>
              <button>✕</button>
            </div>
          </div>
          <div className="retro-window-body">
            <DepositForm />
          </div>
        </div>

        <div className="retro-window">
          <div className="retro-window-title">
            <span className="retro-window-title-text text-[7px] md:text-[10px]">🏦 BORROW / REPAY</span>
            <div className="retro-window-controls">
              <button>─</button>
              <button>□</button>
              <button>✕</button>
            </div>
          </div>
          <div className="retro-window-body">
            <BorrowForm />
          </div>
        </div>

        <div className="retro-window">
          <div className="retro-window-title">
            <span className="retro-window-title-text text-[7px] md:text-[10px]">👤 MY POSITION</span>
            <div className="retro-window-controls">
              <button>─</button>
              <button>□</button>
              <button>✕</button>
            </div>
          </div>
          <div className="retro-window-body">
            <PositionCard />
          </div>
        </div>
      </div>

      {/* Footer - retro status bar */}
      <div className="retro-window">
        <div className="retro-window-body flex flex-col md:flex-row items-start md:items-center justify-between gap-2 text-[10px] md:text-[12px] font-['VT323']">
          <span className="text-[#FF69B4]">▸ CONTRACT: {POOL_ADDRESS.slice(0, 10)}...{POOL_ADDRESS.slice(-4)}</span>
          <div className="flex gap-4">
            <a href={"https://explorer.ritualfoundation.org/address/" + POOL_ADDRESS}
               target="_blank" rel="noopener noreferrer"
               className="btn-pixel btn-purple px-3 py-1.5 text-[7px] md:text-[8px] inline-block no-underline">
              🔍 VIEW ON EXPLORER
            </a>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="mt-2 text-center">
        <span className="text-[8px] font-['Press_Start_2P'] text-[#6B5B8A]">
          RITUAL CHAIN ● {new Date().getFullYear()} ● ALL RIGHTS RESERVED
        </span>
      </div>
    </main>
  );
}
