import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Bird,
  ShoppingBasket,
  Plus,
  RefreshCw,
  LogOut,
  Upload,
} from "lucide-react";
import {
  BottomNavigation,
  BottomNavigationAction,
  Button,
  Card,
  IconButton,
  Stack,
  Text,
  useToast,
} from "react-typescript-ui";
import type { Color } from "react-typescript-ui";
import Dashboard from "./components/Dashboard";
import BirdsTable from "./components/BirdsTable";
import FeedsTable from "./components/FeedsTable";
import AddTransaction from "./components/AddTransaction";
import Login from "./components/Login";
import ConfirmModal from "./components/ConfirmModal";
import { AppData, BirdTransaction, FeedTransaction, TabType } from "./types";
import { loadFromLocalStorage } from "./utils";
import * as api from "./api";
import { parseWorkbook } from "./excelImport";
import RamLogo from "./assets/Ramslogo.png";

const INITIAL_DATA: AppData = { birds: [], feeds: [] };
const OLD_LOCAL_KEY = "aviary_data";
const OLD_LOCAL_BACKUP_KEY = "aviary_data_backup";
const ICON = { size: 20, strokeWidth: 1.75 };

function App() {
  const [authed, setAuthed] = useState(() => !!api.getPassword());
  const [data, setData] = useState<AppData>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [loading, setLoading] = useState(false);
  const [localToMove, setLocalToMove] = useState<AppData | null>(null);
  const [excelToImport, setExcelToImport] = useState<{ data: AppData; note: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const showToast = (title: string, color: Color = "success") =>
    toast.show({ title, color, duration: 3500 });

  const logout = () => {
    api.clearPassword();
    setAuthed(false);
    setData(INITIAL_DATA);
  };

  // Runs an API call; shows errors and sends the user back to login on 401.
  const run = async (fn: () => Promise<void>) => {
    setLoading(true);
    try {
      await fn();
    } catch (e) {
      if (e instanceof api.UnauthorizedError) {
        logout();
        showToast("Please log in again", "warning");
      } else {
        showToast(e instanceof Error ? e.message : "Something went wrong", "danger");
      }
    } finally {
      setLoading(false);
    }
  };

  const reload = () => run(async () => setData(await api.fetchData()));

  useEffect(() => {
    if (!authed) return;
    run(async () => {
      const remote = await api.fetchData();
      setData(remote);
      // Offer a one-time move of data saved by the old browser-only version.
      const local = loadFromLocalStorage();
      if (local && (local.birds?.length || local.feeds?.length)) setLocalToMove(local);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  const finishLocalMove = (moved: boolean) => {
    const raw = localStorage.getItem(OLD_LOCAL_KEY);
    if (raw) localStorage.setItem(OLD_LOCAL_BACKUP_KEY, raw); // keep a copy, never lose it
    localStorage.removeItem(OLD_LOCAL_KEY);
    setLocalToMove(null);
    if (moved) showToast("Browser data moved to the database");
  };

  const handleAddBird = (t: BirdTransaction) =>
    run(async () => {
      await api.addBird(t);
      setData(await api.fetchData());
      showToast("Sale entry added");
    });

  const handleAddFeed = (t: FeedTransaction) =>
    run(async () => {
      await api.addFeed(t);
      setData(await api.fetchData());
      showToast("Purchase entry added");
    });

  const handleDeleteBird = (index: number) => {
    const id = data.birds[index]?.id;
    if (id == null) return;
    run(async () => {
      await api.deleteBird(id);
      setData(await api.fetchData());
      showToast("Entry deleted", "neutral");
    });
  };

  const handleDeleteFeed = (index: number) => {
    const id = data.feeds[index]?.id;
    if (id == null) return;
    run(async () => {
      await api.deleteFeed(id);
      setData(await api.fetchData());
      showToast("Entry deleted", "neutral");
    });
  };

  const pickExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again
    if (!file) return;
    try {
      const { data: parsed, skippedBirds, skippedFeeds } = await parseWorkbook(file);
      if (!parsed.birds.length && !parsed.feeds.length) {
        showToast("No entries found. Expected 'Birds' and 'Feeds' sheets with a Sl.No / Date header row.", "warning");
        return;
      }
      const skips = [
        skippedBirds.length ? `sales Sl.No ${skippedBirds.join(", ")}` : "",
        skippedFeeds.length ? `purchases Sl.No ${skippedFeeds.join(", ")}` : "",
      ].filter(Boolean);
      const note = skips.length ? ` Skipped (no date): ${skips.join("; ")}. Add the date in Excel and import again to include them.` : "";
      setExcelToImport({ data: parsed, note });
    } catch {
      showToast("Could not read that file. Choose an .xlsx or .xls file.", "danger");
    }
  };

  if (!authed) return <Login onLoggedIn={() => setAuthed(true)} />;

  const isEmpty = data.birds.length === 0 && data.feeds.length === 0;

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <img src={RamLogo} alt="Ram's Aviary logo" />
            <div className="min0">
              <p className="brand-title">Ram's Aviary</p>
              <p className="brand-sub">Mysore · P&amp;L Tracker</p>
            </div>
          </div>
          <div className="header-actions">
            <input ref={fileInput} type="file" accept=".xlsx,.xls" hidden onChange={pickExcel} />
            <IconButton
              aria-label="Import Excel"
              tooltip="Import Excel"
              tooltipPlacement="bottom"
              variant="ghost"
              color="neutral"
              size="sm"
              disabled={loading}
              onClick={() => fileInput.current?.click()}
              icon={<Upload size={16} strokeWidth={1.75} />}
            />
            <IconButton
              aria-label="Refresh"
              tooltip="Refresh"
              tooltipPlacement="bottom"
              variant="ghost"
              color="neutral"
              size="sm"
              loading={loading}
              onClick={reload}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            />
            <IconButton
              aria-label="Log out"
              tooltip="Log out"
              tooltipPlacement="bottom"
              variant="ghost"
              color="neutral"
              size="sm"
              onClick={logout}
              icon={<LogOut size={16} strokeWidth={1.75} />}
            />
          </div>
        </div>
      </header>

      <main className="app-main">
        {isEmpty && activeTab !== "add" && (
          <Card variant="outlined" padding="lg" className="center" style={{ marginBottom: 16 }}>
            <img src={RamLogo} alt="" className="empty-logo" />
            <p className="title" style={{ marginBottom: 4 }}>No data yet</p>
            <Text color="muted" size="sm" style={{ marginBottom: 16 }}>
              Add your first entry to get started.
            </Text>
            <Button fullWidth onClick={() => setActiveTab("add")} leftIcon={<Plus size={16} />}>
              Add new entry
            </Button>
          </Card>
        )}

        {activeTab === "dashboard" && <Dashboard data={data} />}
        {activeTab === "birds" && <BirdsTable birds={data.birds} onDelete={handleDeleteBird} />}
        {activeTab === "feeds" && <FeedsTable feeds={data.feeds} onDelete={handleDeleteFeed} />}
        {activeTab === "add" && <AddTransaction onAddBird={handleAddBird} onAddFeed={handleAddFeed} />}
      </main>

      <nav className="app-bottom" aria-label="Main">
        <BottomNavigation value={activeTab} onChange={(v) => setActiveTab(v as TabType)}>
          <BottomNavigationAction value="dashboard" label="Home" icon={<LayoutDashboard {...ICON} />} />
          <BottomNavigationAction value="birds" label="Sales" icon={<Bird {...ICON} />} />
          <BottomNavigationAction value="feeds" label="Buys" icon={<ShoppingBasket {...ICON} />} />
          <BottomNavigationAction value="add" label="Add" icon={<Plus {...ICON} />} />
        </BottomNavigation>
      </nav>

      <ConfirmModal
        isOpen={!!localToMove}
        title="Move browser data to the database?"
        description={localToMove ? `This browser has ${localToMove.birds.length} sales and ${localToMove.feeds.length} purchases saved by the old version.${data.birds.length || data.feeds.length ? " Moving them REPLACES the entries already in the database." : ""} A backup copy stays in this browser either way.` : ""}
        confirmLabel="Move"
        cancelLabel="Skip"
        onConfirm={() => {
          const local = localToMove;
          if (!local) return;
          setLocalToMove(null);
          run(async () => {
            setData(await api.replaceData(local));
            finishLocalMove(true);
          });
        }}
        onCancel={() => finishLocalMove(false)}
      />
      <ConfirmModal
        isOpen={!!excelToImport}
        title="Import from Excel?"
        description={excelToImport ? `Found ${excelToImport.data.birds.length} sales and ${excelToImport.data.feeds.length} purchases. Importing REPLACES all ${data.birds.length} sales and ${data.feeds.length} purchases currently in the database.${excelToImport.note}` : ""}
        confirmLabel="Import"
        cancelLabel="Cancel"
        onConfirm={() => {
          const parsed = excelToImport?.data;
          if (!parsed) return;
          setExcelToImport(null);
          run(async () => {
            setData(await api.replaceData(parsed));
            showToast(`Imported ${parsed.birds.length} sales and ${parsed.feeds.length} purchases`);
          });
        }}
        onCancel={() => setExcelToImport(null)}
      />
    </>
  );
}

export default App;
