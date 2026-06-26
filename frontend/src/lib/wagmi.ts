"use client";
import { createConfig, http, injected } from "wagmi";
import { ritualChain } from "./ritual-chain";

export const wagmiConfig = createConfig({
  chains: [ritualChain],
  connectors: [injected()],
  transports: {
    [ritualChain.id]: http("https://rpc.ritualfoundation.org"),
  },
});
