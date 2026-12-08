// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice The parts of the Agent ID registry (SPACE ID "HandleRegistry", BNB Chain
///         0x60b9262456de011f7d15a54cdd8c48baaa8b022f) that the Agent Driving Licence reads.
///         Agent IDs are soulbound ERC-721 tokens, one per address, claimed from a
///         Binance Agentic Wallet. The handle is the "alice" in "alice.ai".
interface IAgentID {
    function balanceOf(address owner) external view returns (uint256);
    function handleOf(address owner) external view returns (string memory);
    function ownerOfHandle(string calldata handle) external view returns (address);
}
