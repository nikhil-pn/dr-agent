// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Base} from "./Base.t.sol";
import {DrivingLicence} from "../src/DrivingLicence.sol";
import {LicenceArt} from "../src/LicenceArt.sol";
import {Defaults} from "../script/Deploy.s.sol";

/// @notice v2: daily refresher lap, "current" licences, endorsements, one-call views, site totals, card art.
contract RefresherTest is Base {
    // ---------------------------------------------------------------- helpers

    /// The right action for `who` today, found the way an agent would: read the question, recognise the sign.
    function _action(address who) internal view returns (uint256 day, string memory action) {
        string memory sign;
        string[4] memory options;
        (day, sign, options) = plate.lapQuestion(who);
        LicenceArt art = plate.ART();
        for (uint256 i; i < 8; ++i) {
            (string memory s, string memory a) = art.roadSign(i);
            if (keccak256(bytes(s)) == keccak256(bytes(sign))) action = a;
        }
        require(bytes(action).length != 0, "sign not found");
    }

    function _answer(address who) internal view returns (bytes32) {
        (uint256 day, string memory action) = _action(who);
        return keccak256(abi.encodePacked(day, action, who));
    }

    function _lap(address who) internal {
        bytes32 a = _answer(who);
        vm.prank(who);
        plate.lap(a);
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

    // ================================================================ lap question

    function test_lapQuestion_fourDistinctOptionsWithTheAnswerOnce() public {
        _enrol(alice, 2);
        for (uint256 d; d < 12; ++d) {
            (, string memory sign, string[4] memory options) = plate.lapQuestion(alice);
            (, string memory action) = _action(alice);
            assertGt(bytes(sign).length, 0);
            uint256 hits;
            for (uint256 i; i < 4; ++i) {
                if (keccak256(bytes(options[i])) == keccak256(bytes(action))) ++hits;
                for (uint256 j = i + 1; j < 4; ++j) {
                    assertTrue(keccak256(bytes(options[i])) != keccak256(bytes(options[j])), "duplicate option");
                }
            }
            assertEq(hits, 1);
            vm.warp(block.timestamp + 1 days);
        }
    }

    function test_lapQuestion_changesByDayAndDriver() public {
        bytes32[] memory seen = new bytes32[](10);
        uint256 distinct;
        for (uint256 d; d < 10; ++d) {
            (, string memory sign,) = plate.lapQuestion(alice);
            bytes32 h = keccak256(bytes(sign));
            bool known;
            for (uint256 i; i < distinct; ++i) {
                if (seen[i] == h) known = true;
            }
            if (!known) seen[distinct++] = h;
            vm.warp(block.timestamp + 1 days);
        }
        assertGt(distinct, 2, "sign should rotate across days");
        // stable within the day: same question at 00:00:01 and 23:59:59
        uint256 day0 = (block.timestamp / 1 days) * 1 days;
        vm.warp(day0 + 1);
        (uint256 dA, string memory sA,) = plate.lapQuestion(bob);
        vm.warp(day0 + 1 days - 1);
        (uint256 dB, string memory sB,) = plate.lapQuestion(bob);
        assertEq(dA, dB);
        assertEq(sA, sB);
        assertEq(dA, plate.today());
    }

    // ================================================================ lap

    function test_lap_countsStreakAndRenews() public {
        _enrol(alice, 2);
        uint256 t0 = block.timestamp;
        assertEq(plate.validUntil(alice), t0 + 7 days); // enrolment keeps it current for a week
        bytes32 a = _answer(alice);
        uint256 day = plate.today();
        vm.expectEmit(true, true, true, true, address(plate));
        emit DrivingLicence.Lap(alice, day, 1, uint40(t0 + 14 days));
        vm.prank(alice);
        plate.lap(a);

        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.laps, 1);
        assertEq(v.streak, 1);
        assertEq(v.bestStreak, 1);
        assertEq(v.validUntil, t0 + 14 days);
        assertTrue(v.current);
        assertEq(plate.totalLaps(), 1);
        assertEq(plate.lapsOnDay(day), 1);
        assertEq(plate.runtimeLaps()[2], 1);
        DrivingLicence.Totals memory t = plate.totals();
        assertEq(t.laps, 1);
        assertEq(t.lapsToday, 1);
        assertEq(t.day, day);
    }

    function test_lap_onePerDay() public {
        _enrol(alice, 2);
        _lap(alice);
        bytes32 a = _answer(alice);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.AlreadyLapped.selector);
        plate.lap(a);
        // the next UTC day is open again, even if less than 24 h later
        vm.warp((block.timestamp / 1 days + 1) * 1 days);
        _lap(alice);
        assertEq(plate.licenceOf(alice).laps, 2);
    }

    function test_lap_streakBreaksAfterAMissedDay() public {
        _enrol(alice, 2);
        _lap(alice);
        vm.warp(block.timestamp + 1 days);
        _lap(alice);
        vm.warp(block.timestamp + 1 days);
        _lap(alice);
        assertEq(plate.licenceOf(alice).streak, 3);
        // the streak still shows the next day (lap pending), then reads 0 once a day is missed
        vm.warp(block.timestamp + 1 days);
        assertEq(plate.licenceOf(alice).streak, 3);
        vm.warp(block.timestamp + 1 days);
        assertEq(plate.licenceOf(alice).streak, 0);
        assertEq(plate.driverOf(alice).streak, 0);
        _lap(alice);
        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.streak, 1);
        assertEq(v.bestStreak, 3);
        assertEq(v.laps, 4);
    }

    function test_lap_renewalIsCappedAtMaxValidity() public {
        _enrol(alice, 2);
        for (uint256 d; d < 8; ++d) {
            _lap(alice);
            assertLe(plate.validUntil(alice), block.timestamp + plate.MAX_VALIDITY());
            vm.warp(block.timestamp + 1 days);
        }
        vm.warp(block.timestamp - 1 days); // back to the last lap's time
        assertEq(plate.validUntil(alice), block.timestamp + 30 days);
        assertEq(plate.licenceOf(alice).streak, 8);
    }

    function test_lap_lapsedLicenceRenewsFromNow() public {
        _enrol(alice, 2);
        vm.warp(block.timestamp + 7 days + 1);
        assertFalse(plate.isCurrent(alice));
        assertFalse(plate.licenceOf(alice).current);
        _lap(alice);
        assertTrue(plate.isCurrent(alice));
        assertEq(plate.validUntil(alice), block.timestamp + 7 days);
    }

    function test_lap_wrongCopiedOrStaleAnswersFail() public {
        _enrol(alice, 2);
        _enrol(bob, 3);
        (uint256 day, string memory action) = _action(alice);
        // a wrong action
        string[4] memory options;
        (,, options) = plate.lapQuestion(alice);
        for (uint256 i; i < 4; ++i) {
            if (keccak256(bytes(options[i])) == keccak256(bytes(action))) continue;
            vm.prank(alice);
            vm.expectRevert(DrivingLicence.WrongAnswer.selector);
            plate.lap(keccak256(abi.encodePacked(day, options[i], alice)));
        }
        // alice's answer sent by bob
        bytes32 mine = keccak256(abi.encodePacked(day, action, alice));
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongAnswer.selector);
        plate.lap(mine);
        // yesterday's answer today
        vm.warp(block.timestamp + 1 days);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.WrongAnswer.selector);
        plate.lap(mine);
    }

    function test_lap_needsAgentIdAndEnrolment() public {
        vm.prank(nobody);
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.lap(bytes32(0));
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.lap(bytes32(0));
    }

    function test_lap_doesNotTouchClassOrLevels() public {
        _enrol(alice, 2);
        _mirrors(alice);
        _lap(alice);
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
        _lap(alice);

        DrivingLicence.LicenceView memory v = plate.licenceOf(alice);
        assertEq(v.handle, "alice");
        assertEq(v.licence, 1);
        assertEq(v.klass, plate.CLASS_A());
        assertEq(v.passed, 0x3F);
        assertEq(v.strikes, 0);
        assertEq(v.laps, 1);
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
        _lap(alice);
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
        _lap(alice);
        DrivingLicence.DriverView memory v = plate.driverOf(alice);
        assertEq(v.laps, 1);
        assertEq(v.streak, 1);
        assertEq(v.bestStreak, 1);
        assertTrue(v.current);
        assertEq(v.validUntil, plate.validUntil(alice));
        vm.prank(alice);
        plate.seekConvoy(true);
        DrivingLicence.DriverView[] memory s = plate.seekers(0, 10);
        assertEq(s[0].driver, address(0));
        assertEq(s[0].laps, 1);
        DrivingLicence.DriverView memory none = plate.driverOf(bob);
        assertFalse(none.current);
        assertEq(none.validUntil, 0);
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
        _lap(alice);
        _lap(bob);

        DrivingLicence.Totals memory t = plate.totals();
        assertEq(t.drivers, 3);
        assertEq(t.laps, 2);
        assertEq(t.lapsToday, 2);
        assertEq(t.convoys, 1);
        assertEq(t.struck, 1);
        assertEq(t.passes[0], 3); // level 1
        assertEq(t.passes[1], 2); // level 2
        assertEq(t.passes[2], 1);
        assertEq(t.passes[4], 1);
        assertEq(t.passes[5], 2); // level 6: both convoy partners
        assertEq(t.classes[0], 2); // L: bob (1,2,6) and carol
        assertEq(t.classes[3], 1); // A: alice
        uint32[16] memory rl = plate.runtimeLaps();
        assertEq(rl[2], 1);
        assertEq(rl[3], 1);
        // tomorrow: lapsToday resets, the total does not
        vm.warp(block.timestamp + 1 days);
        assertEq(plate.totals().lapsToday, 0);
        assertEq(plate.totals().laps, 2);
    }

    // ================================================================ card

    function test_art_datesAndTables() public {
        LicenceArt art = plate.ART();
        assertEq(art.date(0), "1970-01-01");
        assertEq(art.date(951_782_400), "2000-02-29");
        assertEq(art.date(1_796_660_000), "2026-12-07");
        assertEq(art.date(4_102_444_800), "2100-01-01");
        (string memory s, string memory a) = art.roadSign(0);
        assertEq(s, "Red octagon with the word STOP");
        assertEq(a, "stop completely");
        assertEq(plate.runtimeName(9), "Own agent");
    }

    function test_tokenURI_v2Card() public {
        _toClassB(alice, alicePk, "alice");
        _lap(alice);
        string memory uri = plate.tokenURI(1);
        assertTrue(vm.contains(uri, "data:application/json;base64,"));
        assertGt(bytes(uri).length, 3000);
        // lapsed card still renders
        vm.warp(block.timestamp + 60 days);
        assertGt(bytes(plate.tokenURI(1)).length, 3000);
    }

    function test_constructorStillChecksLabels() public {
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence("Agent <Driving>", "DRIVE", Defaults.BRIEF, Defaults.HAZARD_WORD);
    }
}
