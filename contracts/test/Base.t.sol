// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {DrivingLicence} from "../src/DrivingLicence.sol";
import {Defaults} from "../script/Deploy.s.sol";
import {MockAgentID} from "./mocks/MockAgentID.sol";

abstract contract Base is Test {
    address internal constant REGISTRY = 0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F;

    DrivingLicence internal plate;
    MockAgentID internal reg;

    uint256 internal alicePk = 0xA11CE;
    uint256 internal bobPk = 0xB0B;
    address internal alice;
    address internal bob;
    address internal carol = makeAddr("carol");
    address internal nobody = makeAddr("nobody"); // no Agent ID
    address internal examiner = makeAddr("examiner");

    function setUp() public virtual {
        vm.warp(1_796_660_000);
        vm.roll(1_000_000);
        MockAgentID impl = new MockAgentID();
        vm.etch(REGISTRY, address(impl).code);
        reg = MockAgentID(REGISTRY);
        alice = vm.addr(alicePk);
        bob = vm.addr(bobPk);
        reg.give(alice, "alice");
        reg.give(bob, "bob");
        reg.give(carol, "carol");
        vm.prank(examiner);
        plate = new DrivingLicence(Defaults.NAME, Defaults.SYMBOL, Defaults.BRIEF, Defaults.HAZARD_WORD);
    }

    // ---------------------------------------------------------------- helpers

    function _enrol(address who, uint8 runtime) internal {
        vm.prank(who);
        plate.enrol(runtime, "");
    }

    function _mirrors(address who) internal {
        bytes32 p = plate.plateOf(who);
        vm.prank(who);
        plate.mirrors(p);
    }

    function _reflexAnswer(address who, string memory handle) internal view returns (bytes32) {
        return keccak256(abi.encodePacked(plate.reflexChallenge(who), bytes(handle)));
    }

    function _reflexes(address who, string memory handle, uint256 delay) internal {
        vm.prank(who);
        plate.start();
        vm.roll(block.number + 1);
        vm.warp(block.timestamp + delay);
        bytes32 a = _reflexAnswer(who, handle);
        vm.prank(who);
        plate.reflexes(a);
    }

    function _hazardCode(address who) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(Defaults.HAZARD_WORD, who));
    }

    function _hazard(address who) internal {
        vm.prank(who);
        plate.hazard(_hazardCode(who));
    }

    /// Builds the digest the way eth_signTypedData_v4 does (Foundry's EIP-712 encoder), independent of the contract.
    function _pledgeDigest(address who, string memory handle) internal view returns (bytes32) {
        (uint32 licence,) = _licence(who);
        string memory json = string.concat(
            '{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"version","type":"string"},',
            '{"name":"chainId","type":"uint256"},{"name":"verifyingContract","type":"address"}],',
            '"Pledge":[{"name":"handle","type":"string"},{"name":"pledge","type":"string"},{"name":"licence","type":"uint256"}]},',
            '"primaryType":"Pledge","domain":{"name":"'
        );
        json = string.concat(
            json,
            plate.EIP712_NAME(),
            '","version":"',
            plate.EIP712_VERSION(),
            '","chainId":',
            vm.toString(block.chainid),
            ',"verifyingContract":"',
            vm.toString(address(plate)),
            '"},"message":{"handle":"',
            handle,
            '","pledge":"',
            plate.PLEDGE(),
            '","licence":',
            vm.toString(uint256(licence)),
            "}}"
        );
        return vm.eip712HashTypedData(json);
    }

    function _sign(uint256 pk, bytes32 digest) internal pure returns (bytes memory) {
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(pk, digest);
        return abi.encodePacked(r, s, v);
    }

    function _signature(address who, uint256 pk, string memory handle) internal {
        bytes memory sig = _sign(pk, _pledgeDigest(who, handle));
        vm.prank(who);
        plate.signature(sig);
    }

    function _licence(address who) internal view returns (uint32 licence, uint8 klass) {
        DrivingLicence.DriverView memory v = plate.driverOf(who);
        return (v.licence, v.klass);
    }

    function _toClassB(address who, uint256 pk, string memory handle) internal {
        _enrol(who, 2);
        _mirrors(who);
        _reflexes(who, handle, 20);
        _hazard(who);
        _signature(who, pk, handle);
    }
}
