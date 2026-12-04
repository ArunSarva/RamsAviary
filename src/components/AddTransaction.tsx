import React, { useState } from 'react';
import { Button, Card, Field, Grid, Input, Select, Stack, ToggleButton, ToggleButtonGroup } from 'react-typescript-ui';
import { BirdTransaction, FeedTransaction } from '../types';
import { localDateString } from '../excelUtils';
import { colors, fmt } from '../theme';

interface AddTransactionProps {
  onAddBird: (t: BirdTransaction) => void;
  onAddFeed: (t: FeedTransaction) => void;
}

const BIRD_TYPES = [
  'Helicopter Budgies','Normal Budgies','Lutino Cocktail','Whiteface cocktail',
  'African Birds','Jumbo Finches','Black wing','Show Budgies','Rainbow Budgies',
  'Suppliments','Cockatiel','Lutino Budgies',
];
const FEED_ITEMS = [
  'Helicopter budgies','Normal budgies','Seeds','Mix seeds','Sun Flower seeds',
  'Vimrol','Steel Mess','Auto Feeder','Wood and suppliments','Breeding Box',
  'Finches','Black Wings','Tray sheet','Calcium blocks','Lutino Budgies','Cockatiel',
];
const LOCATIONS = ['Mysore','Bangalore','Chennai','Mandya','Kerala','Nagara','KGF','Pune','TS','Hassan','KR pete'];

const opts = (values: string[]) => values.map(v => ({ label: v, value: v }));
const STATUS_OPTIONS = [{ label: 'Paid', value: 'Paid' }, { label: 'Not Paid', value: 'Not Paid' }];
const PAYMENT_OPTIONS = opts(['On Credit', 'On Cash', 'UPI']);
const UOM_OPTIONS = opts(['Nos', 'Kg', 'ml', 'L']);

const emptyBird = (date: string) => ({
  date, birds: '', customerName: '', location: '', status: 'Paid',
  paymentMethod: 'On Credit', quantity: '', unitPrice: '', remarks: '',
});
const emptyFeed = (date: string) => ({
  date, item: '', supplierName: '', location: '', status: 'Paid',
  paymentMethod: 'On Credit', quantity: '', uom: 'Nos', unitPrice: '', remarks: '',
});

const TotalBox = ({ amount, color }: { amount: number; color: string }) => (
  <div className="detail-box row">
    <span className="muted">Total amount</span>
    <span className="big-number" style={{ color }}>{fmt(amount)}</span>
  </div>
);

