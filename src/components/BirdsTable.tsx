import React from 'react';
import { BirdTransaction } from '../types';
import TransactionList from './TransactionList';
import { colors } from '../theme';

interface BirdsTableProps {
  birds: BirdTransaction[];
  onDelete: (index: number) => void;
}

const BirdsTable: React.FC<BirdsTableProps> = ({ birds, onDelete }) => (
  <TransactionList
    items={birds}
    amountColor={colors.income}
    searchPlaceholder="Search..."
    showStatusFilter
    onDelete={onDelete}
    toEntry={b => ({
      title: b.birds, party: b.customerName, location: b.location, date: b.date,
      status: b.status, paymentMethod: b.paymentMethod, unitPrice: b.unitPrice,
      amount: b.amount, qtyLabel: `×${b.quantity}`, remarks: b.remarks,
    })}
  />
);

export default BirdsTable;
