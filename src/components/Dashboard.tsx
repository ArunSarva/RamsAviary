import React, { useMemo, useState } from "react";
import { TrendingUp, TrendingDown, Bird, CreditCard, type LucideIcon } from "lucide-react";
import { Card, Grid, Select, Stack, Text } from "react-typescript-ui";
import { AppData } from "../types";
import { colors, fmt } from "../theme";

interface DashboardProps {
  data: AppData;
}

const ALL = "all";
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const pad2 = (n: number) => String(n).padStart(2, "0");

const StatCard = ({ icon: Icon, label, value, sub, valueColor }: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  sub?: string;
  valueColor?: string;
}) => (
  <Card variant="outlined" padding="md">
    <Stack gap="xs">
      <Stack direction="row" gap="sm" align="center">
        <span style={{ color: colors.muted, display: "inline-flex" }}><Icon size={16} strokeWidth={1.75} /></span>
        <span className="label">{label}</span>
      </Stack>
      <span className="big-number" style={{ color: valueColor || colors.heading }}>{value}</span>
      {sub && <span className="muted tiny">{sub}</span>}
    </Stack>
  </Card>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="title" style={{ marginBottom: 12 }}>{children}</p>
);

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Every year from the earliest transaction up to this year, newest first.
  const years = useMemo(() => {
    let earliest = currentYear;
    for (const t of [...data.birds, ...data.feeds]) {
      if (!/^\d{4}-\d{2}/.test(t.date || "")) continue;
      const y = Number(t.date.slice(0, 4));
      if (y >= 1900 && y < earliest) earliest = y;
    }
    const list: number[] = [];
    for (let y = currentYear; y >= earliest; y--) list.push(y);
    return list;
  }, [data.birds, data.feeds, currentYear]);

  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedMonth, setSelectedMonth] = useState(pad2(currentMonth));

  const monthCount = Number(selectedYear) === currentYear ? currentMonth : 12;

  const changeYear = (y: string) => {
    setSelectedYear(y);
    // Reset the month for All Time, or if it hasn't happened yet this year.
    if (y === ALL || (Number(y) === currentYear && Number(selectedMonth) > currentMonth)) {
      setSelectedMonth(ALL);
    }
  };

  const prefix =
    selectedYear === ALL
      ? ""
      : selectedMonth === ALL
        ? selectedYear
        : `${selectedYear}-${selectedMonth}`;

  const periodLabel =
    selectedYear === ALL
      ? "All Time"
      : selectedMonth === ALL
        ? selectedYear
        : `${MONTH_NAMES[Number(selectedMonth) - 1]} ${selectedYear}`;

  const birds = useMemo(
    () => (prefix ? data.birds.filter((b) => b.date?.startsWith(prefix)) : data.birds),
    [data.birds, prefix],
  );
  const feeds = useMemo(
    () => (prefix ? data.feeds.filter((f) => f.date?.startsWith(prefix)) : data.feeds),
    [data.feeds, prefix],
  );

  const totalSell = birds.reduce((s, b) => s + b.amount, 0);
  const totalBuy = feeds.reduce((s, f) => s + f.amount, 0);
  const profit = totalSell - totalBuy;
  const totalBirdsSold = birds.reduce((s, b) => s + b.quantity, 0);
  const unpaidSell = birds
    .filter((b) => b.status !== "Paid")
    .reduce((s, b) => s + b.amount, 0);

  const birdBreakdown = birds.reduce(
    (acc, b) => {
      acc[b.birds] = (acc[b.birds] || 0) + b.amount;
      return acc;
    },
    {} as Record<string, number>,
  );
  const topBirds = Object.entries(birdBreakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const locationBreakdown = birds.reduce(
    (acc, b) => {
      acc[b.location] = (acc[b.location] || 0) + b.amount;
      return acc;
    },
    {} as Record<string, number>,
  );
  const topLocations = Object.entries(locationBreakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const recentSales = birds
    .map((b, i) => ({ b, i }))
    .sort((x, y) => {
      const dateDiff = new Date(y.b.date).getTime() - new Date(x.b.date).getTime();
      return dateDiff !== 0 ? dateDiff : y.i - x.i;
    })
    .slice(0, 5)
    .map(({ b }) => b);

  const yearOptions = [
    { label: "All Time", value: ALL },
    ...years.map((y) => ({ label: String(y), value: String(y) })),
  ];
  const monthOptions = [
    { label: "All months", value: ALL },
    ...MONTH_NAMES.slice(0, monthCount).map((name, i) => ({ label: name, value: pad2(i + 1) })),
  ];

  return (
    <Stack gap="md">
      {/* Year + month selector */}
      <Card variant="outlined" padding="sm">
        <div className="row">
          <span className="label">Showing</span>
          <Stack direction="row" gap="sm" style={{ flex: 1, justifyContent: "flex-end" }}>
            <Select
              aria-label="Year"
              value={selectedYear}
              onChange={(e) => changeYear(e.target.value)}
              options={yearOptions}
              style={{ maxWidth: 144 }}
            />
            <Select
              aria-label="Month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              disabled={selectedYear === ALL}
              options={monthOptions}
              style={{ maxWidth: 144 }}
            />
          </Stack>
        </div>
      </Card>

      {birds.length === 0 && feeds.length === 0 ? (
        <Card variant="outlined" padding="lg" className="center">
          <p className="title" style={{ marginBottom: 4 }}>No records for {periodLabel}</p>
          <Text color="muted" size="sm">Try a different year or month, or switch to All Time.</Text>
        </Card>
      ) : (
        <>
          {/* P&L hero card */}
          <Card variant="outlined" padding="lg">
            <div className="row">
              <div>
                <p className="label" style={{ marginBottom: 4 }}>{profit >= 0 ? "Net profit" : "Net loss"}</p>
                <p className="hero-number" style={{ color: profit >= 0 ? colors.income : colors.expense }}>
                  {fmt(Math.abs(profit))}
                </p>
                <p className="muted tiny" style={{ marginTop: 4 }}>
                  Sales {fmt(totalSell)} · Buys {fmt(totalBuy)}
                </p>
              </div>
              <div className="icon-tile" style={{ background: colors.subtle }}>
                {profit >= 0
                  ? <TrendingUp size={22} strokeWidth={1.75} color={colors.income} />
                  : <TrendingDown size={22} strokeWidth={1.75} color={colors.expense} />}
              </div>
            </div>
          </Card>

          {/* Stat grid */}
          <Grid columns={2} gap="sm">
            <StatCard icon={TrendingUp} label="Total sales" value={fmt(totalSell)} sub={`${birds.length} transactions`} valueColor={colors.income} />
            <StatCard icon={TrendingDown} label="Purchases" value={fmt(totalBuy)} sub={`${feeds.length} transactions`} valueColor={colors.expense} />
            <StatCard icon={Bird} label="Birds sold" value={totalBirdsSold} sub="Total qty" />
            <StatCard icon={CreditCard} label="Unpaid" value={fmt(unpaidSell)} sub="Pending" valueColor={colors.pending} />
          </Grid>

          {/* Top birds */}
          {topBirds.length > 0 && (
            <Card variant="outlined" padding="md">
              <SectionTitle>Top birds by revenue</SectionTitle>
              <Stack gap="sm">
                {topBirds.map(([bird, amount]) => {
                  const pct = totalSell ? Math.round((amount / totalSell) * 100) : 0;
                  return (
                    <div key={bird}>
                      <div className="row tiny">
                        <span className="truncate" style={{ maxWidth: "55%" }}>{bird}</span>
                        <span style={{ fontWeight: 500, color: colors.heading }}>
                          {fmt(amount)} <span style={{ color: colors.muted }}>({pct}%)</span>
                        </span>
                      </div>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                    </div>
                  );
                })}
              </Stack>
            </Card>
          )}

          {/* Locations */}
          {topLocations.length > 0 && (
            <Card variant="outlined" padding="md">
              <SectionTitle>Sales by location</SectionTitle>
              <Grid columns={2} gap="sm">
                {topLocations.map(([loc, amount]) => (
                  <div key={loc} className="detail-box">
                    <p className="label">{loc || "Unknown"}</p>
                    <p className="title" style={{ fontSize: 14 }}>{fmt(amount)}</p>
                  </div>
                ))}
              </Grid>
            </Card>
          )}

          {/* Recent sales */}
          {recentSales.length > 0 && (
            <Card variant="outlined" padding="md">
              <SectionTitle>Recent sales</SectionTitle>
              {recentSales.map((b, i) => (
                <div key={i} className="row list-row">
                  <div className="min0">
                    <p className="truncate" style={{ fontWeight: 500, color: colors.heading, fontSize: 14 }}>{b.birds}</p>
                    <p className="muted tiny">{b.customerName} · {b.date}</p>
                  </div>
                  <div className="right">
                    <p style={{ color: colors.income, fontWeight: 600, fontSize: 14 }}>{fmt(b.amount)}</p>
                    <p className="muted tiny">×{b.quantity}</p>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </>
      )}
    </Stack>
  );
};

export default Dashboard;
