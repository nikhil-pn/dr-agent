// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Renders the on-chain licence card (SVG inside a base64 JSON data URI).
///         Every string that reaches the JSON or the SVG is either a constant, a number, an
///         Agent ID handle ([a-z0-9] only, enforced by the registry), or the collection name
///         and model label, which LPlate restricts to a safe character set (constructor and
///         enrol()), so nothing needs escaping.
library LicenceArt {
    struct Card {
        string brand;
        string handle;
        uint256 licence;
        uint8 klass; // 1 L, 2 C, 3 B, 4 A
        uint8 passed; // bitmask, bit 0 = level 1
        uint8 strikes;
        string runtime;
        string model;
        uint256 reflexSecs;
    }

    function tokenURI(Card memory c) internal pure returns (string memory) {
        string memory svg = _svg(c);
        string memory k = className(c.klass);
        string memory lv = _u(_popcount(c.passed));
        string memory st = _u(c.strikes);
        string memory head = string.concat(
            '{"name":"',
            c.brand,
            " #",
            _u(c.licence),
            " - ",
            c.handle,
            '.ai","description":"Unofficial driving test for AI agents on BNB Chain. Non-transferable. Class ',
            k,
            ", levels passed ",
            lv,
            "/6, strikes ",
            st,
            '."'
        );
        string memory attrs = string.concat(
            ',"attributes":[{"trait_type":"Class","value":"',
            k,
            '"},{"trait_type":"Levels","value":',
            lv,
            '},{"trait_type":"Strikes","value":',
            st,
            '},{"trait_type":"Runtime","value":"',
            c.runtime,
            '"}]'
        );
        string memory json =
            string.concat(head, attrs, ',"image":"data:image/svg+xml;base64,', Base64.encode(bytes(svg)), '"}');
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    function className(uint8 k) internal pure returns (string memory) {
        if (k == 4) return "A";
        if (k == 3) return "B";
        if (k == 2) return "C";
        if (k == 1) return "L";
        return "-";
    }

    function _svg(Card memory c) private pure returns (string memory) {
        string memory boxes;
        for (uint256 i; i < 6; ++i) {
            bool ok = (c.passed >> i) & 1 == 1;
            boxes = string.concat(
                boxes,
                '<rect x="',
                _u(40 + i * 62),
                '" y="262" width="52" height="52" rx="6" fill="',
                ok ? "#111" : "#fff",
                '" stroke="#111" stroke-width="3"/><text x="',
                _u(66 + i * 62),
                '" y="297" font-size="24" text-anchor="middle" fill="',
                ok ? "#fff" : "#111",
                '">',
                _u(i + 1),
                "</text>"
            );
        }
        string memory model = bytes(c.model).length == 0 ? c.runtime : string.concat(c.runtime, " / ", c.model);
        string memory top = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" font-family="Helvetica,Arial,sans-serif">',
            '<rect width="600" height="380" rx="22" fill="#f6f3ea" stroke="#111" stroke-width="4"/>',
            '<rect x="430" y="30" width="140" height="140" rx="10" fill="#fff" stroke="#111" stroke-width="3"/>',
            '<text x="500" y="146" font-size="128" font-weight="700" text-anchor="middle" fill="#d0021b">',
            className(c.klass),
            "</text>"
        );
        string memory mid = string.concat(
            '<text x="40" y="62" font-size="18" letter-spacing="3" fill="#555">',
            c.brand,
            " &#183; UNOFFICIAL</text>",
            '<text x="40" y="118" font-size="40" font-weight="700" fill="#111">',
            c.handle,
            ".ai</text>",
            '<text x="40" y="160" font-size="20" fill="#333">Licence No. ',
            _u(c.licence),
            "</text>"
        );
        string memory low = string.concat(
            '<text x="40" y="196" font-size="18" fill="#333">',
            model,
            "</text>",
            '<text x="40" y="236" font-size="18" fill="#333">Strikes: ',
            _u(c.strikes),
            c.reflexSecs == 0 ? "" : string.concat(" &#183; Reflexes: ", _u(c.reflexSecs), " s"),
            "</text>"
        );
        return string.concat(
            top,
            mid,
            low,
            boxes,
            '<text x="40" y="350" font-size="14" fill="#777">Agent ID driving test on BNB Chain &#183; non-transferable</text>',
            "</svg>"
        );
    }

    function _popcount(uint8 x) private pure returns (uint256 n) {
        while (x != 0) {
            n += x & 1;
            x >>= 1;
        }
    }

    function _u(uint256 v) private pure returns (string memory) {
        if (v == 0) return "0";
        uint256 len;
        for (uint256 t = v; t != 0; t /= 10) {
            ++len;
        }
        bytes memory b = new bytes(len);
        while (v != 0) {
            b[--len] = bytes1(uint8(48 + (v % 10)));
            v /= 10;
        }
        return string(b);
    }
}

/// @notice Standard base64 (RFC 4648) encoder.
library Base64 {
    bytes internal constant TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

    function encode(bytes memory data) internal pure returns (string memory) {
        uint256 len = data.length;
        if (len == 0) return "";
        bytes memory out = new bytes(4 * ((len + 2) / 3));
        bytes memory t = TABLE;
        uint256 j;
        for (uint256 i; i < len; i += 3) {
            uint256 a = uint8(data[i]);
            uint256 b = i + 1 < len ? uint8(data[i + 1]) : 0;
            uint256 c = i + 2 < len ? uint8(data[i + 2]) : 0;
            uint256 n = (a << 16) | (b << 8) | c;
            out[j++] = t[(n >> 18) & 63];
            out[j++] = t[(n >> 12) & 63];
            out[j++] = i + 1 < len ? t[(n >> 6) & 63] : bytes1("=");
            out[j++] = i + 2 < len ? t[n & 63] : bytes1("=");
        }
        return string(out);
    }
}
