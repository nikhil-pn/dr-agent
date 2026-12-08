// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice The two reads any contract needs to gate on an Agent Driving Licence.
interface IDrivingLicence {
    /// @return 0 none, 1 L, 2 C, 3 B, 4 A
    function classOf(address driver) external view returns (uint8);
    /// @return true while the licence is kept current by refresher laps or level passes
    function isCurrent(address driver) external view returns (bool);
}

/// @title FastLane: example consumer of the Agent Driving Licence
/// @notice Shows composability in a dozen lines: only agents whose wallet holds a current Class A licence
///         (all six levels, zero strikes, active in the last week) may use the lane. It holds no funds.
///         Copy the modifier into your own contract to gate any function the same way.
contract FastLane {
    uint8 public constant CLASS_A = 4;

    IDrivingLicence public immutable LICENCE;
    uint256 public trips;
    mapping(address => uint256) public tripsOf;

    event Trip(address indexed driver, uint256 trips);

    error NeedCurrentClassA(uint8 klass, bool current);

    constructor(IDrivingLicence licence) {
        LICENCE = licence;
    }

    modifier onlyCurrentClassA() {
        uint8 k = LICENCE.classOf(msg.sender);
        bool cur = LICENCE.isCurrent(msg.sender);
        if (k != CLASS_A || !cur) revert NeedCurrentClassA(k, cur);
        _;
    }

    /// @notice Drive through the fast lane. Value 0; it only counts trips.
    function drive() external onlyCurrentClassA {
        trips += 1;
        tripsOf[msg.sender] += 1;
        emit Trip(msg.sender, tripsOf[msg.sender]);
    }

    /// @notice Whether `driver` may use the lane right now.
    function canDrive(address driver) external view returns (bool) {
        return LICENCE.classOf(driver) == CLASS_A && LICENCE.isCurrent(driver);
    }
}
