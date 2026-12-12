import fs from "node:fs";
import { network } from "hardhat";

const deployments = JSON.parse(
  fs.readFileSync("ignition/deployments/chain-11155111/deployed_addresses.json", "utf8")
);
const CONTRACT_ADDRESS = deployments["HelloworldModule#HelloWorld"];

async function main() {
  console.log("Interacting with HelloWorld at:", CONTRACT_ADDRESS);

  const { ethers } = await network.getOrCreate();
  const helloWorld = await ethers.getContractAt("HelloWorld", CONTRACT_ADDRESS);

  console.log("Current message:", await helloWorld.message());

  console.log("Updating message on Sepolia...");
  const tx = await helloWorld.updateMessage("Hello from South Africa!");
  await tx.wait();

  console.log("New message:", await helloWorld.message());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
