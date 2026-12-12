# Sample Hardhat 3 Project (`mocha` and `ethers`)

This project showcases a Hardhat 3 project using `mocha` for tests and the `ethers` library for Ethereum interactions.

To learn more about Hardhat 3, please visit the [Getting Started guide](https://hardhat.org/docs/getting-started#getting-started-with-hardhat-3). To share your feedback, join our [Hardhat 3](https://hardhat.org/hardhat3-telegram-group) Telegram group or [open an issue](https://github.com/NomicFoundation/hardhat/issues/new) in our GitHub issue tracker.

## Project Overview

This example project includes:

- A simple Hardhat configuration file.
- Foundry-compatible Solidity unit tests.
- TypeScript integration tests using `mocha` and ethers.js
- Examples demonstrating how to connect to different types of networks, including locally simulating OP mainnet.

## Usage

### Running Tests

To run all the tests in the project, execute the following command:

```shell
npx hardhat test
```

You can also selectively run the Solidity or `mocha` tests:

```shell
npx hardhat test solidity
npx hardhat test mocha
```

### Make a deployment to Sepolia

This project includes an example Ignition module to deploy the contract. You can deploy this module to a locally simulated chain or to Sepolia.

To run the deployment to a local chain:

```shell
npx hardhat ignition deploy ignition/modules/Counter.ts
```

To run the deployment to Sepolia, you need an account with funds to send the transaction. The provided Hardhat configuration includes a Configuration Variable called `SEPOLIA_PRIVATE_KEY`, which you can use to set the private key of the account you want to use.

You can set the `SEPOLIA_PRIVATE_KEY` variable using the `hardhat-keystore` plugin or by setting it as an environment variable.

To set the `SEPOLIA_PRIVATE_KEY` config variable using `hardhat-keystore`:

```shell
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
```

After setting the variable, you can run the deployment with the Sepolia network:

```shell
npx hardhat ignition deploy --network sepolia ignition/modules/Counter.ts
```

## Smart Contract Setup & Deployment Guide

Follow these steps to create a HelloWorld project from scratch. If you already have this repository, run `npm ci` in the project root and see the [project documentation](DOCUMENTATION.md) for the existing configuration and deployment commands.

### 1. Project Initialization

Initialize a Hardhat 3 project and select the TypeScript template with Mocha and ethers.

```sh
mkdir blockchain && cd blockchain
npm init -y
npm install --save-dev hardhat
npx hardhat --init
```

### 2. Smart Contract (`contracts/Helloworld.sol`)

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

### 3. Hardhat Configuration (`hardhat.config.ts`)

This example uses Solidity 0.8.28 and loads Ethereum Sepolia credentials from Hardhat's encrypted keystore. The repository uses Solidity 0.8.39, which satisfies the contract's `^0.8.28` pragma.

```ts
import { configVariable, defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";

export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    version: "0.8.28",
  },
  networks: {
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    },
  },
});
```

### 4. Store Network Secrets in Hardhat Keystore

For Sepolia, enter your Alchemy Sepolia RPC URL and development wallet private key at the prompts. Hardhat stores them encrypted locally. Skip this step for local deployment.

```sh
./node_modules/.bin/hardhat keystore set SEPOLIA_RPC_URL
./node_modules/.bin/hardhat keystore set SEPOLIA_PRIVATE_KEY
```

### 5. Compile Contracts

Build the Solidity contracts to generate artifacts in `artifacts/` and compilation data in `cache/`.

```sh
./node_modules/.bin/hardhat build
```

### 6. Deployment Module (`ignition/modules/Helloworld.ts`)

The TypeScript example below matches the JavaScript module in this workspace, `ignition/modules/HelloWorld.js`.

```ts
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("HelloworldModule", (m) => {
  const helloWorld = m.contract("HelloWorld", ["Hello, Sepolia!"]);
  return { helloWorld };
});
```

### 7. Deploy Smart Contract

For the TypeScript project created above, deploy to a local simulated network with this command.

```sh
./node_modules/.bin/hardhat ignition deploy ignition/modules/Helloworld.ts
```

To deploy to Ethereum Sepolia, fund the development wallet with Sepolia ETH for gas and run the following command.

```sh
./node_modules/.bin/hardhat ignition deploy ignition/modules/Helloworld.ts --network sepolia
```

When running either command in this workspace, replace `ignition/modules/Helloworld.ts` with `ignition/modules/HelloWorld.js`.
