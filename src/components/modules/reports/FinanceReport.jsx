import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const FinanceReport = () => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Reporte de Finanzas</CardTitle>
                <CardDescription>Esta sección está en desarrollo.</CardDescription>
            </CardHeader>
            <CardContent>
                <p>Aquí se mostrarán los reportes financieros, incluyendo ingresos, egresos, saldos por cuenta y proyecciones.</p>
            </CardContent>
        </Card>
    );
};

export default FinanceReport;