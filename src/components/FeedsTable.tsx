import React from 'react';
import { FeedTransaction } from '../types';
import TransactionList from './TransactionList';
import { colors } from '../theme';

interface FeedsTableProps {
  feeds: FeedTransaction[];
  onDelete: (index: number) => void;
}

const FeedsTable: React.FC<FeedsTableProps> = ({ feeds, onDelete }) => (
  <TransactionList
    items={feeds}
    amountColor={colors.expense}
    searchPlaceholder="Search item, supplier, location..."
    onDelete={onDelete}
    toEntry={f => ({
      title: f.item, party: f.supplierName, location: f.location, date: f.date,
      status: f.status, paymentMethod: f.paymentMethod, unitPrice: f.unitPrice,
      amount: f.amount, qtyLabel: `${f.quantity} ${f.uom}`, remarks: f.remarks,
    })}
  />
);

export default FeedsTable;
