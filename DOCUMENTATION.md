# HelloWorld project documentation

This Hardhat 3 project deploys a Solidity contract that stores one public message. The [setup guide](README.md#smart-contract-setup--deployment-guide) covers creating the project from scratch. The commands below use the files in this workspace.

## Run locally

From the directory containing `package.json`, use Node.js and npm to install the locked dependencies, compile the contracts and deploy HelloWorld.

```sh
npm ci
npx hardhat build
npx hardhat ignition deploy ignition/modules/HelloWorld.js
```

The default deployment runs on a temporary simulated chain. Its state disappears when the command exits. The initial message is `Hello, Sepolia!` even on the local chain because the deployment module supplies that string on every network.

## Contract interface

[Helloworld.sol](contracts/Helloworld.sol) defines the `HelloWorld` contract.

| Interface | Effect |
| --- | --- |
| `constructor(string _initialMessage)` | Sets the message once during deployment. |
| `message() → string` | Reads the current message without sending a transaction. |
| `updateMessage(string _newMessage)` | Replaces the message when the transaction succeeds. |

**Anyone can change the message.** The contract has no owner check and accepts empty strings. To verify an update, wait for the transaction receipt and read `message()` again. A later transaction can overwrite your value.

## Networks and builds

[hardhat.config.ts](hardhat.config.ts) uses Solidity 0.8.39 for both build profiles. The production profile enables the optimizer with 200 runs.

| Network | Purpose |
| --- | --- |
| `hardhatMainnet` | Simulate Ethereum L1 locally. |
| `hardhatOp` | Simulate an OP chain locally. |
| `sepolia` | Send transactions to Ethereum Sepolia over HTTP. |

## Deploy to Sepolia

Use a dedicated development wallet funded with Sepolia ETH. Enter credentials only at the keystore prompts. Keep private keys and RPC credentials out of version control.

```sh
npx hardhat keystore set SEPOLIA_RPC_URL
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
npx hardhat ignition deploy ignition/modules/HelloWorld.js --network sepolia
```

Save the contract address printed by Ignition for subsequent reads and updates. The module ID is `HelloworldModule` and the contract name is `HelloWorld`.

If Ignition cannot find the module, check the filename and capitalization. If your checkout lacks `HelloWorld.js`, the README includes the equivalent TypeScript module and commands.

## Test coverage

```sh
npx hardhat test
```

The existing Solidity tests in `contracts/Counter.t.sol` and Mocha tests in `test/Counter.ts` cover the separate Counter example. HelloWorld has no dedicated automated tests. To check a fresh deployment manually, read the initial message, submit an update and confirm the new value through the getter.
