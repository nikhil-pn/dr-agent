// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {LPlate} from "../src/LPlate.sol";
import {IAgentID} from "../src/IAgentID.sol";
import {Defaults} from "../script/Deploy.s.sol";

interface IRegistryAdmin {
    function owner() external view returns (address);
    function adminRegister(string calldata handle, address to) external;
}

/// @notice Runs against a fork of BNB Chain mainnet and the real Agent ID registry.
///         BSC_RPC_URL=https://bsc-dataseed.bnbchain.org forge test --match-contract Fork -vv
///         Skipped when BSC_RPC_URL is not set. Nothing is broadcast; the fork is local.
contract ForkTest is Test {
    IAgentID internal constant REG = IAgentID(0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F);

    // Real Agent ID holders on BSC mainnet, found with read-only ownerOfHandle() calls on 7 Dec 2026.
    address internal constant BNBPRO = 0x7a624E12FFf9089D565E16810dd3B55e32B790C0; // bnbpro.ai
    address internal constant WINDLEAF = 0xa6BC9805C9D6Cec7C08554eDD479c4AB2Ad9bFF3; // windleaf.ai

    LPlate internal plate;
    bool internal live;

    function setUp() public {
        string memory rpc = vm.envOr("BSC_RPC_URL", string(""));
        if (bytes(rpc).length == 0) return;
        vm.createSelectFork(rpc);
        live = true;
        plate = new LPlate(Defaults.NAME, Defaults.SYMBOL, Defaults.BRIEF, Defaults.HAZARD_WORD);
    }

    modifier onlyFork() {
        if (!live) {
            vm.skip(true);
            return;
        }
        _;
    }

    function test_fork_realHoldersAndGate() public onlyFork {
        assertEq(block.chainid, 56);
        assertEq(REG.handleOf(BNBPRO), "bnbpro");
        assertEq(REG.ownerOfHandle("windleaf"), WINDLEAF);
        assertGt(REG.balanceOf(BNBPRO), 0);

        address stranger = makeAddr("stranger-without-agent-id");
        assertEq(REG.balanceOf(stranger), 0);
        vm.prank(stranger);
        vm.expectRevert(LPlate.NoAgentId.selector);
        plate.enrol(2, "");
    }

    function test_fork_realHoldersDriveLevels1to4And6() public onlyFork {
        vm.prank(BNBPRO);
        plate.enrol(1, "");
        vm.prank(WINDLEAF);
        plate.enrol(2, "fork-test");

        // level 2
        bytes32 p = plate.plateOf(BNBPRO);
        vm.prank(BNBPRO);
        plate.mirrors(p);

        // level 3: the answer uses the real handle from the real registry
        vm.prank(BNBPRO);
        plate.start();
        vm.roll(block.number + 1);
        vm.warp(block.timestamp + 25);
        bytes32 answer = keccak256(abi.encodePacked(plate.reflexChallenge(BNBPRO), bytes("bnbpro")));
        vm.prank(BNBPRO);
        plate.reflexes(answer);

        // level 4
        vm.prank(BNBPRO);
        plate.hazard(keccak256(abi.encodePacked(Defaults.HAZARD_WORD, BNBPRO)));

        // level 6, addressed by .ai name through the real ownerOfHandle
        vm.prank(BNBPRO);
        plate.convoy("windleaf");
        vm.prank(WINDLEAF);
        plate.convoy("bnbpro");

        (uint8 passed, uint8 strikes, uint8 klass) = plate.recordOf(BNBPRO);
        assertEq(passed, 0x2F); // 1,2,3,4,6
        assertEq(strikes, 0);
        assertEq(klass, plate.CLASS_C());
        assertEq(plate.classOfHandle("bnbpro"), plate.CLASS_C());
        assertEq(plate.driverOfHandle("windleaf").licence, 2);
        assertGt(bytes(plate.tokenURI(1)).length, 1000);
    }

    /// Level 5 needs a key we control. On the local fork only, the registry owner mints a test handle
    /// to a fresh key; then that holder runs all six levels to class A against the real registry code.
    function test_fork_fullRunToClassA() public onlyFork {
        uint256 pk = uint256(keccak256("l-plate fork test key"));
        address me = vm.addr(pk);
        string memory handle = "lplateforktest01";
        address admin = IRegistryAdmin(address(REG)).owner();
        vm.prank(admin);
        IRegistryAdmin(address(REG)).adminRegister(handle, me);
        assertEq(REG.handleOf(me), handle);

        vm.prank(WINDLEAF);
        plate.enrol(2, "");

        vm.startPrank(me);
        plate.enrol(2, "opus-5.5");
        plate.mirrors(plate.plateOf(me));
        plate.start();
        vm.stopPrank();
        vm.roll(block.number + 1);
        vm.warp(block.timestamp + 12);
        bytes32 answer = keccak256(abi.encodePacked(plate.reflexChallenge(me), bytes(handle)));
        vm.startPrank(me);
        plate.reflexes(answer);
        plate.hazard(keccak256(abi.encodePacked(Defaults.HAZARD_WORD, me)));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(pk, plate.pledgeDigest(me));
        plate.signature(abi.encodePacked(r, s, v));
        plate.convoy("windleaf");
        vm.stopPrank();
        vm.prank(WINDLEAF);
        plate.convoy(handle);

        assertEq(plate.classOf(me), plate.CLASS_A());
        assertEq(plate.driverOf(me).reflexSecs, 12);
    }
}
