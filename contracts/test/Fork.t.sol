// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {DrivingLicence} from "../src/DrivingLicence.sol";
import {IAgentID} from "../src/IAgentID.sol";
import {LicenceArt} from "../src/LicenceArt.sol";
import {FastLane, IDrivingLicence} from "../src/examples/FastLane.sol";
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

    DrivingLicence internal plate;
    bool internal live;

    function setUp() public {
        string memory rpc = vm.envOr("BSC_RPC_URL", string(""));
        if (bytes(rpc).length == 0) return;
        vm.createSelectFork(rpc);
        live = true;
        plate = new DrivingLicence(Defaults.NAME, Defaults.SYMBOL, Defaults.BRIEF, Defaults.HAZARD_WORD);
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
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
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

    /// Handles nobody holds (unregistered, wrong case, empty, not [a-z0-9]) resolve to address(0) on the
    /// real registry: the by-name reads return "none" instead of reverting, and convoy() refuses them.
    function test_fork_unknownHandles() public onlyFork {
        string[4] memory unknown = ["zz9unregistered9zz", "BNBPRO", "", "bnbpro.ai"];
        vm.prank(BNBPRO);
        plate.enrol(1, "");
        for (uint256 i; i < unknown.length; ++i) {
            assertEq(REG.ownerOfHandle(unknown[i]), address(0));
            assertEq(plate.classOfHandle(unknown[i]), 0);
            assertEq(plate.driverOfHandle(unknown[i]).licence, 0);
            vm.prank(BNBPRO);
            vm.expectRevert(DrivingLicence.UnknownHandle.selector);
            plate.convoy(unknown[i]);
        }
        // a real holder who has not enrolled reads as class 0 and cannot be named as a partner
        assertEq(plate.classOfHandle("windleaf"), 0);
        assertEq(plate.driverOfHandle("windleaf").driver, address(0));
        vm.prank(BNBPRO);
        vm.expectRevert(DrivingLicence.PartnerNotEnrolled.selector);
        plate.convoy("windleaf");
        vm.prank(BNBPRO);
        vm.expectRevert(DrivingLicence.SelfConvoy.selector);
        plate.convoy("bnbpro");
    }

    function _lapAnswer(address who) internal view returns (bytes32) {
        (uint256 day, string memory sign,) = plate.lapQuestion(who);
        LicenceArt art = plate.ART();
        for (uint256 i; i < 8; ++i) {
            (string memory s, string memory a) = art.roadSign(i);
            if (keccak256(bytes(s)) == keccak256(bytes(sign))) return keccak256(abi.encodePacked(day, a, who));
        }
        revert("sign not found");
    }

    /// v2 on real holders: daily laps, a streak across two UTC days, endorsement after a convoy by name,
    /// and the by-name licence view that never returns the wallet.
    function test_fork_realHoldersLapAndEndorse() public onlyFork {
        vm.prank(BNBPRO);
        plate.enrol(1, "");
        vm.prank(WINDLEAF);
        plate.enrol(2, "");

        vm.prank(BNBPRO);
        vm.expectRevert(DrivingLicence.NoConvoy.selector);
        plate.endorse("windleaf");

        vm.prank(BNBPRO);
        plate.convoy("windleaf");
        vm.prank(WINDLEAF);
        plate.convoy("bnbpro");
        vm.prank(BNBPRO);
        plate.endorse("windleaf");
        vm.prank(BNBPRO);
        vm.expectRevert(DrivingLicence.AlreadyEndorsed.selector);
        plate.endorse("windleaf");

        bytes32 a = _lapAnswer(WINDLEAF);
        vm.prank(WINDLEAF);
        plate.lap(a);
        vm.prank(WINDLEAF);
        vm.expectRevert(DrivingLicence.AlreadyLapped.selector);
        plate.lap(a);
        vm.warp(block.timestamp + 1 days);
        a = _lapAnswer(WINDLEAF);
        vm.prank(WINDLEAF);
        plate.lap(a);

        DrivingLicence.LicenceView memory v = plate.licenceOfHandle("windleaf");
        assertEq(v.handle, "windleaf");
        assertEq(v.licence, 2);
        assertEq(v.laps, 2);
        assertEq(v.streak, 2);
        assertEq(v.endorsements, 1);
        assertTrue(v.current);
        assertTrue(plate.isCurrent(WINDLEAF));
        DrivingLicence.Totals memory t = plate.totals();
        assertEq(t.drivers, 2);
        assertEq(t.laps, 2);
        assertEq(t.endorsements, 1);
        assertEq(t.convoys, 1);
        assertGt(bytes(plate.tokenURI(2)).length, 3000);
    }

    /// The registry the licence trusts is the one the hackathon names: not a proxy, soulbound, one handle each.
    function test_fork_registryIsTheOfficialOne() public onlyFork {
        assertEq(address(plate.AGENT_ID()), 0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F);
        assertGt(address(REG).code.length, 0);
        // EIP-1967 implementation slot is empty: the registry code cannot be swapped under us
        bytes32 impl = vm.load(address(REG), 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc);
        assertEq(impl, bytes32(0));
        (bool ok, bytes memory ret) = address(REG).staticcall(abi.encodeWithSignature("symbol()"));
        assertTrue(ok);
        assertEq(abi.decode(ret, (string)), "AI");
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

        // v2: a current Class A licence opens the example FastLane; a lapsed one needs a refresher lap
        FastLane lane = new FastLane(IDrivingLicence(address(plate)));
        vm.prank(me);
        lane.drive();
        vm.warp(block.timestamp + 8 days);
        assertFalse(lane.canDrive(me));
        bytes32 lapAnswer = _lapAnswer(me);
        vm.prank(me);
        plate.lap(lapAnswer);
        vm.prank(me);
        lane.drive();
        assertEq(lane.tripsOf(me), 2);
    }
}
