import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Bird,
  ShoppingBasket,
  Plus,
  Download,
  Upload,
  RefreshCw,
  LogOut,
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
import { parseExcelData, downloadExcel, loadFromLocalStorage } from "./excelUtils";
import * as api from "./api";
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
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [localToMove, setLocalToMove] = useState<AppData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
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

  const handleFileImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          setPendingImport(parseExcelData(ev.target?.result as ArrayBuffer));
        } catch (err) {
          showToast(err instanceof Error ? err.message : "Error reading file", "danger");
        }
      };
      reader.readAsArrayBuffer(file);
      e.target.value = "";
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const confirmImport = () => {
    const parsed = pendingImport;
    setPendingImport(null);
    if (!parsed) return;
    run(async () => {
      setData(await api.replaceData(parsed));
      showToast(`Loaded ${parsed.birds.length} sales + ${parsed.feeds.length} purchases`);
    });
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
            <input
              type="file"
              accept=".xlsx,.xls"
              ref={fileRef}
              onChange={handleFileImport}
              hidden
            />
            <Button
              variant="outline"
              color="neutral"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={loading}
              leftIcon={<Upload size={16} strokeWidth={1.75} />}
              aria-label="Import Excel"
            >
              <span className="hide-narrow">Import</span>
            </Button>
            <Button
              size="sm"
              onClick={() => downloadExcel(data)}
              leftIcon={<Download size={16} strokeWidth={1.75} />}
              aria-label="Export Excel"
            >
              <span className="hide-narrow">Export</span>
            </Button>
            <IconButton
              aria-label="Refresh"
              tooltip="Refresh"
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
              Import your Excel or add entries manually.
            </Text>
            <Stack gap="sm">
              <Button variant="outline" color="neutral" fullWidth onClick={() => fileRef.current?.click()} leftIcon={<Upload size={16} />}>
                Import Excel
              </Button>
              <Button fullWidth onClick={() => setActiveTab("add")} leftIcon={<Plus size={16} />}>
                Add new entry
              </Button>
            </Stack>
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
        isOpen={!!pendingImport}
        title="Replace all data?"
        description={pendingImport ? `This replaces every entry in the database with ${pendingImport.birds.length} sales and ${pendingImport.feeds.length} purchases from the file. Export first if you want a backup.` : ""}
        confirmLabel="Replace"
        onConfirm={confirmImport}
        onCancel={() => setPendingImport(null)}
      />
      <ConfirmModal
        isOpen={!!localToMove && !pendingImport}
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
    </>
  );
}

export default App;
