import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Barcode, Image as ImageIcon } from 'lucide-react';

const ProductCard = ({ product, onAddToCart, getPrice }) => {
    const handleProductClick = () => {
        if (product.subSkus && product.subSkus.length > 0) {
            const pieceSku = product.subSkus.find(s => s.pack === 'p1');
            if (pieceSku) {
                onAddToCart(product, pieceSku);
            } else {
                // Fallback for products that might only have assorted packs configured
                onAddToCart(product, product.subSkus[0]); 
            }
        }
    };
    
    return (
      <Card onClick={handleProductClick} className="cursor-pointer hover:shadow-lg hover:border-primary transition-all group flex flex-col">
        <div className="aspect-square w-full bg-muted overflow-hidden rounded-t-lg flex items-center justify-center">
            {product.imageUrl ? 
                <img src={product.imageUrl} alt={product.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> :
                <ImageIcon className="w-12 h-12 text-muted-foreground" />
            }
        </div>
        <CardContent className="p-3 flex-grow flex flex-col justify-between">
          <div>
            <p className="font-semibold leading-tight">{product.nombre}</p>
            <Badge variant={product.existencias > 5 ? "success" : "warning"} className="mt-1">Stock: {product.existencias}</Badge>
          </div>
          <p className="text-lg font-bold text-primary mt-2">${getPrice(product, 'p1').toFixed(2)}</p>
        </CardContent>
      </Card>
    );
};

export const ProductGrid = ({ products, onSearch, searchValue, onBarcodeScan, onAddToCart, getPrice }) => {
    const [barcodeScan, setBarcodeScan] = useState('');
    
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (onBarcodeScan(barcodeScan)) {
                setBarcodeScan('');
            }
        }
    };

    return (
        <div className="w-full md:w-3/5 lg:w-2/3 flex flex-col p-4 overflow-hidden">
            <div className="flex gap-4 mb-4">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input placeholder="Buscar producto..." className="pl-10 h-12 text-lg" value={searchValue} onChange={e => onSearch(e.target.value)} />
              </div>
              <div className="relative">
                <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input placeholder="Escanear SKU" className="pl-10 h-12 text-lg w-48" value={barcodeScan} onChange={e => setBarcodeScan(e.target.value)} onKeyDown={handleKeyDown} />
              </div>
            </div>
            <div className="flex-grow overflow-y-auto pr-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} getPrice={getPrice} />
                ))}
              </div>
            </div>
        </div>
    );
};