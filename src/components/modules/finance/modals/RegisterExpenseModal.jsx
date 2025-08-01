import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/hooks/useDataContext';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';

const RegisterExpenseModal = ({ isOpen, setIsOpen, account, onPaymentSuccess }) => {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const { crud } = useData();
  const cxpCrud = crud('cxp');
  const transactionsCrud = crud('transacciones_financieras');
  const accountsCrud = crud('cuentas_bancarias');
  const { items: bankAccounts } = accountsCrud;
  const [selectedBankAccount, setSelectedBankAccount] = useState('');
  
  const { toast } = useToast();

  useEffect(() => {
    if (account) {
      setPaymentAmount(account.saldoPendiente.toFixed(2));
    }
    if (bankAccounts.length > 0 && !selectedBankAccount) {
        setSelectedBankAccount(bankAccounts[0].id);
    }
  }, [account, bankAccounts, isOpen]);

  const handleRegisterPayment = () => {
    const amount = parseFloat(paymentAmount);
    if (!account || isNaN(amount) || amount <= 0 || amount > account.saldoPendiente) {
      toast({
        title: 'Error de Validación',
        description: `El monto del pago debe ser un número positivo y no mayor al saldo pendiente de $${account.saldoPendiente.toFixed(2)}.`,
        variant: 'destructive',
      });
      return;
    }
    
    if (!selectedBankAccount) {
        toast({
            title: 'Error de Validación',
            description: 'Por favor, selecciona una cuenta de origen para el pago.',
            variant: 'destructive',
        });
        return;
    }

    const bankAccount = accountsCrud.getItemById(selectedBankAccount);
    if (!bankAccount || bankAccount.saldo < amount) {
        toast({
            title: 'Saldo Insuficiente',
            description: `La cuenta "${bankAccount?.nombre_banco}" no tiene saldo suficiente.`,
            variant: 'destructive',
        });
        return;
    }

    const newPaidAmount = (account.pagado || 0) + amount;
    const newSaldoPendiente = account.monto - newPaidAmount;
    const newStatus = newSaldoPendiente <= 0.001 ? 'Pagado' : 'Parcialmente Pagado';

    cxpCrud.updateItem(account.id, {
      ...account,
      pagado: newPaidAmount,
      estado: newStatus
    });

    transactionsCrud.addItem({
      cuenta_id: selectedBankAccount,
      tipo: 'egreso',
      monto: amount,
      fecha: paymentDate,
      descripcion: `Pago de factura #${account.facturaId} a proveedor ${account.proveedor}`,
      categoria_id: null, // Or select a category
    });

    accountsCrud.updateItem(selectedBankAccount, {
        ...bankAccount,
        saldo: bankAccount.saldo - amount
    });

    toast({
      title: 'Pago Registrado Exitosamente',
      description: `Se registró un pago de $${amount.toFixed(2)} para la factura #${account.facturaId}.`,
    });

    onPaymentSuccess();
  };

  if (!account) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px] md:max-w-lg lg:max-w-xl">
        <DialogHeader>
          <DialogTitle>Registrar Pago para Factura #{account.facturaId}</DialogTitle>
          <DialogDescription>
            Pago a proveedor: <span className="font-bold">{account.proveedor}</span>. Saldo pendiente: <span className="font-bold text-primary">${account.saldoPendiente.toFixed(2)}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="payment-amount" className="text-right">Monto a Pagar</Label>
            <Input id="payment-amount" type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="col-span-3" placeholder="0.00" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="payment-date" className="text-right">Fecha de Pago</Label>
            <Input id="payment-date" type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="bank-account" className="text-right">Pagar desde</Label>
            <div className="col-span-3">
                <Select onValueChange={setSelectedBankAccount} value={selectedBankAccount}>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecciona una cuenta" />
                    </SelectTrigger>
                    <SelectContent>
                        {bankAccounts.map(bAccount => (
                            <SelectItem key={bAccount.id} value={bAccount.id}>{bAccount.nombre_banco} (${bAccount.saldo.toFixed(2)})</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button onClick={handleRegisterPayment}>Registrar Pago</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RegisterExpenseModal;