import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useData } from '@/hooks/useDataContext';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { Combobox } from '@/components/Combobox';
import { PlusCircle } from 'lucide-react';

const NewTransactionModal = ({ isOpen, setIsOpen, onTransactionCreated, initialAccountId }) => {
  const { crud } = useData();
  const { items: accounts } = crud('cuentas_bancarias');
  const transactionsCrud = crud('transacciones_financieras');
  const accountsCrud = crud('cuentas_bancarias');
  const categoriesCrud = crud('categorias_gastos');
  const { items: categories, addItem: addCategory } = categoriesCrud;
  
  const [cuentaId, setCuentaId] = useState(initialAccountId || '');
  const [tipo, setTipo] = useState('egreso');
  const [importe, setImporte] = useState('');
  const [fecha, setFecha] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const { toast } = useToast();
  
  useEffect(() => {
    setCuentaId(initialAccountId || '');
  }, [initialAccountId, isOpen]);

  const handleCreateCategory = () => {
      if (!newCategory.trim()) return;
      const newCat = addCategory({ nombre: newCategory });
      setCategoriaId(newCat.id);
      setNewCategory('');
      toast({ title: "Categoría Creada", description: `Se añadió "${newCategory}".`});
  };

  const handleCreateTransaction = () => {
    if (!cuentaId || !tipo || !importe || !fecha || !descripcion || !categoriaId) {
      toast({
        title: 'Campos requeridos',
        description: 'Por favor, completa todos los campos para registrar el movimiento.',
        variant: 'destructive',
      });
      return;
    }

    const amount = parseFloat(importe);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: 'Importe inválido',
        description: 'El importe debe ser un número positivo.',
        variant: 'destructive',
      });
      return;
    }
    
    const selectedAccount = accountsCrud.getItemById(cuentaId);
    if (!selectedAccount) {
         toast({ title: 'Error', description: 'La cuenta seleccionada no es válida.', variant: 'destructive' });
         return;
    }

    if(tipo === 'egreso' && selectedAccount.saldoActual < amount) {
        toast({ title: 'Saldo Insuficiente', description: `La cuenta "${selectedAccount.nombre}" no tiene saldo suficiente para este egreso.`, variant: 'destructive' });
        return;
    }
    
    const categoryName = categories.find(c => c.id === categoriaId)?.nombre || 'Sin Categoría';

    transactionsCrud.addItem({
      cuentaId, tipo, importe: amount, fecha, descripcion,
      categoria: categoryName,
    });
    
    const newBalance = tipo === 'ingreso' ? selectedAccount.saldoActual + amount : selectedAccount.saldoActual - amount;
    accountsCrud.updateItem(cuentaId, { saldoActual: newBalance });

    toast({
      title: 'Movimiento Registrado',
      description: `Se ha registrado un ${tipo} de $${amount.toFixed(2)} en la cuenta "${selectedAccount.nombre}".`,
    });

    onTransactionCreated();
    setIsOpen(false);
    // Reset form
    setImporte('');
    setDescripcion('');
    setCategoriaId('');
  };
  
  const categoryOptions = categories.map(c => ({ value: c.id, label: c.nombre }));

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md md:max-w-lg w-[95%]">
        <DialogHeader>
          <DialogTitle>Registrar Nuevo Movimiento</DialogTitle>
          <DialogDescription>Añade un nuevo ingreso o egreso a una de tus cuentas.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label>Cuenta</Label>
            <Select onValueChange={setCuentaId} value={cuentaId}>
              <SelectTrigger><SelectValue placeholder="Selecciona una cuenta" /></SelectTrigger>
              <SelectContent>
                {accounts.map(acc => (
                  <SelectItem key={acc.id} value={acc.id}>{acc.nombre} (${acc.saldoActual.toFixed(2)})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select onValueChange={setTipo} value={tipo}>
              <SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ingreso">Ingreso</SelectItem>
                <SelectItem value="egreso">Egreso</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Importe</Label>
            <Input id="amount" type="number" value={importe} onChange={e => setImporte(e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Fecha</Label>
            <Input id="date" type="date" value={fecha} onChange={e => setFecha(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Categoría</Label>
            <Combobox options={categoryOptions} value={categoriaId} onSelect={setCategoriaId} placeholder="Seleccionar categoría..." />
          </div>
           <div className="space-y-2">
                <Label htmlFor="new-category">O crear nueva categoría</Label>
                <div className="flex gap-2">
                    <Input id="new-category" value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="Ej: Renta, Nómina, etc." />
                    <Button type="button" size="icon" onClick={handleCreateCategory} disabled={!newCategory.trim()}><PlusCircle className="h-4 w-4" /></Button>
                </div>
            </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea id="description" value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Ej: Pago de renta de local" />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
          <Button onClick={handleCreateTransaction}>Guardar Movimiento</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NewTransactionModal;