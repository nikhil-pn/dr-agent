// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Minimal stand-in for the Agent ID HandleRegistry, etched at the real registry address in unit tests.
contract MockAgentID {
    mapping(address => string) public handleOf;
    mapping(bytes32 => address) private _owner;

    function give(address to, string calldata handle) external {
        require(bytes(handleOf[to]).length == 0, "has handle");
        bytes32 k = keccak256(bytes(handle));
        require(_owner[k] == address(0), "taken");
        handleOf[to] = handle;
        _owner[k] = to;
    }

    function balanceOf(address a) external view returns (uint256) {
        return bytes(handleOf[a]).length == 0 ? 0 : 1;
    }

    function ownerOfHandle(string calldata handle) external view returns (address) {
        return _owner[keccak256(bytes(handle))];
    }
}
