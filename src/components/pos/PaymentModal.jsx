import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export const PaymentModal = ({ isOpen, onOpenChange, total, onProcessPayment }) => {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl">Finalizar Venta</DialogTitle>
              <DialogDescription>Total a pagar: <span className="font-bold text-primary text-xl">${total.toFixed(2)}</span></DialogDescription>
            </DialogHeader>
            <div className="py-4 grid grid-cols-2 gap-4">
              <Button className="h-24 text-lg" onClick={() => onProcessPayment('Efectivo')}>Efectivo</Button>
              <Button className="h-24 text-lg" onClick={() => onProcessPayment('Tarjeta')}>Tarjeta</Button>
              <Button className="h-24 text-lg" onClick={() => onProcessPayment('Transferencia')}>Transferencia</Button>
              <Button className="h-24 text-lg" onClick={() => onProcessPayment('Otro')}>Otro</Button>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
    );
};