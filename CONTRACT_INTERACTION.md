# Interacting with HelloWorld on Sepolia

The [Ignition journal](ignition/deployments/chain-11155111/journal.jsonl) confirms deployment. The saved shell history does not include the subsequent interaction command or terminal output. The steps below reconstruct the interaction from [scripts/interact.ts](scripts/interact.ts). The previous message, update transaction hash and final message remain unverified.

## 1. Identify the deployed contract

Ignition deployed `HelloWorld` on Sepolia (chain ID `11155111`) with the constructor argument `"Hello, Sepolia!"`.

- [Contract on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x11Ee76e27D2997DE3F42F8af9092073b42af81af)
- [Deployment transaction](https://sepolia.etherscan.io/tx/0x10ffc5b8d97a7507971d9632b5198613a3accabe19e642b3c0d11e8876c98671)

The following command displays the address that the script uses. Run it from the project root.

```sh
cat ignition/deployments/chain-11155111/deployed_addresses.json
```

```json
{
  "HelloworldModule#HelloWorld": "0x11Ee76e27D2997DE3F42F8af9092073b42af81af"
}
```

## 2. Run the interaction script

The equivalent command uses the Sepolia network configured in [hardhat.config.ts](hardhat.config.ts). It requires the configured RPC URL and a development wallet with Sepolia ETH.

**Running this command sends a new transaction and spends Sepolia ETH for gas**, even if the stored message already matches the requested value.

```sh
npx hardhat run scripts/interact.ts --network sepolia
```

The script performs steps 3 through 8 automatically.

## 3. Load the address

The script reads the JSON file as UTF-8, parses it and looks up `HelloworldModule#HelloWorld`. It prints the address before connecting.

## 4. Connect to Sepolia and attach to HelloWorld

```ts
const { ethers } = await network.getOrCreate();
const helloWorld = await ethers.getContractAt("HelloWorld", CONTRACT_ADDRESS);
```

Hardhat supplies ethers for the selected network. Ethers uses the compiled contract interface and the saved address to interact with the existing deployment.

## 5. Read the current message

```ts
console.log("Current message:", await helloWorld.message());
```

The getter reads the stored string without sending a transaction. The constructor value is only the starting value. Anyone can change it after deployment.

## 6. Submit the update

```ts
console.log("Updating message on Sepolia...");
const tx = await helloWorld.updateMessage("Hello from South Africa!");
```

The configured signer submits the update. The script keeps the transaction response in `tx` but does not print its hash.

## 7. Wait for confirmation

```ts
await tx.wait();
```

The script waits for the transaction receipt before reading again. If an error occurs, the script prints it and sets the process exit code to 1.

## 8. Read the message again

```ts
console.log("New message:", await helloWorld.message());
```

A successful run with no intervening update would produce output like this. The first read depends on the contract state at the time of the run.

```text
Interacting with HelloWorld at: 0x11Ee76e27D2997DE3F42F8af9092073b42af81af
Current message: <value before the update>
Updating message on Sepolia...
New message: Hello from South Africa!
```

To check a past update without sending another transaction, open the contract's Etherscan link above. Find the transaction by sender and time, then check its status and decoded input for `updateMessage("Hello from South Africa!")`.
