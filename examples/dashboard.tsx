// Every dashboard component, on sample data for a made-up app. Build: bun src/cli.ts build examples/dashboard.tsx --project demo
import {
  Dashboard, DashboardSection, DashboardStatus, Meter, Sparkline, Tile, TileBars, TileCountdown, TileKpi, TileNote, TileStatus, TileTable,
  TileTimeline, TileTrend,
} from "better-artifact";

const days = Array.from({ length: 30 }, (_, i) => `Nov ${i + 1}`);
const installs = [
  410, 455, 430, 520, 610, 590, 640, 700, 690, 760, 820, 870, 840, 910, 980, 1040, 1010, 1120, 1190, 1240, 1210, 1330, 1390, 1460, 1420, 1530, 1610, 1680, 1650, 1760,
];
const plan = days.map((_, i) => Math.round(400 + i * 40));
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export default function Page() {
  return (
    <Dashboard
      title="Tidepool launch week"
      date="Dec 1, 2026, 9:00 AM"
      status={{ tone: "good", label: "On track" }}
      sources={["W:\\code\\tidepool\\plans\\2026-11-20-launch.md", "https://appstoreconnect.apple.com", "Sample data for a made-up app"]}
    >
      <DashboardSection id="launch" title="Launch">
        <TileNote span={6}>
          Installs have beaten plan nine days running, and Apple Ads brings in most of them for a third of the cost per install.
        </TileNote>
        <TileCountdown title="Version 2.0 goes live" at="2026-12-04T10:00" from="2026-12-01T09:00" />
        <TileCountdown title="Press embargo lifts" at="2026-12-08" from="2026-12-01" />

        <TileKpi title="Installs, November" value="32,140" delta="+18% vs plan" trend="up" spark={installs.slice(-12)} />
        <TileKpi title="Trial to paid" value="7.4" unit="%" delta="−0.6 pt vs Oct" trend="down" spark={[8.1, 8.3, 8.0, 7.9, 8.2, 7.8, 7.7, 7.9, 7.6, 7.5, 7.6, 7.4]} />
        <TileKpi title="Cost per install" value="$1.12" delta="−$0.21 vs Oct" trend="down" good spark={[1.5, 1.46, 1.41, 1.42, 1.36, 1.33, 1.3, 1.26, 1.22, 1.2, 1.15, 1.12]} />
        <TileKpi title="Crash-free sessions" value="99.6" unit="%" progress={{ value: 99.6, max: 100, tone: "good", label: "Goal 99.5%" }} />

        <TileTimeline
          title="Release"
          span={8}
          events={[
            { when: "Nov 18", label: "Feature freeze", state: "done" },
            { when: "Nov 24", label: "Beta to 400 testers", state: "done" },
            { when: "Nov 28", label: "Submitted for review", state: "done" },
            { when: "Dec 1", label: "Approved; store page ready", state: "now" },
            { when: "Dec 4", label: "Version 2.0 live" },
            { when: "Dec 8", label: "Press embargo lifts" },
          ]}
        />
        <TileStatus
          title="Release checklist"
          span={4}
          meta="14 of 17"
          rows={[
            { label: "App Review", state: "Approved", tone: "good", meta: "Dec 1" },
            { label: "Store screenshots", state: "Done", tone: "good", meta: "Nov 29" },
            { label: "Press kit", state: "Waiting on copy", tone: "warn" },
            { label: "Status page", state: "Not started", tone: "neutral" },
            { label: "Payments in Japan", state: "Blocked", tone: "risk" },
          ]}
        />
      </DashboardSection>

      <DashboardSection id="growth" title="Growth">
        <TileTrend
          title="Daily installs"
          span={8}
          labels={days}
          series={[
            { name: "Installs", values: installs },
            { name: "Plan", values: plan },
          ]}
          value="1,760"
          delta="+12% vs last week"
          trend="up"
          target={{ value: 1500, label: "Server limit" }}
        />
        <TileBars
          title="Installs by channel"
          span={4}
          highlight="Apple Ads"
          items={[
            { label: "Apple Ads", value: 14820 },
            { label: "Organic search", value: 8930 },
            { label: "Instagram", value: 4410 },
            { label: "Referrals", value: 2650 },
            { label: "Press", value: 1330 },
          ]}
        />
        <TileBars
          title="Paid subscribers by week"
          span={6}
          layout="columns"
          items={[
            { label: "W40", value: 180 },
            { label: "W41", value: 210 },
            { label: "W42", value: 205 },
            { label: "W43", value: 260 },
            { label: "W44", value: 300 },
            { label: "W45", value: 290 },
            { label: "W46", value: 340 },
            { label: "W47", value: 410 },
            { label: "W48", value: 455 },
          ]}
        />
        <TileTable
          title="Latest App Store reviews"
          span={6}
          columns={["Country", "Rating", "Reviews", "Change"]}
          align={["left", "right", "right", "left"]}
          rows={[
            ["United States", "4.7", "1,204", <DashboardStatus key="us" tone="good">Up</DashboardStatus>],
            ["United Kingdom", "4.6", "318", <DashboardStatus key="uk" tone="good">Up</DashboardStatus>],
            ["Germany", "4.2", "141", <DashboardStatus key="de" tone="warn">Down</DashboardStatus>],
            ["Japan", "3.9", "88", <DashboardStatus key="jp" tone="risk">Payments bug</DashboardStatus>],
          ]}
        />
      </DashboardSection>

      <DashboardSection id="costs" title="Costs">
        <Tile title="Budget, December" span={6} meta={usd(11450)}>
          <div className="space-y-4">
            <Meter label="Apple Ads" value={4100} max={6000} display={`${usd(4100)} of ${usd(6000)}`} />
            <Meter label="Instagram" value={2350} max={2500} display={`${usd(2350)} of ${usd(2500)}`} tone="warn" />
            <Meter label="Servers" value={1720} max={2000} display={`${usd(1720)} of ${usd(2000)}`} tone="neutral" />
            <Meter label="Press agency" value={950} max={950} display={usd(950)} tone="neutral" />
          </div>
        </Tile>
        <Tile title="Server cost per day" span={3} phone={1} meta="30 days">
          <div className="text-[30px] leading-none font-semibold tracking-[-0.04em]">$57</div>
          <div className="mt-auto pt-4">
            <Sparkline values={[41, 43, 44, 44, 47, 49, 48, 51, 53, 52, 55, 57]} />
          </div>
        </Tile>
        <TileNote tone="warn" span={3} phone={1}>
          Instagram hits its cap on Dec 3.
        </TileNote>
      </DashboardSection>
    </Dashboard>
  );
}
