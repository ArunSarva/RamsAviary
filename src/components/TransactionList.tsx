import React, { useState } from 'react';
import { Search, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button, Card, Grid, Input, Select, Stack, Text } from 'react-typescript-ui';
import ConfirmModal from './ConfirmModal';
import { colors, fmt } from '../theme';

/** Display fields shared by the Sales and Buys lists. */
export interface ListEntry {
  title: string;
  party: string;
  location: string;
  date: string;
  status: string;
  paymentMethod: string;
  unitPrice: number;
  amount: number;
  qtyLabel: string;
  remarks: string;
}

interface Props<T> {
  items: T[];
  toEntry: (item: T) => ListEntry;
  amountColor: string;
  searchPlaceholder: string;
  showStatusFilter?: boolean;
  onDelete: (index: number) => void;
}

const StatusText = ({ status }: { status: string }) => (
  <span className="status" style={{ color: status === 'Paid' ? colors.income : colors.pending }}>{status}</span>
);

const EntryCard = ({ e, amountColor, onDeleteRequest }: { e: ListEntry; amountColor: string; onDeleteRequest: () => void }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <Card variant="outlined" padding="md">
      <div
        className="row clickable"
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={() => setExpanded(x => !x)}
        onKeyDown={k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); setExpanded(x => !x); } }}
        style={{ alignItems: 'flex-start' }}
      >
        <div className="min0">
          <Stack direction="row" gap="sm" align="center">
            <StatusText status={e.status} />
            <span className="muted tiny">{e.date}</span>
          </Stack>
          <p className="title truncate" style={{ marginTop: 4 }}>{e.title}</p>
          <p className="muted truncate">{e.party} · {e.location}</p>
        </div>
        <div className="right">
          <p className="title" style={{ color: amountColor, fontSize: 17 }}>{fmt(e.amount)}</p>
          <p className="muted tiny">{e.qtyLabel} @ {fmt(e.unitPrice)}</p>
          <span style={{ color: colors.muted }}>{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
        </div>
      </div>

      {expanded && (
        <Stack gap="sm" style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${colors.border}` }}>
          <Grid columns={2} gap="sm">
            <div className="detail-box"><p className="label">Payment</p><p className="tiny">{e.paymentMethod}</p></div>
            <div className="detail-box"><p className="label">Unit price</p><p className="tiny">{fmt(e.unitPrice)}</p></div>
          </Grid>
          {e.remarks && <div className="detail-box"><p className="label">Remarks</p><p className="tiny">{e.remarks}</p></div>}
          <Button variant="outline" color="danger" size="sm" fullWidth leftIcon={<Trash2 size={14} />} onClick={onDeleteRequest}>
            Delete entry
          </Button>
        </Stack>
      )}
    </Card>
  );
};

function TransactionList<T>({ items, toEntry, amountColor, searchPlaceholder, showStatusFilter, onDelete }: Props<T>) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modal, setModal] = useState<{ index: number; label: string } | null>(null);

  const q = search.toLowerCase();
  const rows = items
    .map((item, index) => ({ index, e: toEntry(item) }))
    .filter(({ e }) =>
      (e.title.toLowerCase().includes(q) || e.party.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)) &&
      (filterStatus === 'All' || e.status === filterStatus))
    .reverse();
  const total = rows.reduce((s, r) => s + r.e.amount, 0);

  return (
    <>
      <Stack gap="sm">
        <Card variant="outlined" padding="sm">
          <div className="row">
            <Text color="muted" size="sm">{rows.length} records</Text>
            <span className="title" style={{ color: amountColor }}>{fmt(total)}</span>
          </div>
        </Card>

        <div className="toolbar">
          <Input
            aria-label="Search"
            placeholder={searchPlaceholder}
            value={search}
            onChange={e => setSearch(e.target.value)}
            leftAddon={<Search size={16} strokeWidth={1.75} />}
          />
          {showStatusFilter && (
            <Select
              aria-label="Status filter"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              options={[
                { label: 'All', value: 'All' },
                { label: 'Paid', value: 'Paid' },
                { label: 'Unpaid', value: 'Not Paid' },
              ]}
              style={{ width: 120 }}
            />
          )}
        </div>

        {rows.length === 0
          ? <Text color="muted" size="sm" className="center" style={{ padding: '48px 0' }}>No records found</Text>
          : rows.map(({ index, e }) => (
            <EntryCard key={index} e={e} amountColor={amountColor}
              onDeleteRequest={() => setModal({ index, label: `${e.title} — ${e.party}` })} />
          ))}
      </Stack>

      <ConfirmModal
        isOpen={modal !== null}
        title="Delete entry?"
        description={`"${modal?.label}" will be permanently removed from your records.`}
        onConfirm={() => { if (modal) onDelete(modal.index); setModal(null); }}
        onCancel={() => setModal(null)}
      />
    </>
  );
}

export default TransactionList;
