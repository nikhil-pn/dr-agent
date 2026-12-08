// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Base} from "./Base.t.sol";
import {FastLane, IDrivingLicence} from "../src/examples/FastLane.sol";

contract FastLaneTest is Base {
    FastLane internal lane;

    function setUp() public override {
        super.setUp();
        lane = new FastLane(IDrivingLicence(address(plate)));
    }

    function _toClassA() internal {
        _toClassB(alice, alicePk, "alice");
        _enrol(bob, 3);
        vm.prank(alice);
        plate.convoy("bob");
        vm.prank(bob);
        plate.convoy("alice");
        assertEq(plate.classOf(alice), plate.CLASS_A());
    }

    function test_currentClassAMayDrive() public {
        _toClassA();
        assertTrue(lane.canDrive(alice));
        vm.prank(alice);
        lane.drive();
        assertEq(lane.trips(), 1);
        assertEq(lane.tripsOf(alice), 1);
    }

    function test_lowerClassOrNoLicenceRefused() public {
        _toClassA();
        // bob is class L (levels 1 and 6)
        vm.prank(bob);
        vm.expectRevert(abi.encodeWithSelector(FastLane.NeedCurrentClassA.selector, uint8(1), true));
        lane.drive();
        vm.prank(nobody);
        vm.expectRevert(abi.encodeWithSelector(FastLane.NeedCurrentClassA.selector, uint8(0), false));
        lane.drive();
    }

    function test_lapsedClassARefusedUntilALap() public {
        _toClassA();
        vm.warp(block.timestamp + 8 days);
        assertFalse(lane.canDrive(alice));
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(FastLane.NeedCurrentClassA.selector, uint8(4), false));
        lane.drive();
        // one refresher lap makes the licence current again
        (uint256 day, string memory sign, string[4] memory options) = plate.lapQuestion(alice);
        string memory action;
        for (uint256 i; i < 8; ++i) {
            (string memory s, string memory a) = plate.ART().roadSign(i);
            if (keccak256(bytes(s)) == keccak256(bytes(sign))) action = a;
        }
        options; // the agent picks from these; the test recognises the sign directly
        vm.prank(alice);
        plate.lap(keccak256(abi.encodePacked(day, action, alice)));
        vm.prank(alice);
        lane.drive();
        assertEq(lane.tripsOf(alice), 1);
    }

    function test_strikeRemovesAccess() public {
        _toClassA();
        vm.prank(alice);
        plate.fastPass();
        assertFalse(lane.canDrive(alice));
    }
}
