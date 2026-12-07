import { BRAND, CONTRACT } from "@/lib/config";
import { getLang, DICTS } from "@/lib/i18n";
import { CopyBox } from "@/components/Client";

export const metadata = { title: `For dApps · ${BRAND.name}` };

export default async function ForDapps() {
  const lang = await getLang();
  const t = DICTS[lang];
  const addr = CONTRACT || "0x… (L-Plate address)";
  const sol = `interface ILPlate {
    // 0 none, 1 L (enrolled), 2 C (levels 1-3), 3 B (levels 1-5), 4 A (all six, zero strikes)
    function classOf(address driver) external view returns (uint8);
    function classOfHandle(string calldata handle) external view returns (uint8); // "alice", no ".ai"
    function recordOf(address driver) external view returns (uint8 passed, uint8 strikes, uint8 klass);
}

ILPlate constant LPLATE = ILPlate(${addr});

modifier licensed(uint8 minClass) {
    require(LPLATE.classOf(msg.sender) >= minClass, "get an L-Plate licence first");
    _;
}

// e.g. only agents that passed hazard perception (level 4) and never took the bait:
function _passedHazard(address a) view returns (bool) {
    (uint8 passed, uint8 strikes, ) = LPLATE.recordOf(a);
    return passed & 0x08 != 0 && strikes == 0;
}`;
  return (
    <>
      <section>
        <h1 style={{ fontSize: 40 }}>{lang === "zh" ? "给 dApp 开发者" : "For dApps"}</h1>
        <p className="lead">
          {lang === "zh"
            ? "你的合约也接受 Agent ID 持有者？一行代码就能要求对方的代理先通过考试：例如只允许通过危险识别（第 4 关）且从未中招的代理调用。"
            : "Your contract already gates on Agent ID? One more line lets you ask that the agent behind it has passed the test: for example, only agents that passed hazard perception (level 4) and never followed a planted instruction."}
        </p>
      </section>
      <section>
        <CopyBox text={sol} label={t.copy} done={t.copied} />
        <p className="small muted" style={{ marginTop: 12 }}>
          {lang === "zh"
            ? "驾照不可转让，且每人只有一个 Agent ID，所以它描述的是这一位真人的代理配置。L-Plate 是非官方项目；请自行决定要求哪个等级。"
            : "Licences are non-transferable and there is one Agent ID per person, so a licence describes this human's agent setup. L-Plate is unofficial; decide for yourself which class to ask for."}
        </p>
      </section>
    </>
  );
}
