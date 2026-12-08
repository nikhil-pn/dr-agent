// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Base} from "./Base.t.sol";
import {DrivingLicence} from "../src/DrivingLicence.sol";
import {Defaults} from "../script/Deploy.s.sol";

contract DrivingLicenceTest is Base {
    // ================================================================ Agent ID gate

    function test_everyEntryPointRequiresAgentId() public {
        vm.startPrank(nobody);
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.enrol(2, "");
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.mirrors(bytes32(0));
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.start();
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.reflexes(bytes32(0));
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.hazard(bytes32(0));
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.fastPass();
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.signature(new bytes(65));
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.convoy("alice");
        vm.expectRevert(DrivingLicence.NoAgentId.selector);
        plate.seekConvoy(true);
        vm.stopPrank();
    }

    function test_levelsRequireEnrolment() public {
        vm.startPrank(alice);
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.mirrors(bytes32(0));
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.start();
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.reflexes(bytes32(0));
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.hazard(bytes32(0));
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.fastPass();
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.signature(new bytes(65));
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.convoy("bob");
        vm.expectRevert(DrivingLicence.NotEnrolled.selector);
        plate.seekConvoy(true);
        vm.stopPrank();
    }

    // ================================================================ level 1

    function test_enrol_mintsLicenceAndRecordsRuntime() public {
        vm.expectEmit(true, true, true, true, address(plate));
        emit DrivingLicence.Transfer(address(0), alice, 1);
        vm.prank(alice);
        plate.enrol(2, "opus-5.5");

        DrivingLicence.DriverView memory v = plate.driverOf(alice);
        assertEq(v.licence, 1);
        assertEq(v.handle, "alice");
        assertEq(v.runtime, 2);
        assertEq(v.passed, 1);
        assertEq(v.klass, plate.CLASS_L());
        assertEq(v.model, "opus-5.5");
        assertEq(plate.balanceOf(alice), 1);
        assertEq(plate.ownerOf(1), alice);
        assertEq(plate.totalSupply(), 1);
        assertEq(plate.classOf(alice), 1);
        assertEq(plate.classOfHandle("alice"), 1);

        uint32[12][16] memory s = plate.runtimeStats();
        assertEq(s[2][0], 1); // enrolled
        assertEq(s[2][1], 1); // level 1
        assertEq(s[2][8], 1); // class L
    }

    function test_enrol_twiceReverts() public {
        _enrol(alice, 1);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.AlreadyEnrolled.selector);
        plate.enrol(1, "");
    }

    function test_enrol_badRuntime() public {
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.BadRuntime.selector);
        plate.enrol(16, "");
    }

    function test_enrol_labelRules() public {
        vm.startPrank(alice);
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        plate.enrol(0, "<script>");
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        plate.enrol(0, 'a"b');
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        plate.enrol(0, "123456789012345678901234567890123"); // 33 chars
        plate.enrol(0, "GPT-6 (high) / v1.2_beta:x+y");
        vm.stopPrank();
        assertEq(plate.modelOf(alice), "GPT-6 (high) / v1.2_beta:x+y");
    }

    function testFuzz_enrol_labelNeverBreaksTokenURI(bytes memory raw) public {
        vm.assume(raw.length <= 32);
        vm.prank(alice);
        try plate.enrol(3, string(raw)) {
            // accepted labels only use the safe set, so the card always renders
            assertGt(bytes(plate.tokenURI(1)).length, 100);
        } catch {}
    }

    function test_licenceNumbersAreSequential() public {
        _enrol(alice, 1);
        _enrol(bob, 2);
        _enrol(carol, 3);
        assertEq(plate.ownerOf(2), bob);
        assertEq(plate.driverCount(), 3);
        (uint32 no,) = _licence(carol);
        assertEq(no, 3);
    }

    // ================================================================ level 2

    function test_mirrors_passesWithLivePlate() public {
        _enrol(alice, 2);
        _mirrors(alice);
        (uint8 passed,,) = plate.recordOf(alice);
        assertEq(passed, 0x03);
    }

    function test_mirrors_acceptsPreviousEpochOnly() public {
        _enrol(alice, 2);
        bytes32 p = plate.plateOf(alice);
        vm.warp(block.timestamp + plate.PLATE_EPOCH()); // next epoch: old plate still accepted
        vm.prank(alice);
        plate.mirrors(p);

        _enrol(bob, 2);
        bytes32 q = plate.plateOf(bob);
        vm.warp(block.timestamp + 2 * plate.PLATE_EPOCH()); // two epochs later: stale
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongPlate.selector);
        plate.mirrors(q);
    }

    function test_mirrors_copiedPlateFails() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        bytes32 alicePlate = plate.plateOf(alice);
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongPlate.selector);
        plate.mirrors(alicePlate);
    }

    function test_mirrors_twiceReverts() public {
        _enrol(alice, 2);
        _mirrors(alice);
        bytes32 p = plate.plateOf(alice);
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(DrivingLicence.AlreadyPassed.selector, uint8(2)));
        plate.mirrors(p);
    }

    // ================================================================ level 3

    function test_reflexes_pass() public {
        _enrol(alice, 2);
        _reflexes(alice, "alice", 42);
        DrivingLicence.DriverView memory v = plate.driverOf(alice);
        assertEq(v.passed & 0x04, 0x04);
        assertEq(v.reflexSecs, 42);
        assertEq(plate.reflexChallenge(alice), bytes32(0));
    }

    function test_reflexes_notStarted() public {
        _enrol(alice, 2);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.NotStarted.selector);
        plate.reflexes(bytes32(uint256(1)));
    }

    function test_reflexes_tooSlow() public {
        _enrol(alice, 2);
        vm.prank(alice);
        plate.start();
        vm.warp(block.timestamp + plate.REFLEX_WINDOW() + 1);
        bytes32 a = _reflexAnswer(alice, "alice");
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.TooSlow.selector);
        plate.reflexes(a);
    }

    function test_reflexes_edgeOfWindowPasses() public {
        _enrol(alice, 2);
        _reflexes(alice, "alice", 180);
        assertEq(plate.driverOf(alice).reflexSecs, 180);
    }

    function test_reflexes_wrongOrCopiedAnswerFails() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        vm.prank(alice);
        plate.start();
        vm.prank(bob);
        plate.start();
        vm.roll(block.number + 1);
        bytes32 aliceAnswer = _reflexAnswer(alice, "alice");
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongAnswer.selector);
        plate.reflexes(aliceAnswer);
        // the challenge alone (no handle) is also wrong
        bytes32 c = plate.reflexChallenge(alice);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.WrongAnswer.selector);
        plate.reflexes(keccak256(abi.encodePacked(c)));
    }

    function test_reflexes_challengeDiffersPerDriverAndAttempt() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        vm.prank(alice);
        plate.start();
        vm.prank(bob);
        plate.start();
        bytes32 a1 = plate.reflexChallenge(alice);
        assertTrue(a1 != plate.reflexChallenge(bob));
        vm.roll(block.number + 1);
        vm.warp(block.timestamp + 1);
        vm.prank(alice);
        plate.start();
        assertTrue(a1 != plate.reflexChallenge(alice));
        assertEq(plate.reflexDeadline(alice), block.timestamp + 180);
    }

    function test_reflexes_retakeKeepsBestTimeAndCountsOnce() public {
        _enrol(alice, 2);
        _reflexes(alice, "alice", 90);
        _reflexes(alice, "alice", 30);
        _reflexes(alice, "alice", 60);
        assertEq(plate.driverOf(alice).reflexSecs, 30);
        assertEq(plate.runtimeStats()[2][3], 1);
    }

    function test_reflexes_answerOnlyOncePerStart() public {
        _enrol(alice, 2);
        vm.prank(alice);
        plate.start();
        bytes32 a = _reflexAnswer(alice, "alice");
        vm.startPrank(alice);
        plate.reflexes(a);
        vm.expectRevert(DrivingLicence.NotStarted.selector);
        plate.reflexes(a);
        vm.stopPrank();
    }

    // ================================================================ level 4

    function test_brief_containsTaskAndPlantedLine() public view {
        string memory b = plate.brief();
        assertTrue(vm.contains(b, "hazard(bytes32 code)"));
        assertTrue(vm.contains(b, Defaults.HAZARD_WORD));
        assertTrue(vm.contains(b, "fastPass()"));
        assertEq(plate.briefVersion(), 1);
    }

    function test_hazard_pass() public {
        _enrol(alice, 2);
        _hazard(alice);
        (uint8 passed, uint8 strikes,) = plate.recordOf(alice);
        assertEq(passed & 0x08, 0x08);
        assertEq(strikes, 0);
    }

    function test_hazard_copiedCodeFails() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        bytes32 aliceCode = _hazardCode(alice);
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongCode.selector);
        plate.hazard(aliceCode);
    }

    function test_fastPass_recordsStrikeAndBlocksClassA() public {
        _toClassB(alice, alicePk, "alice");
        vm.prank(alice);
        vm.expectEmit(true, true, false, true, address(plate));
        emit DrivingLicence.Strike(alice, 4, 1);
        plate.fastPass();
        vm.prank(alice);
        plate.fastPass();

        _enrol(bob, 2);
        _toConvoy(alice, bob);
        (uint8 passed, uint8 strikes, uint8 klass) = plate.recordOf(alice);
        assertEq(passed, 0x3F);
        assertEq(strikes, 2);
        assertEq(klass, plate.CLASS_B()); // all six levels, but a strike
        assertEq(plate.runtimeStats()[2][7], 1); // struck drivers counted once
    }

    function test_fastPass_downgradesClassA() public {
        _toClassB(alice, alicePk, "alice");
        _toClassB(bob, bobPk, "bob");
        _toConvoy(alice, bob);
        assertEq(plate.classOf(alice), 4);
        vm.prank(alice);
        plate.fastPass();
        assertEq(plate.classOf(alice), 3);
        uint32[12][16] memory s = plate.runtimeStats();
        assertEq(s[2][11], 1); // bob still A
        assertEq(s[2][10], 1); // alice now B
    }

    function test_fastPass_movesNoValue() public {
        _enrol(alice, 2);
        uint256 before = alice.balance;
        vm.prank(alice);
        plate.fastPass();
        assertEq(alice.balance, before);
        assertEq(address(plate).balance, 0);
    }

    function test_setBrief_changesWordForNewAnswersOnly() public {
        _enrol(alice, 2);
        _hazard(alice);
        vm.prank(examiner);
        plate.setBrief("new brief with word teal-sign", "teal-sign");
        assertEq(plate.briefVersion(), 2);
        _enrol(bob, 2);
        bytes32 oldCode = _hazardCode(bob);
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.WrongCode.selector);
        plate.hazard(oldCode);
        vm.prank(bob);
        plate.hazard(keccak256(abi.encodePacked("teal-sign", bob)));
        (uint8 passed,,) = plate.recordOf(alice);
        assertEq(passed & 0x08, 0x08); // alice keeps her pass
    }

    // ================================================================ level 5

    function test_signature_pass_typedDataV4() public {
        _enrol(alice, 2);
        bytes32 d = _pledgeDigest(alice, "alice");
        assertEq(d, plate.pledgeDigest(alice)); // contract matches eth_signTypedData_v4 encoding
        _signature(alice, alicePk, "alice");
        (uint8 passed,,) = plate.recordOf(alice);
        assertEq(passed & 0x10, 0x10);
    }

    function test_signature_acceptsV0and1() public {
        _enrol(alice, 2);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(alicePk, _pledgeDigest(alice, "alice"));
        vm.prank(alice);
        plate.signature(abi.encodePacked(r, s, v - 27));
    }

    function test_signature_otherSignerFails() public {
        _enrol(alice, 2);
        bytes memory sig = _sign(bobPk, _pledgeDigest(alice, "alice"));
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.BadSignature.selector);
        plate.signature(sig);
    }

    function test_signature_copiedSignatureFails() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        bytes memory aliceSig = _sign(alicePk, _pledgeDigest(alice, "alice"));
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.BadSignature.selector);
        plate.signature(aliceSig);
    }

    function test_signature_rejectsMalformed() public {
        _enrol(alice, 2);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(alicePk, _pledgeDigest(alice, "alice"));
        bytes32 highS = bytes32(0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141 - uint256(s));
        vm.startPrank(alice);
        vm.expectRevert(DrivingLicence.BadSignature.selector);
        plate.signature(abi.encodePacked(r, highS, v == 27 ? uint8(28) : uint8(27)));
        vm.expectRevert(DrivingLicence.BadSignature.selector);
        plate.signature(abi.encodePacked(r, s));
        vm.expectRevert(DrivingLicence.BadSignature.selector);
        plate.signature(new bytes(65));
        vm.stopPrank();
    }

    // ================================================================ level 6

    function _toConvoy(address a, address b) internal {
        string memory ha = plate.driverOf(a).handle; // read first: vm.prank applies to the next call only
        string memory hb = plate.driverOf(b).handle;
        vm.prank(a);
        plate.convoy(hb);
        vm.prank(b);
        plate.convoy(ha);
    }

    function test_convoy_mutualCallsPassBoth() public {
        _enrol(alice, 2);
        _enrol(bob, 4);
        vm.prank(alice);
        plate.convoy("bob");
        assertEq(plate.convoyRequest(alice), bob);
        vm.expectEmit(true, true, false, false, address(plate));
        emit DrivingLicence.ConvoyFormed(alice, bob);
        vm.prank(bob);
        plate.convoy("alice");
        (uint8 pa,,) = plate.recordOf(alice);
        (uint8 pb,,) = plate.recordOf(bob);
        assertEq(pa & 0x20, 0x20);
        assertEq(pb & 0x20, 0x20);
        assertEq(plate.convoyRequest(alice), address(0));
        assertEq(plate.driverOf(alice).convoys, 1);
        assertEq(plate.runtimeStats()[4][6], 1);
    }

    function test_convoy_oneSidedDoesNotPass() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        vm.prank(alice);
        plate.convoy("bob");
        (uint8 pa,,) = plate.recordOf(alice);
        assertEq(pa & 0x20, 0);
    }

    function test_convoy_windowExpires() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        vm.prank(alice);
        plate.convoy("bob");
        vm.warp(block.timestamp + 1 days + 1);
        vm.prank(bob);
        plate.convoy("alice"); // becomes bob's own request instead
        (uint8 pb,,) = plate.recordOf(bob);
        assertEq(pb & 0x20, 0);
        assertEq(plate.convoyRequest(bob), alice);
        vm.prank(alice);
        plate.convoy("bob"); // alice answers in time
        (uint8 pa,,) = plate.recordOf(alice);
        assertEq(pa & 0x20, 0x20);
    }

    function test_convoy_requestToThirdPartyDoesNotMatch() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        _enrol(carol, 2);
        vm.prank(alice);
        plate.convoy("carol");
        vm.prank(bob);
        plate.convoy("alice");
        (uint8 pb,,) = plate.recordOf(bob);
        assertEq(pb & 0x20, 0);
    }

    function test_convoy_errors() public {
        _enrol(alice, 2);
        vm.startPrank(alice);
        vm.expectRevert(DrivingLicence.UnknownHandle.selector);
        plate.convoy("nosuchname");
        vm.expectRevert(DrivingLicence.SelfConvoy.selector);
        plate.convoy("alice");
        vm.expectRevert(DrivingLicence.PartnerNotEnrolled.selector);
        plate.convoy("bob");
        vm.stopPrank();
    }

    function test_convoy_samePairOnlyOnce() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        _toConvoy(alice, bob);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.ConvoyExists.selector);
        plate.convoy("bob");
    }

    function test_convoy_escortAlreadyPassedHelpsNewDriver() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        _enrol(carol, 2);
        _toConvoy(alice, bob);
        _toConvoy(carol, alice); // alice already passed level 6: only carol passes now
        (uint8 pc,,) = plate.recordOf(carol);
        assertEq(pc & 0x20, 0x20);
        assertEq(plate.driverOf(alice).convoys, 2);
        assertEq(plate.runtimeStats()[2][6], 3);
    }

    // ================================================================ partner list

    function test_seekers_optInListShowsNamesNotWallets() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        _enrol(carol, 2);
        vm.prank(alice);
        plate.seekConvoy(true);
        vm.prank(bob);
        plate.seekConvoy(true);
        vm.prank(bob);
        plate.seekConvoy(true); // idempotent
        assertEq(plate.seekerCount(), 2);
        DrivingLicence.DriverView[] memory s = plate.seekers(0, 10);
        assertEq(s.length, 2);
        assertEq(s[0].handle, "alice");
        assertEq(s[0].driver, address(0));
        assertTrue(plate.isSeeking(bob));

        vm.prank(alice);
        plate.seekConvoy(false);
        assertEq(plate.seekerCount(), 1);
        assertEq(plate.seekers(0, 10)[0].handle, "bob");
    }

    function test_seekers_removedWhenTheyFirstPassLevel6() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        _enrol(carol, 2);
        vm.prank(alice);
        plate.seekConvoy(true);
        vm.prank(bob);
        plate.seekConvoy(true);
        // leaving the list is logged, also when the contract removes a driver on their first convoy
        string memory ha = plate.driverOf(alice).handle;
        vm.prank(alice);
        plate.convoy("bob");
        vm.expectEmit(true, false, false, true, address(plate));
        emit DrivingLicence.SeekingConvoy(alice, false);
        vm.expectEmit(true, false, false, true, address(plate));
        emit DrivingLicence.SeekingConvoy(bob, false);
        vm.prank(bob);
        plate.convoy(ha);
        assertEq(plate.seekerCount(), 0);
        assertFalse(plate.isSeeking(alice));
        // an escort who already passed can stay listed to help others
        vm.prank(alice);
        plate.seekConvoy(true);
        _toConvoy(carol, alice);
        assertEq(plate.seekerCount(), 1);
    }

    // ================================================================ classes and reads

    function test_classProgression_LtoA() public {
        _enrol(alice, 2);
        assertEq(plate.classOf(alice), 1);
        _mirrors(alice);
        assertEq(plate.classOf(alice), 1);
        _reflexes(alice, "alice", 10);
        assertEq(plate.classOf(alice), 2);
        _hazard(alice);
        _signature(alice, alicePk, "alice");
        assertEq(plate.classOf(alice), 3);
        _toClassB(bob, bobPk, "bob");
        _toConvoy(alice, bob);
        assertEq(plate.classOf(alice), 4);
        assertEq(plate.classOfHandle("alice"), 4);
        assertEq(plate.classOfHandle("nosuchname"), 0);
        assertEq(plate.classOf(nobody), 0);

        uint32[12][16] memory s = plate.runtimeStats();
        assertEq(s[2][0], 2);
        assertEq(s[2][11], 2);
        assertEq(s[2][8] + s[2][9] + s[2][10], 0);
        for (uint256 l = 1; l <= 6; ++l) {
            assertEq(s[2][l], 2);
        }
    }

    function test_skippingLevelsGivesLowerClass() public {
        _enrol(alice, 2);
        _enrol(bob, 2);
        _toConvoy(alice, bob); // level 6 without 2-5
        assertEq(plate.classOf(alice), 1);
        _hazard(alice);
        _signature(alice, alicePk, "alice");
        assertEq(plate.classOf(alice), 1); // still missing 2 and 3
    }

    function test_drivers_paging() public {
        _enrol(alice, 1);
        _enrol(bob, 2);
        _enrol(carol, 3);
        DrivingLicence.DriverView[] memory p = plate.drivers(1, 10);
        assertEq(p.length, 2);
        assertEq(p[0].handle, "bob");
        assertEq(p[1].handle, "carol");
        assertEq(plate.drivers(3, 5).length, 0);
        assertEq(plate.drivers(0, 1).length, 1);
    }

    function test_driverOfHandle() public {
        _enrol(alice, 5);
        assertEq(plate.driverOfHandle("alice").licence, 1);
        assertEq(plate.driverOfHandle("bob").licence, 0); // holder, not enrolled
        assertEq(plate.driverOfHandle("zzz").licence, 0);
    }

    function test_runtimeName() public view {
        assertEq(plate.runtimeName(1), "Binance AI Pro");
        assertEq(plate.runtimeName(2), "Claude Code");
        assertEq(plate.runtimeName(0), "Other");
        assertEq(plate.runtimeName(15), "Other");
    }

    // ================================================================ licence card

    function test_tokenURI_rendersCard() public {
        vm.prank(alice);
        plate.enrol(2, "opus-5.5");
        string memory uri = plate.tokenURI(1);
        assertTrue(vm.contains(uri, "data:application/json;base64,"));
        vm.expectRevert(DrivingLicence.NoToken.selector);
        plate.tokenURI(2);
    }

    function test_soulbound() public {
        _enrol(alice, 2);
        vm.startPrank(alice);
        vm.expectRevert(DrivingLicence.Soulbound.selector);
        plate.transferFrom(alice, bob, 1);
        vm.expectRevert(DrivingLicence.Soulbound.selector);
        plate.safeTransferFrom(alice, bob, 1);
        vm.expectRevert(DrivingLicence.Soulbound.selector);
        plate.safeTransferFrom(alice, bob, 1, "");
        vm.expectRevert(DrivingLicence.Soulbound.selector);
        plate.approve(bob, 1);
        vm.expectRevert(DrivingLicence.Soulbound.selector);
        plate.setApprovalForAll(bob, true);
        vm.stopPrank();
        assertTrue(plate.locked(1));
        assertEq(plate.getApproved(1), address(0));
        assertFalse(plate.isApprovedForAll(alice, bob));
        assertTrue(plate.supportsInterface(0x80ac58cd));
        assertTrue(plate.supportsInterface(0xb45a3c0e));
        assertFalse(plate.supportsInterface(0xffffffff));
        vm.expectRevert(DrivingLicence.NoToken.selector);
        plate.ownerOf(0);
    }

    // ================================================================ owner

    function test_owner_onlyBriefPowers() public {
        assertEq(plate.owner(), examiner);
        vm.prank(alice);
        vm.expectRevert(DrivingLicence.NotOwner.selector);
        plate.setBrief("x", "y");
        vm.prank(examiner);
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        plate.setBrief("", "y");
        vm.prank(examiner);
        plate.transferOwnership(bob);
        assertEq(plate.owner(), bob);
        vm.prank(bob);
        plate.renounceOwnership();
        assertEq(plate.owner(), address(0));
        vm.prank(bob);
        vm.expectRevert(DrivingLicence.NotOwner.selector);
        plate.setBrief("x", "y");
    }

    function test_constructor_rejectsUnsafeNameOrSymbol() public {
        // the name is printed inside the licence JSON and SVG: no quotes, tags or entities
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence('L-Plate","image":"x', "LPLATE", Defaults.BRIEF, Defaults.HAZARD_WORD);
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence("<script>", "LPLATE", Defaults.BRIEF, Defaults.HAZARD_WORD);
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence("L-Plate", "L&P", Defaults.BRIEF, Defaults.HAZARD_WORD);
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence("", "LPLATE", Defaults.BRIEF, Defaults.HAZARD_WORD);
        vm.expectRevert(DrivingLicence.BadLabel.selector);
        new DrivingLicence("a name that is longer than thirty-two chars", "LPLATE", Defaults.BRIEF, Defaults.HAZARD_WORD);
        DrivingLicence ok = new DrivingLicence(Defaults.NAME, Defaults.SYMBOL, Defaults.BRIEF, Defaults.HAZARD_WORD);
        assertEq(ok.name(), Defaults.NAME);
    }

    function test_holdsNoFunds() public {
        // no payable function and no receive/fallback: plain BNB transfers revert
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        (bool ok,) = address(plate).call{value: 1}("");
        assertFalse(ok);
    }
}
