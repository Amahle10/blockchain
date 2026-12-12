import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("HelloworldModule", (m) => {
  const helloWorld = m.contract("HelloWorld", ["Hello, Sepolia!"]);
  return { helloWorld };
});
