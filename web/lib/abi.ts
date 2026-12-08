// THE contract ABI module: every contract read on the site goes through lib/chain.ts with these ABIs.
// v1: generated from contracts/out/LPlate.sol/LPlate.json (read-only functions the site uses).
// When v2 lands, replace `lplateAbi` here. Optional v2 features are detected by name in lib/chain.ts
// (`hasFn`): hazard drills read `drillRound()` and an optional `drillRound` field on the driver struct;
// anything missing degrades to "arrives with the next contract update".
export const lplateAbi = [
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
