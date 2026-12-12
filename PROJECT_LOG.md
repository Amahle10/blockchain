# Blockchain Development & Deployment Log

A complete, end-to-end record of setting up Git SSH authentication, initializing a Hardhat 3 smart contract project, resolving configuration and deployment errors, deploying to the Ethereum Sepolia testnet, and interacting with the live contract.

---

## 1. Git & SSH Authentication Setup (Ubuntu)

To stop Git from prompting for a username and password over HTTPS, we configured SSH key authentication and forced Git to use SSH globally.

1. **Generate an Ed25519 SSH key:**
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```
2. **Start the SSH agent and add the key:**
   ```bash
   eval "\$(ssh-agent -s)"
   ssh-add ~/.ssh/id_ed25519
   ```
3. **Link the public key to GitHub:**
   Printed `~/.ssh/id_ed25519.pub` and added it under **GitHub -> Settings -> SSH and GPG keys**.
4. **Force Git to use SSH instead of HTTPS:**
   ```bash
   git config --global url."git@github.com:".insteadOf "https://github.com"
   ssh -T git@github.com
   ```

### Git Errors Faced & Resolutions
* **Password prompts persisted after `ssh-keygen`:** The repository remote was still using `https://` and the new public key hadn't been added to GitHub yet. Resolved by linking the public key on GitHub and setting the global `insteadOf` rule.
* **`! [rejected] main -> main (fetch first / non-fast-forward)` & `fatal: Need to specify how to reconcile divergent branches`:** Local `main` and remote `origin/main` had separate commits. Resolved by rebasing local commits onto the remote branch before pushing:
  ```bash
  git pull --rebase origin main
  git push -u origin main
  ```

---

## 2. Hardhat 3 Project Initialization & Smart Contract

1. **Initialize Hardhat 3:**
   ```bash
   mkdir -p ~/blockchain && cd ~/blockchain
   npm init -y
   npm install --save-dev hardhat
   npx hardhat --init
   ```
2. **Create `contracts/Helloworld.sol`:**
   ```solidity
   // SPDX-License-Identifier: MIT
   pragma solidity ^0.8.28;

   contract HelloWorld {
       string public message;

       constructor(string memory _initialMessage) {
           message = _initialMessage;
       }

       function updateMessage(string memory _newMessage) public {
           message = _newMessage;
       }
   }
   ```

---

## 3. RPC Provider, Keystore & Hardhat Configuration

1. **Alchemy Sepolia RPC URL:** Created an Ethereum app on Alchemy (with **Node API** enabled) and copied the **Ethereum Sepolia** HTTPS endpoint (`https://alchemy.com<API_KEY>`).
2. **Testnet Wallet & Faucet:** Created a dedicated development account in MetaMask and funded it with free Sepolia test ETH.
3. **Store Secrets in Hardhat 3 Encrypted Keystore:**
   ```bash
   ./node_modules/.bin/hardhat keystore set SEPOLIA_RPC_URL
   ./node_modules/.bin/hardhat keystore set SEPOLIA_PRIVATE_KEY
   ```
4. **Configure `hardhat.config.ts`:**
   Used Solidity `0.8.39` build profiles and wired the `sepolia` network to the keystore variables:
   ```typescript
   import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
   import { configVariable, defineConfig } from "hardhat/config";

   export default defineConfig({
     plugins: [hardhatToolboxMochaEthersPlugin],
     solidity: {
       profiles: {
         default: {
           version: "0.8.39",
         },
         production: {
           version: "0.8.39",
           settings: {
             optimizer: {
               enabled: true,
               runs: 200,
             },
           },
         },
       },
     },
     networks: {
       hardhatMainnet: {
         type: "edr-simulated",
         chainType: "l1",
       },
       hardhatOp: {
         type: "edr-simulated",
         chainType: "op",
       },
       sepolia: {
         type: "http",
         chainType: "l1",
         url: configVariable("SEPOLIA_RPC_URL"),
         accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
       },
     },
   });
   ```

---

## 4. Compilation, Deployment & On-Chain Interaction

1. **Compile Contracts:**
   ```bash
   ./node_modules/.bin/hardhat build
   ```
2. **Create Ignition Deployment Module (`ignition/modules/Helloworld.ts`):**
   ```typescript
   import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

   export default buildModule("HelloworldModule", (m) => {
     const helloWorld = m.contract("HelloWorld", ["Hello, Sepolia!"]);
     return { helloWorld };
   });
   ```
3. **Deploy to Ethereum Sepolia (`chainId: 11155111`):**
   ```bash
   ./node_modules/.bin/hardhat ignition deploy ignition/modules/Helloworld.ts --network sepolia
   ```
4. **Interact with the Live Contract (`scripts/interact.ts`):**
   Created a script to read the initial message, submit an on-chain `updateMessage` transaction, and verify the updated state:
   ```typescript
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
   ```
   Executed with:
   ```bash
   ./node_modules/.bin/hardhat run scripts/interact.ts --network sepolia
   ```

---

## 5. Complete Troubleshooting Log (Errors & Fixes)

| Error / Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`Error HHE22`: Non-local installation of Hardhat** | `npx hardhat` was run inside `contracts/` or triggered a global `npx` cache binary, which Hardhat 3 blocks. | Executed the local binary directly from the project root (`./node_modules/.bin/hardhat`) and cleared `~/.npm/_npx`. |
| **Invalid keystore key error** | Passed the full Alchemy URL as the key name (`keystore set https://...`). | Passed the alphanumeric variable name (`SEPOLIA_RPC_URL`) first, then pasted the URL when prompted. |
| **`Error HHE909`: No solc version enabled** | Starter `Counter.sol` required Solidity `0.8.39`, while `hardhat.config.ts` was temporarily set to `0.8.28`. | Restored the `0.8.39` compiler profile in `hardhat.config.ts`. |
| **`Error HHE10115`: Module file not found** | Ran Ignition deploy before creating `ignition/modules/Helloworld.ts`. | Created `ignition/modules/Helloworld.ts` defining `HelloworldModule`. |
| **Deploy prompted `sepolia (1)` & `Error HHE10409` (Gas allowance 0)** | `SEPOLIA_RPC_URL` accidentally used `eth-mainnet` (`chainId: 1`) instead of `eth-sepolia` (`11155111`), and the wallet had `0` ETH. | Overwrote `SEPOLIA_RPC_URL` with `--force` using `eth-sepolia` and funded the dev wallet via a Sepolia faucet. |
| **`hre.network.connect()` deprecation warning** | Hardhat 3 deprecated `network.connect()`. | Switched to `await network.getOrCreate()` in `scripts/interact.ts`. |
| **`Error HHE20000`: `HardhatEthersProvider.resolveName` not implemented** | Passed a placeholder string instead of a 42-character `0x` address, causing Ethers.js to attempt an ENS lookup. | Loaded the exact `0x` address dynamically from `ignition/deployments/chain-11155111/deployed_addresses.json`. |
| **Transactions not visible on Etherscan** | Opened `etherscan.io` (Mainnet) or omitted `/address/` in the URL. | Used the full Sepolia Etherscan address URL: `https://etherscan.io<CONTRACT_ADDRESS>`. |

---

## 6. Live Deployment Record

* **Network:** Ethereum Sepolia (Chain ID: `11155111`)
* **Contract Address:** `0x11Ee76e27D2997DE3F42F8af9092073b42af81af`
* **Sepolia Etherscan:** https://etherscan.io{addr}
