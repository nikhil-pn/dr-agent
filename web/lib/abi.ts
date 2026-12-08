// THE contract ABI module. Every contract read on the site goes through lib/chain.ts with these ABIs.
//
// licenceAbi   v2 `DrivingLicence` ("Agent Driving Licence" / DRIVE), generated from
//              contracts/out/DrivingLicence.sol/DrivingLicence.json (read functions the site uses).
// licenceAbiV1 v1 `LPlate` (0x9300…0688), kept so the site still works when NEXT_PUBLIC_LPLATE_ADDRESS points at v1.
// lib/chain.ts detects the version once (todaysDrill() exists only on v2) and decodes with the matching ABI.
// Regenerate: cd contracts && forge build, then rebuild `licenceAbi` from the JSON above.

export const licenceAbi = [
  {
    "type": "function",
    "name": "DRILLS",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "EIP712_NAME",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "EIP712_VERSION",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "RENEWAL",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "brief",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "classOf",
    "inputs": [
      {
        "name": "a",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint8",
        "internalType": "uint8"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "classOfHandle",
    "inputs": [
      {
        "name": "handle",
        "type": "string",
        "internalType": "string"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint8",
        "internalType": "uint8"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "convoyRequest",
    "inputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "convoyRequestsFor",
    "inputs": [
      {
        "name": "a",
        "type": "address",
        "internalType": "address"
      },
      {
        "name": "from",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "count",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "names",
        "type": "string[]",
        "internalType": "string[]"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "driverCount",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "driverOfHandle",
    "inputs": [
      {
        "name": "handle",
        "type": "string",
        "internalType": "string"
      }
    ],
    "outputs": [
      {
        "name": "v",
        "type": "tuple",
        "internalType": "struct DrivingLicence.DriverView",
        "components": [
          {
            "name": "driver",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "enrolledAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "lastPassAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "reflexSecs",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "model",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "drills",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "streak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "bestStreak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "validUntil",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "current",
            "type": "bool",
            "internalType": "bool"
          },
          {
            "name": "endorsements",
            "type": "uint32",
            "internalType": "uint32"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "drivers",
    "inputs": [
      {
        "name": "from",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "count",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "out",
        "type": "tuple[]",
        "internalType": "struct DrivingLicence.DriverView[]",
        "components": [
          {
            "name": "driver",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "enrolledAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "lastPassAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "reflexSecs",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "model",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "drills",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "streak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "bestStreak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "validUntil",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "current",
            "type": "bool",
            "internalType": "bool"
          },
          {
            "name": "endorsements",
            "type": "uint32",
            "internalType": "uint32"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isCurrent",
    "inputs": [
      {
        "name": "a",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "bool",
        "internalType": "bool"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "licenceOfHandle",
    "inputs": [
      {
        "name": "handle",
        "type": "string",
        "internalType": "string"
      }
    ],
    "outputs": [
      {
        "name": "v",
        "type": "tuple",
        "internalType": "struct DrivingLicence.LicenceView",
        "components": [
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "drills",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "streak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "bestStreak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "validUntil",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "current",
            "type": "bool",
            "internalType": "bool"
          },
          {
            "name": "endorsements",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "runtimeName",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "issuedAt",
            "type": "uint40",
            "internalType": "uint40"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "name",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "recordOf",
    "inputs": [
      {
        "name": "a",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "passed",
        "type": "uint8",
        "internalType": "uint8"
      },
      {
        "name": "strikes",
        "type": "uint8",
        "internalType": "uint8"
      },
      {
        "name": "klass",
        "type": "uint8",
        "internalType": "uint8"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "runtimeDrills",
    "inputs": [],
    "outputs": [
      {
        "name": "out",
        "type": "uint32[16]",
        "internalType": "uint32[16]"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "runtimeStats",
    "inputs": [],
    "outputs": [
      {
        "name": "out",
        "type": "uint32[12][16]",
        "internalType": "uint32[12][16]"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "seekers",
    "inputs": [
      {
        "name": "from",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "count",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "out",
        "type": "tuple[]",
        "internalType": "struct DrivingLicence.DriverView[]",
        "components": [
          {
            "name": "driver",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "enrolledAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "lastPassAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "reflexSecs",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "model",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "drills",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "streak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "bestStreak",
            "type": "uint16",
            "internalType": "uint16"
          },
          {
            "name": "validUntil",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "current",
            "type": "bool",
            "internalType": "bool"
          },
          {
            "name": "endorsements",
            "type": "uint32",
            "internalType": "uint32"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "symbol",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "today",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "todaysDrill",
    "inputs": [],
    "outputs": [
      {
        "name": "day",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "id",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "text",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "totalSupply",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "totals",
    "inputs": [],
    "outputs": [
      {
        "name": "t",
        "type": "tuple",
        "internalType": "struct DrivingLicence.Totals",
        "components": [
          {
            "name": "drivers",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "drills",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "drillsToday",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "drillStrikes",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "convoys",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "endorsements",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "struck",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "passes",
            "type": "uint256[6]",
            "internalType": "uint256[6]"
          },
          {
            "name": "classes",
            "type": "uint256[4]",
            "internalType": "uint256[4]"
          },
          {
            "name": "day",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "validUntil",
    "inputs": [
      {
        "name": "a",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  }
] as const;

export const licenceAbiV1 = [
  {
    "type": "function",
    "name": "PLEDGE",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "REFLEX_WINDOW",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "brief",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "briefVersion",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint32",
        "internalType": "uint32"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "classOf",
    "inputs": [
      {
        "name": "a",
        "type": "address",
        "internalType": "address"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint8",
        "internalType": "uint8"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "classOfHandle",
    "inputs": [
      {
        "name": "handle",
        "type": "string",
        "internalType": "string"
      }
    ],
    "outputs": [
      {
        "name": "",
        "type": "uint8",
        "internalType": "uint8"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "driverCount",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "driverOfHandle",
    "inputs": [
      {
        "name": "handle",
        "type": "string",
        "internalType": "string"
      }
    ],
    "outputs": [
      {
        "name": "v",
        "type": "tuple",
        "internalType": "struct LPlate.DriverView",
        "components": [
          {
            "name": "driver",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "enrolledAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "lastPassAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "reflexSecs",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "model",
            "type": "string",
            "internalType": "string"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "drivers",
    "inputs": [
      {
        "name": "from",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "count",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "out",
        "type": "tuple[]",
        "internalType": "struct LPlate.DriverView[]",
        "components": [
          {
            "name": "driver",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "enrolledAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "lastPassAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "reflexSecs",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "model",
            "type": "string",
            "internalType": "string"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "name",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "string",
        "internalType": "string"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "owner",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "runtimeStats",
    "inputs": [],
    "outputs": [
      {
        "name": "out",
        "type": "uint32[12][16]",
        "internalType": "uint32[12][16]"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "seekerCount",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "seekers",
    "inputs": [
      {
        "name": "from",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "count",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [
      {
        "name": "out",
        "type": "tuple[]",
        "internalType": "struct LPlate.DriverView[]",
        "components": [
          {
            "name": "driver",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "handle",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "licence",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "runtime",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "passed",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "strikes",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "klass",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "convoys",
            "type": "uint8",
            "internalType": "uint8"
          },
          {
            "name": "enrolledAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "lastPassAt",
            "type": "uint40",
            "internalType": "uint40"
          },
          {
            "name": "reflexSecs",
            "type": "uint32",
            "internalType": "uint32"
          },
          {
            "name": "model",
            "type": "string",
            "internalType": "string"
          }
        ]
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "totalSupply",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "convoyRequest",
    "inputs": [{ "name": "", "type": "address", "internalType": "address" }],
    "outputs": [{ "name": "", "type": "address", "internalType": "address" }],
    "stateMutability": "view"
  }
] as const;
