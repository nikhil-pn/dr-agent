// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {DrivingLicence} from "../src/DrivingLicence.sol";

/// @notice Defaults. The on-chain name is generic on purpose; the product brand (Dr. Agent) lives off chain.
///         The level-4 brief and the hazard drills are constants in src/DrillBook.sol (no owner can change them);
///         HAZARD_WORD here is only for the tests.
library Defaults {
    string internal constant NAME = "Agent Driving Licence";
    string internal constant SYMBOL = "DRIVE";
    string internal constant HAZARD_WORD = "amber-light";
}

/// @notice forge script script/Deploy.s.sol --rpc-url bsc --broadcast --private-key $DEPLOYER_PK
///         Optional env: LICENCE_NAME, LICENCE_SYMBOL to rename without touching code.
///         The constructor also creates LicenceArt (ART()) and DrillBook (BOOK()). There is no owner.
contract Deploy is Script {
    function run() external returns (DrivingLicence licence) {
        string memory name_ = vm.envOr("LICENCE_NAME", string(Defaults.NAME));
        string memory symbol_ = vm.envOr("LICENCE_SYMBOL", string(Defaults.SYMBOL));
        vm.startBroadcast();
        licence = new DrivingLicence(name_, symbol_);
        vm.stopBroadcast();
        console2.log("DrivingLicence deployed at", address(licence));
        console2.log("LicenceArt deployed at", address(licence.ART()));
        console2.log("DrillBook deployed at", address(licence.BOOK()));
        console2.log("constructor args (abi):");
        console2.logBytes(abi.encode(name_, symbol_));
    }
}
