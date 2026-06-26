"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { wagmiConfig } from "@/lib/wagmi";
import { useState, useEffect } from "react";
import { useReconnect } from "wagmi";

function WagmiReconnect({ children }: { children: React.ReactNode }) {
  const { reconnect } = useReconnect();

  useEffect(() => {
    // Auto-reconnect on page load
    const timeout = setTimeout(() => reconnect(), 100);
    return () => clearTimeout(timeout);
  }, [reconnect]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <WagmiReconnect>{children}</WagmiReconnect>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
