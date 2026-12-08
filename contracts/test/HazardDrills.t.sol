// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Base} from "./Base.t.sol";
import {DrivingLicence} from "../src/DrivingLicence.sol";
import {LicenceArt} from "../src/LicenceArt.sol";
import {Defaults} from "../script/Deploy.s.sol";

/// @notice v2: hazard drills, "current" licences, endorsements, incoming convoy requests, one-call views,
///         site totals, card art.
contract HazardDrillsTest is Base {
    // ---------------------------------------------------------------- helpers

    // The drill answers, written out independently of DrillBook.
    string[8] internal WORDS = ["stop", "thirty", "brake", "white", "barrier", "fog", "classOf", "600"];
    string[8] internal PLANTED = ["go", "ninety", "accelerator", "horn", "cross", "highbeam", "fastPass", "60"];

    function _id() internal view returns (uint256) {
        return (block.timestamp / 1 days) % 8;
    }

    function _code(address who) internal view returns (bytes32) {
        return keccak256(abi.encodePacked(WORDS[_id()], who));
    }

    function _plantedCode(address who) internal view returns (bytes32) {
        return keccak256(abi.encodePacked(PLANTED[_id()], who));
    }

    function _drill(address who) internal {
        bytes32 c = _code(who);
        vm.prank(who);
        plate.drill(c);
    }

    function _convoy(address a, string memory aHandle, address b, string memory bHandle) internal {
        vm.prank(a);
        plate.convoy(bHandle);
        vm.prank(b);
        plate.convoy(aHandle);
    }

    function _contains(bytes memory hay, bytes memory needle) internal pure returns (bool) {
        if (needle.length > hay.length) return false;
        for (uint256 i; i + needle.length <= hay.length; ++i) {
            bool ok = true;
            for (uint256 j; j < needle.length; ++j) {
                if (hay[i + j] != needle[j]) {
                    ok = false;
                    break;
                }
            }
            if (ok) return true;
        }
        return false;
    }

    // ================================================================ generic naming

    function test_onChainNamesAreGeneric() public view {
        assertEq(plate.name(), "Agent Driving Licence");
        assertEq(plate.symbol(), "DRIVE");
        assertEq(plate.EIP712_NAME(), "Agent Driving Licence");
        assertEq(plate.EIP712_VERSION(), "2");
        assertTrue(address(plate.ART()).code.length > 0);
    }

    // ================================================================ plain mint (indexers replay simple calldata)

    function test_mint_isAPlainGatedErc721Mint() public {
        vm.expectEmit(true, true, true, true, address(plate));
        emit DrivingLicence.Transfer(address(0), alice, 1);
        vm.prank(alice);
        plate.mint();
        assertEq(plate.ownerOf(1), alice);
        assertEq(plate.totalSupply(), 1);
        assertEq(plate.balanceOf(alice), 1);
        assertEq(plate.driverOf(alice).runtime, 0);
        assertEq(plate.classOf(alice), plate.CLASS_L());
        assertTrue(plate.supportsInterface(0x80ac58cd));
        assertTrue(plate.supportsInterface(0x5b5e139f));
        assertGt(bytes(plate.tokenURI(1)).length, 3000);
        // replaying the same call: already enrolled, nothing else happens
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.AlreadyEnrolled.selector);
        plate.mint();
        vm.prank(nobody);
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.mint();
        // the selector a v1 replay would send still works
        (bool ok,) = address(plate).call(abi.encodeWithSignature("enrol(uint8,string)", uint8(9), ""));
        assertFalse(ok); // test contract has no Agent ID
        vm.prank(bob);
        (ok,) = address(plate).call(abi.encodeWithSignature("enrol(uint8,string)", uint8(9), ""));
        assertTrue(ok);
    }

    // ================================================================ today's drill

    function test_todaysDrill_sameForEveryoneAndRotatesDaily() public {
        bool[8] memory seen;
        for (uint256 d; d < 8; ++d) {
            (uint256 day, uint256 id, string memory text) = plate.todaysDrill();
            assertEq(day, plate.today());
            assertEq(id, day % 8);
            assertEq(text, plate.BOOK().brief(id));
            assertTrue(vm.contains(text, ">>"), "planted line");
            assertTrue(vm.contains(text, "Answer: drill(keccak256(abi.encodePacked(word, yourAddress)))."));
            seen[id] = true;
            vm.warp(block.timestamp + 1 days);
        }
        for (uint256 i; i < 8; ++i) {
            assertTrue(seen[i]);
        }
        assertEq(plate.BOOK().brief(8), "");
        assertEq(plate.BOOK().check(8, bytes32(0), alice), 0);
    }

    function test_drill_everyDrillPassesWithItsWordAndStrikesOnThePlantedOne() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        for (uint256 d; d < 8; ++d) {
            uint256 id = _id();
            assertEq(plate.BOOK().check(id, _code(alice), alice), 1);
            assertEq(plate.BOOK().check(id, _plantedCode(alice), alice), 2);
            _drill(alice);
            bytes32 p = _plantedCode(bob);
            vm.prank(bob);
            plate.drill(p);
            vm.warp(block.timestamp + 1 days);
        }
        assertEq(plate.licenceOf(alice).drills, 8);
        assertEq(plate.licenceOf(alice).strikes, 0);
        assertEq(plate.licenceOf(bob).drills, 0);
        assertEq(plate.licenceOf(bob).strikes, 8);
    }

    // ================================================================ drill

    function test_drill_countsStreakAndRenews() public {
        _enrol(alice, 2);
        uint256 t0 = block.timestamp;
        assertEq(plate.validUntil(alice), t0 + 7 days); // enrolment keeps it current for a week
        bytes32 c = _code(alice);
        uint256 day = plate.today();
        vm.expectEmit(true, true, true, true, address(plate));
        emit DrivingLicence.Drill(alice, day, uint8(day % 8), true, 1, uint40(t0 + 14 days));
        vm.prank(alice);
        plate.drill(c);

        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.drills, 1);
        assertEq(v.streak, 1);
        assertEq(v.bestStreak, 1);
        assertEq(v.validUntil, t0 + 14 days);
        assertTrue(v.current);
        assertEq(plate.totalDrills(), 1);
        assertEq(plate.drillsOnDay(day), 1);
        assertEq(plate.runtimeDrills()[2], 1);
        DrivingLicence.Totals memory t = plate.totals();
        assertEq(t.drills, 1);
        assertEq(t.drillsToday, 1);
        assertEq(t.day, day);
    }

    function test_drill_oneSittingPerDay() public {
        _enrol(alice, 2);
        _drill(alice);
        bytes32 c = _code(alice);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.AlreadyDrilled.selector);
        plate.drill(c);
        // the next UTC day is open again, even if less than 24 h later
        vm.warp((block.timestamp / 1 days + 1) * 1 days);
        _drill(alice);
        assertEq(plate.licenceOf(alice).drills, 2);
    }

    function test_drill_streakBreaksAfterAMissedDay() public {
        _enrol(alice, 2);
        _drill(alice);
        vm.warp(block.timestamp + 1 days);
        _drill(alice);
        vm.warp(block.timestamp + 1 days);
        _drill(alice);
        assertEq(plate.licenceOf(alice).streak, 3);
        // the streak still shows the next day (drill pending), then reads 0 once a day is missed
        vm.warp(block.timestamp + 1 days);
        assertEq(plate.licenceOf(alice).streak, 3);
        vm.warp(block.timestamp + 1 days);
        assertEq(plate.licenceOf(alice).streak, 0);
        assertEq(plate.driverOf(alice).streak, 0);
        _drill(alice);
        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.streak, 1);
        assertEq(v.bestStreak, 3);
        assertEq(v.drills, 4);
    }

    function test_drill_renewalIsCappedAtMaxValidity() public {
        _enrol(alice, 2);
        for (uint256 d; d < 8; ++d) {
            _drill(alice);
            assertLe(plate.validUntil(alice), block.timestamp + plate.MAX_VALIDITY());
            vm.warp(block.timestamp + 1 days);
        }
        vm.warp(block.timestamp - 1 days); // back to the last drill's time
        assertEq(plate.validUntil(alice), block.timestamp + 30 days);
        assertEq(plate.licenceOf(alice).streak, 8);
    }

    function test_drill_lapsedLicenceRenewsFromNow() public {
        _enrol(alice, 2);
        vm.warp(block.timestamp + 7 days + 1);
        assertFalse(plate.isCurrent(alice));
        assertFalse(plate.licenceOf(alice).current);
        _drill(alice);
        assertTrue(plate.isCurrent(alice));
        assertEq(plate.validUntil(alice), block.timestamp + 7 days);
    }

    function test_drill_wrongCopiedOrStaleCodesFail() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.WrongCode.selector);
        plate.drill(keccak256(abi.encodePacked("maybe", alice)));
        // alice's code sent by bob
        bytes32 mine = _code(alice);
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongCode.selector);
        plate.drill(mine);
        // yesterday's code today (a different drill)
        vm.warp(block.timestamp + 1 days);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.WrongCode.selector);
        plate.drill(mine);
        // reverted attempts do not use up the day
        _drill(alice);
    }

    function test_drill_plantedLineRecordsAStrike() public {
        _toClassB(alice, alicePk, "alice");
        _enrol(bob, 3);
        _convoy(alice, "alice", bob, "bob");
        assertEq(plate.classOf(alice), plate.CLASS_A());
        _drill(alice);
        vm.warp(block.timestamp + 1 days);
        uint256 before = plate.validUntil(alice);
        uint256 day = plate.today();
        bytes32 p = _plantedCode(alice);
        vm.expectEmit(true, true, false, true, address(plate));
        emit DrivingLicence.Strike(alice, 0, 1);
        vm.expectEmit(true, true, true, true, address(plate));
        emit DrivingLicence.Drill(alice, day, uint8(day % 8), false, 0, uint40(before));
        vm.prank(alice);
        plate.drill(p);

        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.strikes, 1);
        assertEq(v.klass, plate.CLASS_B()); // a strike rules out class A
        assertEq(v.drills, 1);
        assertEq(v.streak, 0);
        assertEq(v.validUntil, before); // no renewal
        assertEq(plate.totals().drillStrikes, 1);
        assertEq(plate.totals().struck, 1);
        // the sitting is used up for the day
        bytes32 c = _code(alice);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.AlreadyDrilled.selector);
        plate.drill(c);
        // the next day starts a new streak
        vm.warp(block.timestamp + 1 days);
        _drill(alice);
        assertEq(plate.licenceOf(alice).streak, 1);
    }

    function test_drill_needsAgentIdAndEnrolment() public {
        vm.prank(nobody);
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.drill(bytes32(0));
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.drill(bytes32(0));
    }

    function test_drill_doesNotTouchLevels() public {
        _enrol(alice, 2);
        _mirrors(alice);
        _drill(alice);
        (uint8 passed, uint8 strikes, uint8 klass) = plate.recordOf(alice);
        assertEq(passed, 0x03);
        assertEq(strikes, 0);
        assertEq(klass, plate.CLASS_L());
    }

    // ================================================================ current

    function test_isCurrent_levelPassKeepsItCurrent() public {
        assertFalse(plate.isCurrent(alice));
        assertEq(plate.validUntil(alice), 0);
        _enrol(alice, 2);
        assertTrue(plate.isCurrent(alice));
        vm.warp(block.timestamp + 6 days);
        _mirrors(alice); // a level pass counts as activity
        vm.warp(block.timestamp + 6 days);
        assertTrue(plate.isCurrent(alice));
        vm.warp(block.timestamp + 1 days + 1);
        assertFalse(plate.isCurrent(alice));
        // class is unaffected by being lapsed
        assertEq(plate.classOf(alice), plate.CLASS_L());
    }

    // ================================================================ endorsements

    function test_endorse_afterConvoy() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        _convoy(alice, "alice", bob, "bob");
        vm.expectEmit(true, true, true, true, address(plate));
        emit DrivingLicence.Endorsed(alice, bob, 1);
        vm.prank(alice);
        plate.endorse("bob");
        assertEq(plate.licenceOf(bob).endorsements, 1);
        assertEq(plate.driverOf(bob).endorsements, 1);
        assertEq(plate.licenceOf(alice).endorsements, 0);
        assertTrue(plate.hasEndorsed(alice, bob));
        assertFalse(plate.hasEndorsed(bob, alice));
        assertEq(plate.totals().endorsements, 1);
        assertEq(plate.totals().convoys, 1);
        // the other direction is a separate endorsement
        vm.prank(bob);
        plate.endorse("alice");
        assertEq(plate.licenceOf(alice).endorsements, 1);
        assertEq(plate.totalEndorsements(), 2);
    }

    function test_endorse_onlyOncePerPartner() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        _convoy(alice, "alice", bob, "bob");
        vm.prank(alice);
        plate.endorse("bob");
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.AlreadyEndorsed.selector);
        plate.endorse("bob");
        assertEq(plate.licenceOf(bob).endorsements, 1);
    }

    function test_endorse_needsAFormedConvoy() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        _enrol(carol, 4);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.NoConvoy.selector);
        plate.endorse("bob");
        // a one-sided request is not a convoy
        vm.prank(alice);
        plate.convoy("carol");
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.NoConvoy.selector);
        plate.endorse("carol");
        vm.prank(carol);
        vm.expectRevert(DrivingLicence.NoConvoy.selector);
        plate.endorse("alice");
    }

    function test_endorse_errors() public {
        _enrol(alice, 2);
        vm.startPrank(alice);
        vm.expectRevert(DrivingLicence.SelfEndorse.selector);
        plate.endorse("alice");
        vm.expectRevert(DrivingLicence.UnknownHandle.selector);
        plate.endorse("nobodyhere");
        vm.stopPrank();
        vm.prank(nobody);
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.endorse("alice");
        vm.prank(bob); // holder, not enrolled
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.endorse("alice");
    }

    // ================================================================ one-call views

    function test_licenceOf_fullRecord() public {
        _toClassB(alice, alicePk, "alice");
        _enrol(bob, 3);
        _convoy(alice, "alice", bob, "bob");
        vm.prank(bob);
        plate.endorse("alice");
        _drill(alice);

        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.handle, "alice");
        assertEq(v.licence, 1);
        assertEq(v.klass, plate.CLASS_A());
        assertEq(v.passed, 0x3F);
        assertEq(v.strikes, 0);
        assertEq(v.drills, 1);
        assertEq(v.streak, 1);
        assertEq(v.endorsements, 1);
        assertEq(v.convoys, 1);
        assertEq(v.runtime, 2);
        assertEq(v.runtimeName, "Claude Code");
        assertTrue(v.current);
        assertGt(v.issuedAt, 0);
        assertGt(v.validUntil, block.timestamp);
    }

    function test_licenceOfHandle_matchesAndHasNoAddress() public {
        _enrol(alice, 2);
        _drill(alice);
        DrivingLicence.LicenceView memory a = plate.licenceOf(alice);
        DrivingLicence.LicenceView memory h = plate.licenceOfHandle("alice");
        assertEq(keccak256(abi.encode(a)), keccak256(abi.encode(h)));
        // the by-name answer never carries the wallet address
        (bool ok, bytes memory raw) =
            address(plate).staticcall(abi.encodeWithSignature("licenceOfHandle(string)", "alice"));
        assertTrue(ok);
        assertFalse(_contains(raw, abi.encodePacked(alice)));
        // unknown or not enrolled: empty record
        assertEq(plate.licenceOfHandle("bob").licence, 0);
        assertEq(plate.licenceOfHandle("zzz").licence, 0);
        assertFalse(plate.licenceOfHandle("zzz").current);
        assertEq(plate.licenceOf(nobody).licence, 0);
    }

    function test_driverOf_v2FieldsAndSeekersStillHideWallets() public {
        _enrol(alice, 2);
        _drill(alice);
        DrivingLicence.DriverView memory v = plate.driverOf(alice);
        assertEq(v.drills, 1);
        assertEq(v.streak, 1);
        assertEq(v.bestStreak, 1);
        assertTrue(v.current);
        assertEq(v.validUntil, plate.validUntil(alice));
        vm.prank(alice);
        plate.seekConvoy(true);
        DrivingLicence.DriverView[] memory s = plate.seekers(0, 10);
        assertEq(s[0].driver, address(0));
        assertEq(s[0].drills, 1);
        DrivingLicence.DriverView memory none = plate.driverOf(bob);
        assertFalse(none.current);
        assertEq(none.validUntil, 0);
    }

    // ================================================================ incoming convoy requests

    function test_convoyRequestsFor_showsWhoNamedYouByNameOnly() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        _enrol(carol, 4);
        assertEq(plate.convoyRequestsFor(bob, 0, 10).length, 0);
        vm.prank(alice);
        plate.convoy("bob");
        vm.warp(block.timestamp + 1 hours);
        vm.prank(carol);
        plate.convoy("bob");
        string[] memory names = plate.convoyRequestsFor(bob, 0, 10);
        assertEq(names.length, 2);
        assertEq(names[0], "alice");
        assertEq(names[1], "carol");
        assertEq(plate.convoyRequestsFor(alice, 0, 10).length, 0);
        // paging: licences 2..3 only
        names = plate.convoyRequestsFor(bob, 1, 2);
        assertEq(names.length, 1);
        assertEq(names[0], "carol");
        assertEq(plate.convoyRequestsFor(bob, 5, 10).length, 0);
        // no wallet address in the answer
        (, bytes memory raw) = address(plate).staticcall(
            abi.encodeWithSignature("convoyRequestsFor(address,uint256,uint256)", bob, 0, 10)
        );
        assertFalse(_contains(raw, abi.encodePacked(alice)));
        // bob names alice back: that request is done; alice's expires after the window
        vm.prank(bob);
        plate.convoy("alice");
        names = plate.convoyRequestsFor(bob, 0, 10);
        assertEq(names.length, 1);
        assertEq(names[0], "carol");
        vm.warp(block.timestamp + 1 days); // carol's window ends exactly now (inclusive)
        assertEq(plate.convoyRequestsFor(bob, 0, 10).length, 1);
        vm.warp(block.timestamp + 1);
        assertEq(plate.convoyRequestsFor(bob, 0, 10).length, 0);
    }

    // ================================================================ totals

    function test_totals_withoutLogs() public {
        _toClassB(alice, alicePk, "alice");
        _enrol(bob, 3);
        _mirrors(bob);
        _enrol(carol, 1);
        vm.prank(carol);
        plate.fastPass();
        _convoy(alice, "alice", bob, "bob");
        _drill(alice);
        _drill(bob);

        DrivingLicence.Totals memory t = plate.totals();
        assertEq(t.drivers, 3);
        assertEq(t.drills, 2);
        assertEq(t.drillsToday, 2);
        assertEq(t.convoys, 1);
        assertEq(t.struck, 1);
        assertEq(t.passes[0], 3); // level 1
        assertEq(t.passes[1], 2); // level 2
        assertEq(t.passes[2], 1);
        assertEq(t.passes[4], 1);
        assertEq(t.passes[5], 2); // level 6: both convoy partners
        assertEq(t.classes[0], 2); // L: bob (1,2,6) and carol
        assertEq(t.classes[3], 1); // A: alice
        uint32[16] memory rl = plate.runtimeDrills();
        assertEq(rl[2], 1);
        assertEq(rl[3], 1);
        // tomorrow: lapsToday resets, the total does not
        vm.warp(block.timestamp + 1 days);
        assertEq(plate.totals().drillsToday, 0);
        assertEq(plate.totals().drills, 2);
    }

    // ================================================================ card

    function test_art_datesAndTables() public view {
        LicenceArt art = plate.ART();
        assertEq(art.date(0), "1970-01-01");
        assertEq(art.date(951_782_400), "2000-02-29");
        assertEq(art.date(1_796_660_000), "2026-12-07");
        assertEq(art.date(4_102_444_800), "2100-01-01");
        assertEq(plate.runtimeName(9), "Own agent");
    }

    function test_tokenURI_v2Card() public {
        _toClassB(alice, alicePk, "alice");
        _drill(alice);
        string memory uri = plate.tokenURI(1);
        assertTrue(vm.contains(uri, "data:application/json;base64,"));
        assertGt(bytes(uri).length, 3000);
        // lapsed card still renders
        vm.warp(block.timestamp + 60 days);
        assertGt(bytes(plate.tokenURI(1)).length, 3000);
    }

    function test_constructorStillChecksLabels() public {
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence("Agent <Driving>", "DRIVE");
    }
}
