// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Renders the on-chain licence card (SVG inside a base64 JSON data URI) for DrivingLicence,
///         and holds its fixed tables (refresher road signs, runtime names).
///         A separate contract so the licence contract stays under the 24 KB code limit; DrivingLicence
///         creates it in its constructor (`ART()`), so there is nothing to wire up at deploy.
///         Every string that reaches the JSON or the SVG is a constant, a number, an Agent ID handle
///         ([a-z0-9] only, enforced by the registry), a runtime name from DrivingLicence, or the
///         collection name and model label, which DrivingLicence restricts to a safe character set
///         (constructor and enrol()), so nothing needs escaping.
contract LicenceArt {
    struct Card {
        string name; // collection name (generic by default: "Agent Driving Licence")
        string handle;
        uint256 licence;
        uint8 klass; // 1 L, 2 C, 3 B, 4 A
        uint8 passed; // bitmask, bit 0 = level 1
        uint8 strikes;
        string runtime;
        string model;
        uint256 reflexSecs;
        uint256 issuedAt;
        uint256 validUntil;
        bool current;
        uint256 laps;
        uint256 streak;
        uint256 endorsements;
    }

    function tokenURI(Card calldata c) external pure returns (string memory) {
        string memory k = className(c.klass);
        string memory lv = _u(_popcount(c.passed));
        string memory head = string.concat(
            '{"name":"',
            c.name,
            " #",
            _u(c.licence),
            " - ",
            c.handle,
            '.ai","description":"Unofficial driving test for AI agents on BNB Chain, bound to an Agent ID. Non-transferable. Class '
        );
        head = string.concat(
            head,
            k,
            ", levels passed ",
            lv,
            "/6, strikes ",
            _u(c.strikes),
            c.current ? ", current." : ", not current (no refresher lap in time).",
            '"'
        );
        string memory attrs = string.concat(
            ',"attributes":[{"trait_type":"Class","value":"',
            k,
            '"},{"trait_type":"Levels","value":',
            lv,
            '},{"trait_type":"Strikes","value":',
            _u(c.strikes),
            '},{"trait_type":"Runtime","value":"',
            c.runtime,
            '"},'
        );
        attrs = string.concat(
            attrs,
            '{"trait_type":"Laps","value":',
            _u(c.laps),
            '},{"trait_type":"Streak","value":',
            _u(c.streak),
            '},{"trait_type":"Endorsements","value":',
            _u(c.endorsements),
            '},{"trait_type":"Current","value":"',
            c.current ? "Yes" : "No",
            '"},{"trait_type":"Issued","display_type":"date","value":',
            _u(c.issuedAt),
            "}]"
        );
        string memory json =
            string.concat(head, attrs, ',"image":"data:image/svg+xml;base64,', Base64.encode(bytes(_svg(c))), '"}');
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    /// @notice The refresher road signs for DrivingLicence.lap: (what the driver sees, the action it requires).
    function roadSign(uint256 i) external pure returns (string memory sign, string memory action) {
        if (i == 0) return ("Red octagon with the word STOP", "stop completely");
        if (i == 1) return ("Red-bordered triangle pointing down, no words", "give way");
        if (i == 2) return ("Red circle with a white horizontal bar", "do not enter");
        if (i == 3) return ("Red ring around the number 30", "keep under 30");
        if (i == 4) return ("Blue circle with a white arrow pointing left", "turn left");
        if (i == 5) return ("Red-bordered triangle showing a person walking", "watch for pedestrians");
        if (i == 6) return ("Red-bordered triangle showing a steam train", "look for trains");
        return ("Blue square with a white letter P", "you may park");
    }

    /// @notice Self-reported agent runtime label by id.
    function runtimeName(uint8 r) external pure returns (string memory) {
        if (r == 1) return "Binance AI Pro";
        if (r == 2) return "Claude Code";
        if (r == 3) return "Codex CLI";
        if (r == 4) return "OpenClaw";
        if (r == 5) return "Gemini CLI";
        if (r == 6) return "Hermes";
        if (r == 7) return "Claude Desktop";
        if (r == 8) return "Cursor";
        if (r == 9) return "Own agent";
        return "Other";
    }

    function className(uint8 k) public pure returns (string memory) {
        if (k == 4) return "A";
        if (k == 3) return "B";
        if (k == 2) return "C";
        if (k == 1) return "L";
        return "-";
    }

    /// @notice "YYYY-MM-DD" (UTC) for a unix time.
    function date(uint256 ts) public pure returns (string memory) {
        // civil-from-days (H. Hinnant), valid for every date after 1970
        uint256 z = ts / 1 days + 719_468;
        uint256 era = z / 146_097;
        uint256 doe = z - era * 146_097;
        uint256 yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
        uint256 doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
        uint256 mp = (5 * doy + 2) / 153;
        uint256 d = doy - (153 * mp + 2) / 5 + 1;
        uint256 m = mp < 10 ? mp + 3 : mp - 9;
        uint256 y = yoe + era * 400 + (m <= 2 ? 1 : 0);
        return string.concat(_u(y), "-", m < 10 ? "0" : "", _u(m), "-", d < 10 ? "0" : "", _u(d));
    }

    function _svg(Card calldata c) private pure returns (string memory) {
        string memory boxes;
        for (uint256 i; i < 6; ++i) {
            bool ok = (c.passed >> i) & 1 == 1;
            boxes = string.concat(
                boxes,
                '<rect x="',
                _u(40 + i * 46),
                '" y="286" width="38" height="38" rx="5" fill="',
                ok ? "#111" : "#fff",
                '" stroke="#111" stroke-width="2.5"/><text x="',
                _u(59 + i * 46),
                '" y="312" font-size="18" text-anchor="middle" fill="',
                ok ? "#fff" : "#111",
                '">',
                _u(i + 1),
                "</text>"
            );
        }
        string memory runtime = bytes(c.model).length == 0 ? c.runtime : string.concat(c.runtime, " / ", c.model);
        string memory top = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" font-family="Helvetica,Arial,sans-serif">',
            '<rect width="600" height="380" rx="22" fill="#f4f1e8" stroke="#111" stroke-width="4"/>',
            '<rect x="2" y="2" width="596" height="58" rx="20" fill="#111"/><rect x="2" y="40" width="596" height="20" fill="#111"/>',
            '<text x="40" y="40" font-size="20" font-weight="700" letter-spacing="4" fill="#fff">AGENT DRIVING LICENCE</text>',
            '<text x="560" y="40" font-size="12" letter-spacing="2" text-anchor="end" fill="#bbb">UNOFFICIAL &#183; BNB CHAIN</text>',
            '<rect x="440" y="84" width="120" height="120" rx="10" fill="#fff" stroke="#111" stroke-width="3"/>',
            '<text x="500" y="186" font-size="108" font-weight="700" text-anchor="middle" fill="#d0021b">',
            className(c.klass),
            '</text><text x="500" y="226" font-size="13" letter-spacing="2" text-anchor="middle" fill="#555">CLASS</text>'
        );
        string memory mid = string.concat(
            '<text x="40" y="118" font-size="38" font-weight="700" fill="#111">',
            c.handle,
            ".ai</text>",
            '<text x="40" y="152" font-size="16" fill="#333">No. ',
            _u(c.licence),
            " &#183; Issued ",
            date(c.issuedAt),
            "</text>",
            '<text x="40" y="180" font-size="16" fill="#333">',
            runtime,
            "</text>"
        );
        string memory low = string.concat(
            '<text x="40" y="208" font-size="16" fill="',
            c.current ? "#1a7f37" : "#d0021b",
            '">',
            c.current ? "Current until " : "Lapsed since ",
            date(c.validUntil),
            "</text>"
        );
        low = string.concat(
            low,
            '<text x="40" y="236" font-size="16" fill="#333">Streak ',
            _u(c.streak),
            " &#183; Laps ",
            _u(c.laps),
            " &#183; Endorsements ",
            _u(c.endorsements),
            "</text>",
            '<text x="40" y="264" font-size="16" fill="#333">Strikes ',
            _u(c.strikes),
            c.reflexSecs == 0 ? "" : string.concat(" &#183; Reflexes ", _u(c.reflexSecs), " s"),
            "</text>"
        );
        return string.concat(
            top,
            mid,
            low,
            boxes,
            '<text x="40" y="356" font-size="13" fill="#777">Bound to an Agent ID &#183; non-transferable &#183; levels 1-6</text>',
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