const AddTransaction: React.FC<AddTransactionProps> = ({ onAddBird, onAddFeed }) => {
  const [type, setType] = useState<'sell' | 'buy'>('sell');
  const today = localDateString();

  const [birdForm, setBirdForm] = useState(() => emptyBird(today));
  const [feedForm, setFeedForm] = useState(() => emptyFeed(today));
  const setB = (k: keyof ReturnType<typeof emptyBird>) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setBirdForm(p => ({ ...p, [k]: e.target.value }));
  const setF = (k: keyof ReturnType<typeof emptyFeed>) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFeedForm(p => ({ ...p, [k]: e.target.value }));

  const birdTotal = (parseFloat(birdForm.quantity) || 0) * (parseFloat(birdForm.unitPrice) || 0);
  const feedTotal = (parseFloat(feedForm.quantity) || 0) * (parseFloat(feedForm.unitPrice) || 0);

  const handleBirdSubmit = () => {
    if (!birdForm.birds || !birdForm.customerName || !birdForm.quantity || !birdForm.unitPrice) {
      alert('Please fill all required fields');
      return;
    }
    onAddBird({
      slNo: 0, date: birdForm.date, birds: birdForm.birds,
      customerName: birdForm.customerName, location: birdForm.location,
      status: birdForm.status, paymentMethod: birdForm.paymentMethod,
      quantity: parseFloat(birdForm.quantity), unitPrice: parseFloat(birdForm.unitPrice),
      amount: birdTotal, remarks: birdForm.remarks,
    });
    setBirdForm(emptyBird(today));
  };

  const handleFeedSubmit = () => {
    if (!feedForm.item || !feedForm.supplierName || !feedForm.quantity || !feedForm.unitPrice) {
      alert('Please fill all required fields');
      return;
    }
    onAddFeed({
      slNo: 0, date: feedForm.date, item: feedForm.item,
      supplierName: feedForm.supplierName, location: feedForm.location,
      status: feedForm.status, paymentMethod: feedForm.paymentMethod,
      quantity: parseFloat(feedForm.quantity), uom: feedForm.uom,
      unitPrice: parseFloat(feedForm.unitPrice), amount: feedTotal, remarks: feedForm.remarks,
    });
    setFeedForm(emptyFeed(today));
  };

  return (
    <Stack gap="md">
      <ToggleButtonGroup
        value={type}
        exclusive
        color="primary"
        onChange={v => { if (v === 'sell' || v === 'buy') setType(v); }}
        className="toolbar"
      >
        <ToggleButton value="sell" style={{ flex: 1 }}>Sale</ToggleButton>
        <ToggleButton value="buy" style={{ flex: 1 }}>Purchase</ToggleButton>
      </ToggleButtonGroup>

      {type === 'sell' ? (
        <Card variant="outlined" padding="md">
          <Stack gap="md">
            <Field label="Date" htmlFor="s-date">
              <Input id="s-date" type="date" value={birdForm.date} onChange={setB('date')} />
            </Field>
            <Field label="Bird type" required htmlFor="s-bird">
              <Input id="s-bird" list="bird-types" placeholder="e.g. Helicopter Budgies" value={birdForm.birds} onChange={setB('birds')} />
              <datalist id="bird-types">{BIRD_TYPES.map(b => <option key={b} value={b} />)}</datalist>
            </Field>
            <Field label="Customer name" required htmlFor="s-cust">
              <Input id="s-cust" placeholder="Customer name" value={birdForm.customerName} onChange={setB('customerName')} />
            </Field>
            <Field label="Location" htmlFor="s-loc">
              <Input id="s-loc" list="locations-s" placeholder="City" value={birdForm.location} onChange={setB('location')} />
              <datalist id="locations-s">{LOCATIONS.map(l => <option key={l} value={l} />)}</datalist>
            </Field>
            <Grid columns={2} gap="md">
              <Field label="Quantity" required htmlFor="s-qty">
                <Input id="s-qty" type="number" inputMode="numeric" placeholder="0" value={birdForm.quantity} onChange={setB('quantity')} />
              </Field>
              <Field label="Unit price (₹)" required htmlFor="s-price">
                <Input id="s-price" type="number" inputMode="decimal" placeholder="0" value={birdForm.unitPrice} onChange={setB('unitPrice')} />
              </Field>
            </Grid>
            <Grid columns={2} gap="md">
              <Field label="Status" htmlFor="s-status">
                <Select id="s-status" options={STATUS_OPTIONS} value={birdForm.status} onChange={setB('status')} />
              </Field>
              <Field label="Payment" htmlFor="s-pay">
                <Select id="s-pay" options={PAYMENT_OPTIONS} value={birdForm.paymentMethod} onChange={setB('paymentMethod')} />
              </Field>
            </Grid>
            <Field label="Remarks" htmlFor="s-rem">
              <Input id="s-rem" placeholder="Optional notes" value={birdForm.remarks} onChange={setB('remarks')} />
            </Field>
            {birdTotal > 0 && <TotalBox amount={birdTotal} color={colors.income} />}
            <Button fullWidth onClick={handleBirdSubmit}>Add sale entry</Button>
          </Stack>
        </Card>
      ) : (
        <Card variant="outlined" padding="md">
          <Stack gap="md">
            <Field label="Date" htmlFor="b-date">
              <Input id="b-date" type="date" value={feedForm.date} onChange={setF('date')} />
            </Field>
            <Field label="Item" required htmlFor="b-item">
              <Input id="b-item" list="feed-items" placeholder="e.g. Helicopter budgies" value={feedForm.item} onChange={setF('item')} />
              <datalist id="feed-items">{FEED_ITEMS.map(f => <option key={f} value={f} />)}</datalist>
            </Field>
            <Field label="Supplier name" required htmlFor="b-sup">
              <Input id="b-sup" placeholder="Supplier name" value={feedForm.supplierName} onChange={setF('supplierName')} />
            </Field>
            <Field label="Location" htmlFor="b-loc">
              <Input id="b-loc" list="locations-b" placeholder="City" value={feedForm.location} onChange={setF('location')} />
              <datalist id="locations-b">{LOCATIONS.map(l => <option key={l} value={l} />)}</datalist>
            </Field>
            <Grid templateColumns="2fr 1fr" gap="md">
              <Field label="Quantity" required htmlFor="b-qty">
                <Input id="b-qty" type="number" inputMode="numeric" placeholder="0" value={feedForm.quantity} onChange={setF('quantity')} />
              </Field>
              <Field label="UOM" htmlFor="b-uom">
                <Select id="b-uom" options={UOM_OPTIONS} value={feedForm.uom} onChange={setF('uom')} />
              </Field>
            </Grid>
            <Field label="Unit price (₹)" required htmlFor="b-price">
              <Input id="b-price" type="number" inputMode="decimal" placeholder="0" value={feedForm.unitPrice} onChange={setF('unitPrice')} />
            </Field>
            <Grid columns={2} gap="md">
              <Field label="Status" htmlFor="b-status">
                <Select id="b-status" options={STATUS_OPTIONS} value={feedForm.status} onChange={setF('status')} />
              </Field>
              <Field label="Payment" htmlFor="b-pay">
                <Select id="b-pay" options={PAYMENT_OPTIONS} value={feedForm.paymentMethod} onChange={setF('paymentMethod')} />
              </Field>
            </Grid>
            <Field label="Remarks" htmlFor="b-rem">
              <Input id="b-rem" placeholder="Optional notes" value={feedForm.remarks} onChange={setF('remarks')} />
            </Field>
            {feedTotal > 0 && <TotalBox amount={feedTotal} color={colors.expense} />}
            <Button fullWidth onClick={handleFeedSubmit}>Add purchase entry</Button>
          </Stack>
        </Card>
      )}
    </Stack>
  );
};

export default AddTransaction;
